import type { Metadata, Viewport } from "next";
import { Fraunces, JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google";
import { Header } from "@/components/Header";
import { ThemeProvider, themeInitScript } from "@/components/ThemeProvider";
import "./globals.css";

const display = Fraunces({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

const sans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const mono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "PasteWin",
    template: "%s · PasteWin",
  },
  description:
    "Ephemeral pastes with optional passcodes, expirations, and burn-after-read sharing.",
  applicationName: "PasteWin",
  icons: {
    icon: [{ url: "/icon", type: "image/png" }],
    apple: [{ url: "/apple-icon", type: "image/png" }],
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F5F5F0" },
    { media: "(prefers-color-scheme: dark)", color: "#0A0C09" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${display.variable} ${sans.variable} ${mono.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-full font-sans text-ink">
        <ThemeProvider>
          <div className="relative z-0 flex min-h-dvh flex-col">
            <Header />
            <main className="flex-1">{children}</main>
            <footer className="mx-auto w-full max-w-5xl px-5 pb-10 pt-6 sm:px-8">
              <div className="grid max-w-xl gap-2 border-t border-border-subtle pt-6">
                <p className="font-sans text-xs leading-relaxed tracking-wide text-ink-muted">
                  Pastes are private by design—we never sell your data, and no
                  one at PasteWin reads your content. Links stay with you; we
                  don’t share them.
                </p>
                <p className="font-sans text-xs tracking-wide text-ink-muted">
                  Created by{" "}
                  <span className="text-ink">Hamza Badar</span>
                  <span aria-hidden> · </span>
                  free-tier friendly
                </p>
              </div>
            </footer>
          </div>
        </ThemeProvider>
      </body>
    </html>
  );
}
