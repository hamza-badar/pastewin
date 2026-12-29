import { NextResponse } from "next/server";
import { consumePaste } from "@/lib/pastes";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { PASSCODE_PATTERN } from "@/lib/types";

export const runtime = "nodejs";

type RouteContext = { params: Promise<{ id: string }> };

export async function POST(request: Request, context: RouteContext) {
  const { id } = await context.params;

  if (!id || !/^[A-Za-z0-9_-]{6,32}$/.test(id)) {
    return NextResponse.json({ error: "No such paste exists" }, { status: 404 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const passcode =
    body && typeof body === "object" && "passcode" in body
      ? String((body as { passcode?: unknown }).passcode ?? "")
      : "";

  // Empty passcode is allowed for unprotected burn-after-read reveals
  if (passcode.length > 0 && !PASSCODE_PATTERN.test(passcode)) {
    return NextResponse.json(
      { error: "Passcode must be exactly 4 alphanumeric characters." },
      { status: 400 }
    );
  }

  const ip = getClientIp(request);
  const limit = checkRateLimit(`unlock:${id}:${ip}`);
  if (!limit.allowed) {
    return NextResponse.json(
      {
        error: "Too many attempts. Please try again later.",
        retryAfterSec: limit.retryAfterSec,
      },
      {
        status: 429,
        headers: { "Retry-After": String(limit.retryAfterSec) },
      }
    );
  }

  try {
    const result = await consumePaste(id, passcode || null);

    if (result.status === "not_found") {
      return NextResponse.json(
        { error: "No such paste exists" },
        { status: 404 }
      );
    }

    if (result.status === "requires_passcode") {
      return NextResponse.json(
        { error: "Passcode required.", requiresPasscode: true },
        { status: 401 }
      );
    }

    if (result.status === "invalid_passcode") {
      return NextResponse.json(
        { error: "Incorrect passcode.", remaining: limit.remaining },
        { status: 403 }
      );
    }

    return NextResponse.json(result.paste, { status: 200 });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to unlock paste.";
    const isConfig = message.includes("Missing Firebase");
    return NextResponse.json(
      { error: isConfig ? "Server is not configured for Firestore." : message },
      { status: isConfig ? 503 : 500 }
    );
  }
}
