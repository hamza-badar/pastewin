import { NextResponse } from "next/server";
import { consumePaste } from "@/lib/pastes";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

export const runtime = "nodejs";

type RouteContext = { params: Promise<{ id: string }> };

/**
 * Explicit reveal for unprotected pastes (including burn-after-read).
 * Protected pastes must use /unlock with a passcode.
 */
export async function POST(request: Request, context: RouteContext) {
  const { id } = await context.params;

  if (!id || !/^[A-Za-z0-9_-]{6,32}$/.test(id)) {
    return NextResponse.json({ error: "No such paste exists" }, { status: 404 });
  }

  const ip = getClientIp(request);
  const limit = checkRateLimit(`reveal:${id}:${ip}`);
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
    const result = await consumePaste(id, null);

    if (result.status === "not_found") {
      return NextResponse.json(
        { error: "No such paste exists" },
        { status: 404 }
      );
    }

    if (
      result.status === "requires_passcode" ||
      result.status === "invalid_passcode"
    ) {
      return NextResponse.json(
        { error: "Passcode required.", requiresPasscode: true },
        { status: 401 }
      );
    }

    return NextResponse.json(result.paste, { status: 200 });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to reveal paste.";
    const isConfig = message.includes("Missing Firebase");
    return NextResponse.json(
      { error: isConfig ? "Server is not configured for Firestore." : message },
      { status: isConfig ? 503 : 500 }
    );
  }
}