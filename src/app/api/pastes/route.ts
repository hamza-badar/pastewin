import { NextResponse } from "next/server";
import { createPaste, validateCreateBody } from "@/lib/pastes";

export const runtime = "nodejs";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const validated = validateCreateBody(body);
  if (!validated.ok) {
    return NextResponse.json({ error: validated.error }, { status: 400 });
  }

  try {
    const paste = await createPaste(validated.data);
    return NextResponse.json(paste, { status: 201 });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to create paste.";
    const isConfig = message.includes("Missing Firebase");
    return NextResponse.json(
      { error: isConfig ? "Server is not configured for Firestore." : message },
      { status: isConfig ? 503 : 500 }
    );
  }
}
