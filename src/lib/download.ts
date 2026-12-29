/** Safe-ish filename for downloads; keeps extension if present. */
export function sanitizeFilename(raw: string, fallback: string): string {
  const trimmed = raw.trim();
  const base = trimmed || fallback;
  const cleaned = base
    .replace(/[<>:"/\\|?*\u0000-\u001f]/g, "-")
    .replace(/\s+/g, " ")
    .replace(/\.+$/g, "")
    .slice(0, 120)
    .trim();
  const name = cleaned || fallback;
  return /\.[A-Za-z0-9]{1,8}$/.test(name) ? name : `${name}.txt`;
}

export function defaultPasteFilename(
  title: string | null | undefined,
  pasteId: string
): string {
  if (title && title.trim()) {
    const slug = title
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 60);
    if (slug) return `${slug}.txt`;
  }
  return `pastewin-${pasteId}.txt`;
}

export function downloadTextFile(filename: string, content: string) {
  const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.rel = "noopener";
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
