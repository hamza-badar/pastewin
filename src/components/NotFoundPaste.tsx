import Link from "next/link";

export function NotFoundPaste() {
  return (
    <section className="fade-in-up mx-auto flex w-full max-w-xl flex-col items-start gap-6 px-5 py-16 sm:px-8 sm:py-24">
      <p className="font-sans text-xs uppercase tracking-[0.24em] text-ink-muted">
        Missing paste
      </p>
      <h1 className="font-display text-4xl leading-tight tracking-tight text-ink sm:text-5xl">
        No such paste exists
      </h1>
      <p className="max-w-md font-sans text-base leading-relaxed text-ink-muted sm:text-lg">
        It may have expired, already been burned after reading, or the link
        could be incorrect.
      </p>
      <Link
        href="/"
        className="inline-flex h-12 items-center justify-center rounded-md bg-cta px-6 font-sans text-sm font-semibold tracking-wide text-cta-ink transition-transform duration-200 hover:-translate-y-0.5"
      >
        Create a new paste
      </Link>
    </section>
  );
}
