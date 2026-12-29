import { NextResponse } from "next/server";
import { getTotalPasteCount } from "@/lib/pastes";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const pasteCount = await getTotalPasteCount();
    return NextResponse.json(
      { pasteCount },
      {
        headers: {
          "Cache-Control": "public, s-maxage=15, stale-while-revalidate=60",
        },
      }
    );
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to load stats.";
    const isConfig = message.includes("Missing Firebase");
    return NextResponse.json(
      {
        error: isConfig ? "Server is not configured for Firestore." : message,
        pasteCount: 0,
      },
      { status: isConfig ? 503 : 500 }
    );
  }
}
