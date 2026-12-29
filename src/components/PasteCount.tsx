"use client";

import { useEffect, useState } from "react";

type Props = {
  /** Bump after a successful create for instant local hype. */
  bump?: number;
};

function formatCount(n: number): string {
  return n.toLocaleString();
}

export function PasteCount({ bump = 0 }: Props) {
  const [count, setCount] = useState<number | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const res = await fetch("/api/stats", { cache: "no-store" });
        const data = await res.json();
        if (cancelled) return;
        if (typeof data.pasteCount === "number") {
          setCount(Math.max(0, Math.floor(data.pasteCount)));
        } else {
          setCount(0);
        }
      } catch {
        if (!cancelled) setCount(0);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [bump]);

  if (count === null) {
    return (
      <p className="mt-5 font-sans text-sm text-ink-muted/70" aria-hidden>
        …
      </p>
    );
  }

  if (count <= 0) {
    return (
      <p className="mt-5 font-sans text-sm text-ink-muted">
        Be the first to drop a paste.
      </p>
    );
  }

  return (
    <p className="mt-5 font-sans text-sm text-ink-muted">
      <span className="font-display text-2xl tracking-tight text-ink tabular-nums sm:text-3xl">
        {formatCount(count)}
      </span>
      <span className="ml-2 align-middle">
        {count === 1 ? "paste shared so far" : "pastes shared so far"}
        <span aria-hidden> — and counting</span>
      </span>
    </p>
  );
}
