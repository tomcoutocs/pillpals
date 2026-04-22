/** Relative in-app path only — blocks open redirects (e.g. `//evil.com`). */
export function safeAppPath(
  next: string | null | undefined,
  fallback = "/",
): string {
  if (!next || typeof next !== "string") return fallback;
  if (!next.startsWith("/") || next.startsWith("//")) return fallback;
  return next;
}
