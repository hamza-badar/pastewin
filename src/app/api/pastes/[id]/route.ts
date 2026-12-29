import { NextResponse } from "next/server";
import { getPasteMeta } from "@/lib/pastes";

export const runtime = "nodejs";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_request: Request, context: RouteContext) {
  const { id } = await context.params;

  if (!id || !/^[A-Za-z0-9_-]{6,32}$/.test(id)) {
    return NextResponse.json({ error: "No such paste exists" }, { status: 404 });
  }

  try {
    const result = await getPasteMeta(id);

    if (result.status === "not_found") {
      return NextResponse.json(
        { error: "No such paste exists" },
        { status: 404 }
      );
    }

    if (result.status === "invalid_passcode") {
      return NextResponse.json(
        { error: "No such paste exists" },
        { status: 404 }
      );
    }

    return NextResponse.json(result.paste, { status: 200 });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to load paste.";
    const isConfig = message.includes("Missing Firebase");
    return NextResponse.json(
      { error: isConfig ? "Server is not configured for Firestore." : message },
      { status: isConfig ? 503 : 500 }
    );
  }
}
