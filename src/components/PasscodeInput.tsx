"use client";

import { useRef, type KeyboardEvent, type ClipboardEvent } from "react";

type Props = {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  autoFocus?: boolean;
  id?: string;
};

const LENGTH = 4;

export function PasscodeInput({
  value,
  onChange,
  disabled,
  autoFocus,
  id,
}: Props) {
  const refs = useRef<Array<HTMLInputElement | null>>([]);
  const chars = Array.from({ length: LENGTH }, (_, i) => value[i] ?? "");

  function setAt(index: number, char: string) {
    const next = chars.slice();
    next[index] = char;
    onChange(next.join("").slice(0, LENGTH));
  }

  function handleChange(index: number, raw: string) {
    const cleaned = raw.replace(/[^A-Za-z0-9]/g, "");
    if (!cleaned) {
      setAt(index, "");
      return;
    }
    const char = cleaned.slice(-1);
    setAt(index, char);
    if (index < LENGTH - 1) {
      refs.current[index + 1]?.focus();
    }
  }

  function handleKeyDown(index: number, e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Backspace") {
      if (chars[index]) {
        setAt(index, "");
      } else if (index > 0) {
        setAt(index - 1, "");
        refs.current[index - 1]?.focus();
      }
      e.preventDefault();
    } else if (e.key === "ArrowLeft" && index > 0) {
      refs.current[index - 1]?.focus();
    } else if (e.key === "ArrowRight" && index < LENGTH - 1) {
      refs.current[index + 1]?.focus();
    }
  }

  function handlePaste(e: ClipboardEvent<HTMLInputElement>) {
    e.preventDefault();
    const text = e.clipboardData
      .getData("text")
      .replace(/[^A-Za-z0-9]/g, "")
      .slice(0, LENGTH);
    if (!text) return;
    onChange(text);
    const focusIndex = Math.min(text.length, LENGTH - 1);
    refs.current[focusIndex]?.focus();
  }

  return (
    <div className="flex gap-2.5" role="group" aria-label="4-character passcode">
      {chars.map((char, index) => (
        <input
          key={index}
          ref={(el) => {
            refs.current[index] = el;
          }}
          id={index === 0 ? id : undefined}
          type="text"
          inputMode="text"
          autoComplete="one-time-code"
          autoCapitalize="off"
          autoCorrect="off"
          spellCheck={false}
          maxLength={1}
          disabled={disabled}
          autoFocus={autoFocus && index === 0}
          value={char}
          aria-label={`Passcode character ${index + 1}`}
          onChange={(e) => handleChange(index, e.target.value)}
          onKeyDown={(e) => handleKeyDown(index, e)}
          onPaste={handlePaste}
          onFocus={(e) => e.target.select()}
          className="h-14 w-12 rounded-md border border-border bg-editor text-center font-mono text-xl tracking-widest text-ink shadow-[inset_0_1px_0_var(--shadow)] transition-colors focus:border-accent focus:outline-none focus:ring-2 focus:ring-ring/40 disabled:opacity-50 sm:h-16 sm:w-14 sm:text-2xl"
          pattern="[A-Za-z0-9]"
        />
      ))}
    </div>
  );
}
