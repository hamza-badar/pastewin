"use client";

import { useMemo, useRef, type UIEvent } from "react";

type Props = {
  value: string;
  onChange: (value: string) => void;
  maxLength: number;
  placeholder?: string;
  required?: boolean;
  id?: string;
  rows?: number;
};

export function LinedEditor({
  value,
  onChange,
  maxLength,
  placeholder,
  required,
  id,
  rows = 14,
}: Props) {
  const lineRef = useRef<HTMLDivElement>(null);
  const areaRef = useRef<HTMLTextAreaElement>(null);

  const lineCount = useMemo(() => {
    if (!value) return 1;
    let count = 1;
    for (let i = 0; i < value.length; i++) {
      if (value.charCodeAt(i) === 10) count += 1;
    }
    return count;
  }, [value]);

  const lines = useMemo(
    () => Array.from({ length: lineCount }, (_, i) => i + 1),
    [lineCount]
  );

  function syncScroll(e: UIEvent<HTMLTextAreaElement>) {
    if (lineRef.current) {
      lineRef.current.scrollTop = e.currentTarget.scrollTop;
    }
  }

  return (
    <div className="flex min-h-[280px] overflow-hidden rounded-md border border-border bg-editor shadow-[inset_0_1px_0_var(--shadow)] transition-colors focus-within:border-accent focus-within:ring-2 focus-within:ring-ring/30">
      <div
        ref={lineRef}
        aria-hidden
        className="shrink-0 select-none overflow-hidden border-r border-border-subtle bg-surface/40 px-2.5 py-4 text-right font-mono text-[0.925rem] leading-relaxed text-ink-muted/70"
      >
        {lines.map((n) => (
          <div key={n}>{n}</div>
        ))}
      </div>
      <textarea
        ref={areaRef}
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value.slice(0, maxLength))}
        onScroll={syncScroll}
        required={required}
        rows={rows}
        spellCheck={false}
        placeholder={placeholder}
        className="min-h-[280px] w-full flex-1 resize-y bg-transparent px-3 py-4 font-mono text-[0.925rem] leading-relaxed text-ink placeholder:text-ink-muted/60 focus:outline-none"
      />
    </div>
  );
}
