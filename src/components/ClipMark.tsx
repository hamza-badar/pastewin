type Props = {
  className?: string;
  title?: string;
};

/** Inline paperclip mark used in the header (and anywhere else the brand mark appears). */
export function ClipMark({ className, title }: Props) {
  return (
    <svg
      className={className}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden={title ? undefined : true}
      role={title ? "img" : undefined}
    >
      {title ? <title>{title}</title> : null}
      <path
        d="M20.5 9.25v11.1a4.5 4.5 0 0 1-9 0V8.6a2.85 2.85 0 1 1 5.7 0v10.45a1.2 1.2 0 1 1-2.4 0V9.4"
        stroke="currentColor"
        strokeWidth="2.15"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
