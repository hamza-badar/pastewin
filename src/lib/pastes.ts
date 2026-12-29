import { FieldValue, Timestamp } from "firebase-admin/firestore";
import { customAlphabet } from "nanoid";
import { generateSalt, hashPasscode, verifyPasscode } from "./crypto";
import { isExpired, resolveExpiration, toIso } from "./expiration";
import {
  getDb,
  GLOBAL_STATS_DOC,
  PASTES_COLLECTION,
  STATS_COLLECTION,
} from "./firebase";
import type {
  CreatePasteRequest,
  CreatePasteResponse,
  ExpirationOption,
  PasteDocument,
  PasteMetaResponse,
} from "./types";
import {
  DEFAULT_EXPIRATION,
  MAX_CONTENT_LENGTH,
  MAX_TITLE_LENGTH,
  PASSCODE_PATTERN,
} from "./types";

const nanoid = customAlphabet(
  "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz",
  10
);

function siteOrigin(): string {
  if (process.env.NEXT_PUBLIC_SITE_URL) {
    return process.env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, "");
  }
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  }
  if (process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL}`;
  }
  return "http://localhost:3000";
}

export function validateCreateBody(body: unknown): {
  ok: true;
  data: Required<Pick<CreatePasteRequest, "content">> & {
    title: string | null;
    expiration: ExpirationOption;
    passcode: string | null;
  };
} | { ok: false; error: string } {
  if (!body || typeof body !== "object") {
    return { ok: false, error: "Invalid request body." };
  }

  const { content, title, expiration, passcode } = body as CreatePasteRequest;

  if (typeof content !== "string" || content.trim().length === 0) {
    return { ok: false, error: "Paste content is required." };
  }
  if (content.length > MAX_CONTENT_LENGTH) {
    return {
      ok: false,
      error: `Content exceeds the ${MAX_CONTENT_LENGTH.toLocaleString()}-character limit.`,
    };
  }

  let normalizedTitle: string | null = null;
  if (typeof title === "string" && title.trim().length > 0) {
    normalizedTitle = title.trim().slice(0, MAX_TITLE_LENGTH);
  }

  const allowed: ExpirationOption[] = ["burn", "10m", "1h", "1d", "1w"];
  const exp =
    typeof expiration === "string" &&
    allowed.includes(expiration as ExpirationOption)
      ? (expiration as ExpirationOption)
      : DEFAULT_EXPIRATION;

  let normalizedPasscode: string | null = null;
  if (typeof passcode === "string" && passcode.length > 0) {
    if (!PASSCODE_PATTERN.test(passcode)) {
      return {
        ok: false,
        error: "Passcode must be exactly 4 alphanumeric characters.",
      };
    }
    normalizedPasscode = passcode;
  }

  return {
    ok: true,
    data: {
      content,
      title: normalizedTitle,
      expiration: exp,
      passcode: normalizedPasscode,
    },
  };
}

export async function createPaste(input: {
  content: string;
  title?: string | null;
  expiration?: ExpirationOption;
  passcode?: string | null;
}): Promise<CreatePasteResponse> {
  const validated = validateCreateBody(input);
  if (!validated.ok) {
    throw new Error(validated.error);
  }

  const { content, title, expiration, passcode } = validated.data;
  const { burnAfterRead, expiresAt } = resolveExpiration(expiration);

  let passcodeHash: string | null = null;
  let passcodeSalt: string | null = null;
  if (passcode) {
    passcodeSalt = generateSalt();
    passcodeHash = hashPasscode(passcode, passcodeSalt);
  }

  const id = nanoid();
  const doc: PasteDocument = {
    content,
    title,
    createdAt: FieldValue.serverTimestamp() as unknown as Date,
    expiresAt: expiresAt ? Timestamp.fromDate(expiresAt) : null,
    burnAfterRead,
    readCount: 0,
    passcodeHash,
    passcodeSalt,
  };

  const db = getDb();
  const batch = db.batch();
  batch.set(db.collection(PASTES_COLLECTION).doc(id), doc);
  // Lifetime total — survives burns/expiry so the counter keeps climbing
  batch.set(
    db.collection(STATS_COLLECTION).doc(GLOBAL_STATS_DOC),
    {
      pasteCount: FieldValue.increment(1),
      updatedAt: FieldValue.serverTimestamp(),
    },
    { merge: true }
  );
  await batch.commit();

  return {
    id,
    url: `${siteOrigin()}/p/${id}`,
    expiresAt: expiresAt ? expiresAt.toISOString() : null,
    burnAfterRead,
    hasPasscode: Boolean(passcode),
  };
}

export async function getTotalPasteCount(): Promise<number> {
  const snap = await getDb()
    .collection(STATS_COLLECTION)
    .doc(GLOBAL_STATS_DOC)
    .get();
  if (!snap.exists) return 0;
  const value = snap.data()?.pasteCount;
  return typeof value === "number" && Number.isFinite(value)
    ? Math.max(0, Math.floor(value))
    : 0;
}

type ConsumeResult =
  | { status: "ok"; paste: PasteMetaResponse }
  | { status: "not_found" }
  | { status: "requires_passcode"; paste: PasteMetaResponse }
  | { status: "invalid_passcode" };

function toMeta(
  id: string,
  data: PasteDocument,
  includeContent: boolean,
  burned = false
): PasteMetaResponse {
  return {
    id,
    title: data.title ?? null,
    createdAt: toIso(data.createdAt) ?? new Date().toISOString(),
    expiresAt: toIso(data.expiresAt),
    burnAfterRead: Boolean(data.burnAfterRead),
    requiresPasscode: Boolean(data.passcodeHash && data.passcodeSalt),
    ...(includeContent ? { content: data.content } : {}),
    ...(burned ? { burned: true } : {}),
  };
}

export async function getPasteMeta(id: string): Promise<ConsumeResult> {
  const ref = getDb().collection(PASTES_COLLECTION).doc(id);
  const snap = await ref.get();

  if (!snap.exists) {
    return { status: "not_found" };
  }

  const data = snap.data() as PasteDocument;
  if (isExpired(data.expiresAt)) {
    // Best-effort cleanup of expired docs
    await ref.delete().catch(() => undefined);
    return { status: "not_found" };
  }

  if (data.passcodeHash && data.passcodeSalt) {
    return {
      status: "requires_passcode",
      paste: toMeta(id, data, false),
    };
  }

  // Unprotected: if burn-after-read, do not auto-consume on meta fetch.
  // Caller must explicitly consume via consumePaste.
  return {
    status: "ok",
    paste: toMeta(id, data, false),
  };
}

export async function consumePaste(
  id: string,
  passcode?: string | null
): Promise<ConsumeResult> {
  const db = getDb();
  const ref = db.collection(PASTES_COLLECTION).doc(id);

  return db.runTransaction(async (tx) => {
    const snap = await tx.get(ref);
    if (!snap.exists) {
      return { status: "not_found" };
    }

    const data = snap.data() as PasteDocument;
    if (isExpired(data.expiresAt)) {
      tx.delete(ref);
      return { status: "not_found" };
    }

    const protectedPaste = Boolean(data.passcodeHash && data.passcodeSalt);
    if (protectedPaste) {
      if (!passcode || !PASSCODE_PATTERN.test(passcode)) {
        return {
          status: "requires_passcode",
          paste: toMeta(id, data, false),
        };
      }
      const valid = verifyPasscode(
        passcode,
        data.passcodeSalt!,
        data.passcodeHash!
      );
      if (!valid) {
        return { status: "invalid_passcode" };
      }
    }

    if (data.burnAfterRead) {
      tx.delete(ref);
      return {
        status: "ok",
        paste: toMeta(id, data, true, true),
      };
    }

    tx.update(ref, {
      readCount: FieldValue.increment(1),
    });

    return {
      status: "ok",
      paste: toMeta(id, data, true, false),
    };
  });
}
