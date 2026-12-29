"use client";

import { useMemo, useState, useTransition, type FormEvent } from "react";
import { generatePasscode } from "@/lib/client-passcode";
import {
  DEFAULT_EXPIRATION,
  EXPIRATION_OPTIONS,
  MAX_CONTENT_LENGTH,
  MAX_TITLE_LENGTH,
  type CreatePasteResponse,
  type ExpirationOption,
} from "@/lib/types";
import { LinedEditor } from "./LinedEditor";
import { PasteCount } from "./PasteCount";
import { ShareSuccess } from "./ShareSuccess";

export function CreatePasteForm() {
  const [content, setContent] = useState("");
  const [title, setTitle] = useState("");
  const [expiration, setExpiration] =
    useState<ExpirationOption>(DEFAULT_EXPIRATION);
  const [usePasscode, setUsePasscode] = useState(false);
  const [passcode, setPasscode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [created, setCreated] = useState<CreatePasteResponse | null>(null);
  const [pending, startTransition] = useTransition();
  const [statsBump, setStatsBump] = useState(0);

  const charsLeft = MAX_CONTENT_LENGTH - content.length;
  const isBurn = expiration === "burn";
  const canSubmit =
    content.trim().length > 0 && (!usePasscode || passcode.length === 4);

  const burnWarning = useMemo(
    () =>
      isBurn
        ? "This paste will be permanently deleted after the first successful view."
        : null,
    [isBurn]
  );

  function setPasscodeEnabled(enabled: boolean) {
    setUsePasscode(enabled);
    if (enabled) {
      setPasscode(generatePasscode(4));
    } else {
      setPasscode("");
    }
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!canSubmit || pending) return;
    setError(null);

    startTransition(async () => {
      try {
        const res = await fetch("/api/pastes", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            content,
            title: title.trim() || undefined,
            expiration,
            passcode: usePasscode ? passcode : undefined,
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          setError(data.error || "Could not create paste.");
          return;
        }
        setStatsBump((n) => n + 1);
        setCreated(data as CreatePasteResponse);
      } catch {
        setError("Network error. Please try again.");
      }
    });
  }

  if (created) {
    return (
      <ShareSuccess
        result={created}
        passcode={usePasscode ? passcode : null}
        onCreateAnother={() => {
          setCreated(null);
          setContent("");
          setTitle("");
          setExpiration(DEFAULT_EXPIRATION);
          setUsePasscode(false);
          setPasscode("");
          setError(null);
        }}
      />
    );
  }

  return (
    <form
      onSubmit={onSubmit}
      className="rise-stagger mx-auto flex w-full max-w-5xl flex-col gap-7 px-5 pb-8 sm:px-8"
    >
      <div className="max-w-2xl">
        <h1 className="font-display text-4xl leading-[1.05] tracking-tight text-ink sm:text-5xl">
          Paste once.
          <br />
          Share lightly.
        </h1>
        <p className="mt-4 max-w-lg font-sans text-base leading-relaxed text-ink-muted sm:text-lg">
          Drop notes or code, choose how long they live, and send a quiet link.
          Optional passcodes keep curious eyes out.
        </p>
        <PasteCount bump={statsBump} />
      </div>

      <div className="grid gap-5">
        <label className="grid gap-2">
          <span className="font-sans text-xs uppercase tracking-[0.2em] text-ink-muted">
            Title <span className="normal-case tracking-normal">(optional)</span>
          </span>
          <input
            type="text"
            value={title}
            maxLength={MAX_TITLE_LENGTH}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="A short label for the recipient"
            className="h-12 rounded-md border border-border bg-surface/60 px-4 font-sans text-base text-ink placeholder:text-ink-muted/70 transition-colors focus:border-accent focus:outline-none focus:ring-2 focus:ring-ring/30"
          />
        </label>

        <div className="grid gap-2">
          <div className="flex items-end justify-between gap-3">
            <label
              htmlFor="paste-content"
              className="font-sans text-xs uppercase tracking-[0.2em] text-ink-muted"
            >
              Content
            </label>
            <span
              className={`font-mono text-xs ${
                charsLeft < 1000 ? "text-danger" : "text-ink-muted"
              }`}
            >
              {content.length.toLocaleString()} /{" "}
              {MAX_CONTENT_LENGTH.toLocaleString()}
            </span>
          </div>
          <LinedEditor
            id="paste-content"
            value={content}
            onChange={setContent}
            maxLength={MAX_CONTENT_LENGTH}
            required
            placeholder="// paste text, notes, or code…"
          />
        </div>
      </div>

      <fieldset className="grid gap-3">
        <legend className="font-sans text-xs uppercase tracking-[0.2em] text-ink-muted">
          Expiration
        </legend>
        <div className="flex flex-wrap gap-2">
          {EXPIRATION_OPTIONS.map((opt) => {
            const active = expiration === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => setExpiration(opt.value)}
                aria-pressed={active}
                title={opt.description}
                className={`rounded-full border px-4 py-2 font-sans text-sm transition-all duration-200 ${
                  active
                    ? "border-accent bg-accent-soft text-ink shadow-sm"
                    : "border-border-subtle bg-surface/40 text-ink-muted hover:border-border hover:text-ink"
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
        {burnWarning ? (
          <p
            role="status"
            className="rounded-md border border-danger/30 bg-danger-soft px-4 py-3 font-sans text-sm leading-relaxed text-danger"
          >
            {burnWarning}
          </p>
        ) : null}
      </fieldset>

      <section className="grid gap-4 rounded-md border border-border-subtle bg-surface/50 p-4 sm:p-5">
        <label className="flex cursor-pointer items-center gap-3 font-sans text-sm text-ink">
          <input
            type="checkbox"
            checked={usePasscode}
            onChange={(e) => setPasscodeEnabled(e.target.checked)}
            className="h-4 w-4 accent-[var(--accent-strong)]"
          />
          Protect with a generated passcode
        </label>

        {usePasscode ? (
          <div className="grid gap-3">
            <div className="flex flex-wrap items-center gap-3">
              <span
                className="rounded-md border border-border bg-editor px-4 py-3 font-mono text-2xl tracking-[0.35em] text-ink"
                aria-label="Generated passcode"
              >
                {passcode}
              </span>
              <button
                type="button"
                onClick={() => setPasscode(generatePasscode(4))}
                className="rounded-full border border-border px-3 py-1.5 font-sans text-xs font-medium uppercase tracking-[0.14em] text-ink transition-colors hover:bg-accent-soft/70"
              >
                Regenerate
              </button>
            </div>
            <p className="font-sans text-xs text-ink-muted">
              Copy this code and share it separately. Recipients will need it to
              open the paste.
            </p>
          </div>
        ) : null}
      </section>

      {error ? (
        <p role="alert" className="font-sans text-sm text-danger">
          {error}
        </p>
      ) : null}

      <div className="flex flex-wrap items-center gap-4">
        <button
          type="submit"
          disabled={!canSubmit || pending}
          className="inline-flex h-12 min-w-[10rem] items-center justify-center rounded-md bg-cta px-7 font-sans text-sm font-semibold tracking-wide text-cta-ink transition-all duration-200 hover:-translate-y-0.5 disabled:translate-y-0 disabled:cursor-not-allowed disabled:opacity-45"
        >
          {pending ? "Publishing…" : "Create paste"}
        </button>
        <p className="font-sans text-xs text-ink-muted">
          Default expiry is 1 week unless you choose otherwise.
        </p>
      </div>
    </form>
  );
}
