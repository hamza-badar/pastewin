"use client";

import { useEffect, useId, useRef, type FormEvent } from "react";
import {
  defaultPasteFilename,
  downloadTextFile,
  sanitizeFilename,
} from "@/lib/download";

type Props = {
  open: boolean;
  onClose: () => void;
  content: string;
  title: string | null | undefined;
  pasteId: string;
};

export function DownloadDialog({
  open,
  onClose,
  content,
  title,
  pasteId,
}: Props) {
  const defaultName = defaultPasteFilename(title, pasteId);
  const inputRef = useRef<HTMLInputElement>(null);
  const titleId = useId();
  const descId = useId();

  useEffect(() => {
    if (!open) return;
    const t = window.setTimeout(() => {
      inputRef.current?.focus();
      inputRef.current?.select();
    }, 30);
    return () => window.clearTimeout(t);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const raw = new FormData(form).get("filename");
    const value = typeof raw === "string" ? raw : "";
    const filename = sanitizeFilename(value, defaultName);
    downloadTextFile(filename, content);
    onClose();
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[color-mix(in_srgb,var(--ink)_35%,transparent)] p-4 backdrop-blur-[2px] sm:items-center"
      role="presentation"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descId}
        className="fade-in-up w-full max-w-md rounded-lg border border-border bg-surface-elevated p-5 shadow-[0_20px_50px_var(--shadow)] sm:p-6"
      >
        <h2
          id={titleId}
          className="font-display text-2xl tracking-tight text-ink"
        >
          Download paste
        </h2>
        <p id={descId} className="mt-2 font-sans text-sm text-ink-muted">
          Choose a file name, or leave blank to use the default.
        </p>

        <form key={String(open)} onSubmit={onSubmit} className="mt-5 grid gap-4">
          <label className="grid gap-2">
            <span className="font-sans text-xs uppercase tracking-[0.2em] text-ink-muted">
              File name
            </span>
            <input
              ref={inputRef}
              name="filename"
              type="text"
              defaultValue=""
              placeholder={defaultName}
              autoComplete="off"
              spellCheck={false}
              className="h-12 rounded-md border border-border bg-editor px-3 font-mono text-sm text-ink placeholder:text-ink-muted/70 focus:border-accent focus:outline-none focus:ring-2 focus:ring-ring/30"
            />
          </label>

          <div className="flex flex-wrap justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex h-11 items-center justify-center rounded-md border border-border px-4 font-sans text-sm text-ink transition-colors hover:bg-surface"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex h-11 items-center justify-center rounded-md bg-cta px-5 font-sans text-sm font-semibold text-cta-ink transition-transform hover:-translate-y-0.5"
            >
              Download
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
