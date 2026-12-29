"use client";

import { useTheme } from "./ThemeProvider";

export function ThemeToggle() {
  const { theme, toggleTheme, ready } = useTheme();

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={
        theme === "dark" ? "Switch to light theme" : "Switch to dark theme"
      }
      className="group relative inline-flex h-10 w-10 items-center justify-center rounded-full border border-border bg-surface/70 text-ink transition-all duration-300 hover:border-accent hover:bg-accent-soft/60"
    >
      <span
        className={`absolute transition-all duration-300 ${
          ready && theme === "dark"
            ? "scale-100 opacity-100 rotate-0"
            : "scale-50 opacity-0 -rotate-45"
        }`}
        aria-hidden
      >
        <SunIcon />
      </span>
      <span
        className={`absolute transition-all duration-300 ${
          !ready || theme === "light"
            ? "scale-100 opacity-100 rotate-0"
            : "scale-50 opacity-0 rotate-45"
        }`}
        aria-hidden
      >
        <MoonIcon />
      </span>
    </button>
  );
}

function SunIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
      <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.6" />
      <path
        d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.05 5.05l1.56 1.56M17.39 17.39l1.56 1.56M18.95 5.05l-1.56 1.56M6.61 17.39l-1.56 1.56"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

function MoonIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M20 14.2A7.6 7.6 0 0 1 9.8 4 7.8 7.8 0 1 0 20 14.2Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    </svg>
  );
}
