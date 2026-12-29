"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import type { PasteMetaResponse } from "@/lib/types";
import { DownloadDialog } from "./DownloadDialog";
import { LinedViewer } from "./LinedViewer";
import { NotFoundPaste } from "./NotFoundPaste";
import { PasscodeInput } from "./PasscodeInput";

type Props = {
  pasteId: string;
};

type Phase =
  | "loading"
  | "not_found"
  | "gate"
  | "burn_confirm"
  | "ready"
  | "error";

export function PasteViewer({ pasteId }: Props) {
  const [phase, setPhase] = useState<Phase>("loading");
  const [meta, setMeta] = useState<PasteMetaResponse | null>(null);
  const [content, setContent] = useState<string | null>(null);
  const [burned, setBurned] = useState(false);
  const [passcode, setPasscode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const [downloadOpen, setDownloadOpen] = useState(false);

  async function reveal(
    code: string | null,
    currentMeta?: PasteMetaResponse | null
  ) {
    setBusy(true);
    setError(null);
    try {
      const endpoint = code
        ? `/api/pastes/${pasteId}/unlock`
        : `/api/pastes/${pasteId}/reveal`;
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(code ? { passcode: code } : {}),
      });
      const data = await res.json();

      if (res.status === 404) {
        setPhase("not_found");
        return;
      }
      if (res.status === 403) {
        setError(data.error || "Incorrect passcode.");
        setPhase("gate");
        return;
      }
      if (res.status === 401) {
        setPhase("gate");
        setError("Passcode required.");
        return;
      }
      if (res.status === 429) {
        setError(data.error || "Too many attempts.");
        return;
      }
      if (!res.ok) {
        setError(data.error || "Could not reveal paste.");
        return;
      }

      const paste = data as PasteMetaResponse;
      setMeta(paste);
      setContent(paste.content ?? "");
      setBurned(Boolean(paste.burned));
      setPhase("ready");
    } catch {
      setError("Network error. Please try again.");
      if (currentMeta?.requiresPasscode) setPhase("gate");
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => {
    let cancelled = false;

    async function loadMeta() {
      try {
        const res = await fetch(`/api/pastes/${pasteId}`);
        if (cancelled) return;

        if (res.status === 404) {
          setPhase("not_found");
          return;
        }

        const data = (await res.json()) as PasteMetaResponse & {
          error?: string;
        };
        if (cancelled) return;

        if (!res.ok) {
          setError(data.error || "Could not load paste.");
          setPhase("error");
          return;
        }

        setMeta(data);

        if (data.requiresPasscode) {
          setPhase("gate");
          return;
        }

        if (data.burnAfterRead) {
          setPhase("burn_confirm");
          return;
        }

        // Auto-reveal unprotected, non-burn pastes
        setBusy(true);
        try {
          const revealRes = await fetch(`/api/pastes/${pasteId}/reveal`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: "{}",
          });
          if (cancelled) return;
          const revealData = await revealRes.json();
          if (revealRes.status === 404) {
            setPhase("not_found");
            return;
          }
          if (!revealRes.ok) {
            setError(revealData.error || "Could not reveal paste.");
            setPhase("error");
            return;
          }
          const paste = revealData as PasteMetaResponse;
          setMeta(paste);
          setContent(paste.content ?? "");
          setBurned(Boolean(paste.burned));
          setPhase("ready");
        } finally {
          if (!cancelled) setBusy(false);
        }
      } catch {
        if (!cancelled) {
          setError("Network error while loading paste.");
          setPhase("error");
        }
      }
    }

    loadMeta();
    return () => {
      cancelled = true;
    };
  }, [pasteId]);

  async function onUnlock(e: FormEvent) {
    e.preventDefault();
    if (passcode.length !== 4 || busy) return;

    if (meta?.burnAfterRead) {
      setPhase("burn_confirm");
      return;
    }

    await reveal(passcode, meta);
  }

  async function onConfirmBurn() {
    await reveal(meta?.requiresPasscode ? passcode : null, meta);
  }

  async function copyContent() {
    if (!content) return;
    try {
      await navigator.clipboard.writeText(content);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      /* ignore */
    }
  }

  if (phase === "loading") {
    return (
      <div className="fade-in mx-auto w-full max-w-3xl px-5 py-20 sm:px-8">
        <p className="font-sans text-sm text-ink-muted">Opening paste…</p>
      </div>
    );
  }

  if (phase === "not_found") {
    return <NotFoundPaste />;
  }

  if (phase === "error" && !meta) {
    return (
      <section className="fade-in-up mx-auto max-w-xl px-5 py-16 sm:px-8">
        <h1 className="font-display text-3xl text-ink">Something went wrong</h1>
        <p className="mt-3 font-sans text-ink-muted">{error}</p>
      </section>
    );
  }

  if (phase === "gate") {
    return (
      <section className="fade-in-up mx-auto flex w-full max-w-md flex-col gap-6 px-5 py-16 sm:px-8 sm:py-24">
        <div>
          <p className="font-sans text-xs uppercase tracking-[0.24em] text-ink-muted">
            Protected paste
          </p>
          <h1 className="mt-3 font-display text-4xl tracking-tight text-ink">
            Enter passcode
          </h1>
          {meta?.title ? (
            <p className="mt-2 font-sans text-ink-muted">{meta.title}</p>
          ) : null}
          {meta?.burnAfterRead ? (
            <p className="mt-4 rounded-md border border-danger/30 bg-danger-soft px-4 py-3 font-sans text-sm text-danger">
              This paste burns after a successful unlock. Viewing it once will
              delete it permanently.
            </p>
          ) : null}
        </div>

        <form onSubmit={onUnlock} className="grid gap-5">
          <PasscodeInput
            value={passcode}
            onChange={setPasscode}
            disabled={busy}
            autoFocus
          />
          {error ? (
            <p role="alert" className="font-sans text-sm text-danger">
              {error}
            </p>
          ) : null}
          <button
            type="submit"
            disabled={passcode.length !== 4 || busy}
            className="inline-flex h-12 items-center justify-center rounded-md bg-cta px-6 font-sans text-sm font-semibold text-cta-ink transition-transform hover:-translate-y-0.5 disabled:translate-y-0 disabled:opacity-45"
          >
            {busy ? "Checking…" : "Unlock"}
          </button>
        </form>
      </section>
    );
  }

  if (phase === "burn_confirm") {
    return (
      <section className="fade-in-up mx-auto flex w-full max-w-lg flex-col gap-6 px-5 py-16 sm:px-8 sm:py-24">
        <div>
          <p className="font-sans text-xs uppercase tracking-[0.24em] text-danger">
            Burn after read
          </p>
          <h1 className="mt-3 font-display text-4xl tracking-tight text-ink">
            Reveal and destroy?
          </h1>
          <p className="mt-4 font-sans text-base leading-relaxed text-ink-muted">
            Opening this paste will permanently delete it. Concurrent viewers
            cannot read it twice—only the first successful reveal wins.
          </p>
          {meta?.title ? (
            <p className="mt-3 font-sans text-sm text-ink">
              Title: <span className="font-medium">{meta.title}</span>
            </p>
          ) : null}
        </div>
        {error ? (
          <p role="alert" className="font-sans text-sm text-danger">
            {error}
          </p>
        ) : null}
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            disabled={busy}
            onClick={onConfirmBurn}
            className="inline-flex h-12 items-center justify-center rounded-md bg-cta px-6 font-sans text-sm font-semibold text-cta-ink transition-transform hover:-translate-y-0.5 disabled:opacity-45"
          >
            {busy ? "Revealing…" : "Reveal paste"}
          </button>
          <Link
            href="/"
            className="inline-flex h-12 items-center justify-center rounded-md border border-border px-6 font-sans text-sm text-ink transition-colors hover:bg-surface"
          >
            Leave unread
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="fade-in-up mx-auto flex w-full max-w-5xl flex-col gap-5 px-5 pb-20 sm:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          {meta?.title ? (
            <h1 className="font-display text-3xl tracking-tight text-ink sm:text-4xl">
              {meta.title}
            </h1>
          ) : (
            <h1 className="font-display text-3xl tracking-tight text-ink sm:text-4xl">
              Shared paste
            </h1>
          )}
          <p className="mt-2 font-sans text-sm text-ink-muted">
            {burned
              ? "This paste has been burned and no longer exists on the server."
              : meta?.expiresAt
                ? `Expires ${new Date(meta.expiresAt).toLocaleString()}`
                : "Open paste"}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={copyContent}
            className="inline-flex h-11 items-center justify-center rounded-md border border-border bg-surface/70 px-4 font-sans text-sm font-medium text-ink transition-colors hover:bg-accent-soft/60"
          >
            {copied ? "Copied" : "Copy content"}
          </button>
          <button
            type="button"
            onClick={() => setDownloadOpen(true)}
            className="inline-flex h-11 items-center justify-center rounded-md border border-border bg-surface/70 px-4 font-sans text-sm font-medium text-ink transition-colors hover:bg-accent-soft/60"
          >
            Download
          </button>
        </div>
      </div>

      {burned ? (
        <p
          role="status"
          className="rounded-md border border-danger/30 bg-danger-soft px-4 py-3 font-sans text-sm text-danger"
        >
          Burn complete. Save what you need—refreshing will show “No such paste
          exists.”
        </p>
      ) : null}

      <LinedViewer content={content ?? ""} />

      <DownloadDialog
        open={downloadOpen}
        onClose={() => setDownloadOpen(false)}
        content={content ?? ""}
        title={meta?.title}
        pasteId={pasteId}
      />
    </section>
  );
}
