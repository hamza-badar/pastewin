"use client";

import { useMemo } from "react";

type Props = {
  content: string;
};

export function LinedViewer({ content }: Props) {
  const lines = useMemo(() => {
    return content.length === 0 ? [""] : content.split("\n");
  }, [content]);

  return (
    <div className="overflow-auto rounded-md border border-border bg-editor shadow-[inset_0_1px_0_var(--shadow)]">
      <div className="inline-block min-w-full py-4 font-mono text-[0.9rem] leading-relaxed sm:py-6">
        {lines.map((line, i) => (
          <div key={i} className="flex min-w-full">
            <span
              aria-hidden
              className="sticky left-0 w-10 shrink-0 select-none border-r border-border-subtle bg-editor px-2 text-right text-ink-muted/70 sm:w-12"
            >
              {i + 1}
            </span>
            <span className="whitespace-pre-wrap break-words px-3 text-ink sm:px-5">
              {line.length === 0 ? "\u00a0" : line}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
