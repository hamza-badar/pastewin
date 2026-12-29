import Link from "next/link";
import { ClipMark } from "./ClipMark";
import { ThemeToggle } from "./ThemeToggle";

export function Header() {
  return (
    <header className="relative z-10 mx-auto flex w-full max-w-5xl items-center justify-between px-5 py-6 sm:px-8 sm:py-8">
      <Link
        href="/"
        className="group inline-flex items-center gap-2.5 no-underline"
      >
        <ClipMark className="h-7 w-7 shrink-0 text-accent transition-opacity group-hover:opacity-80 sm:h-8 sm:w-8" />
        <span className="inline-flex items-baseline gap-2">
          <span className="font-display text-[2rem] leading-none tracking-tight text-ink transition-opacity group-hover:opacity-80 sm:text-[2.35rem]">
            PasteWin
          </span>
          <span className="hidden font-sans text-[0.7rem] uppercase tracking-[0.22em] text-ink-muted sm:inline">
            ephemeral notes
          </span>
        </span>
      </Link>
      <ThemeToggle />
    </header>
  );
}
