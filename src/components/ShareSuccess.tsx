"use client";

import { useState } from "react";
import type { CreatePasteResponse } from "@/lib/types";

type Props = {
  result: CreatePasteResponse;
  passcode: string | null;
  onCreateAnother: () => void;
};

export function ShareSuccess({ result, passcode, onCreateAnother }: Props) {
  const [copied, setCopied] = useState<"link" | "passcode" | null>(null);

  async function copy(text: string, kind: "link" | "passcode") {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(kind);
      window.setTimeout(() => setCopied(null), 1800);
    } catch {
      // Fallback: select nothing — user can copy manually
    }
  }

  return (
    <section className="fade-in-up mx-auto flex w-full max-w-2xl flex-col gap-6 px-5 pb-20 sm:px-8">
      <div>
        <p className="font-sans text-xs uppercase tracking-[0.24em] text-ink-muted">
          Ready to share
        </p>
        <h1 className="mt-3 font-display text-4xl tracking-tight text-ink sm:text-5xl">
          Your paste is live
        </h1>
        <p className="mt-3 font-sans text-base text-ink-muted">
          {result.burnAfterRead
            ? "Burn after read is on—the first successful view deletes it forever."
            : result.expiresAt
              ? `Expires ${new Date(result.expiresAt).toLocaleString()}.`
              : "This paste will expire according to your chosen window."}
        </p>
      </div>

      <div className="grid gap-3 rounded-md border border-border bg-surface/70 p-4 sm:p-5">
        <label className="font-sans text-xs uppercase tracking-[0.2em] text-ink-muted">
          Shareable link
        </label>
        <div className="flex flex-col gap-3 sm:flex-row">
          <input
            readOnly
            value={result.url}
            className="h-12 flex-1 rounded-md border border-border bg-editor px-3 font-mono text-sm text-ink"
            onFocus={(e) => e.target.select()}
          />
          <button
            type="button"
            onClick={() => copy(result.url, "link")}
            className="inline-flex h-12 items-center justify-center rounded-md bg-cta px-5 font-sans text-sm font-semibold text-cta-ink transition-transform hover:-translate-y-0.5"
          >
            {copied === "link" ? "Copied" : "Copy link"}
          </button>
        </div>
      </div>

      {passcode ? (
        <div className="grid gap-3 rounded-md border border-border bg-surface/70 p-4 sm:p-5">
          <label className="font-sans text-xs uppercase tracking-[0.2em] text-ink-muted">
            Passcode
          </label>
          <div className="flex flex-wrap items-center gap-3">
            <span className="rounded-md border border-border bg-editor px-4 py-3 font-mono text-2xl tracking-[0.35em] text-ink">
              {passcode}
            </span>
            <button
              type="button"
              onClick={() => copy(passcode, "passcode")}
              className="inline-flex h-11 items-center justify-center rounded-md border border-border px-4 font-sans text-sm font-medium text-ink transition-colors hover:bg-accent-soft/70"
            >
              {copied === "passcode" ? "Copied" : "Copy passcode"}
            </button>
          </div>
          <p className="font-sans text-xs text-ink-muted">
            Send the passcode through a different channel when you can.
          </p>
        </div>
      ) : null}

      <button
        type="button"
        onClick={onCreateAnother}
        className="self-start font-sans text-sm text-ink underline decoration-border underline-offset-4 transition-colors hover:decoration-accent"
      >
        Create another paste
      </button>
    </section>
  );
}
