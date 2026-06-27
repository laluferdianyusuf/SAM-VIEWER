import { uri } from "./uri";

const BLOCKED_SCHEMES = /^(javascript|data|vbscript|file):/i;

export function resolveVideoUrl(path: string): string {
  if (!path || path === "tidak ada url" || path === "tidak ada file") {
    return "";
  }

  const trimmed = path.trim();

  if (BLOCKED_SCHEMES.test(trimmed)) {
    return "";
  }

  if (/^https?:\/\//i.test(trimmed)) {
    try {
      const parsed = new URL(trimmed);
      if (!["http:", "https:"].includes(parsed.protocol)) {
        return "";
      }
      return trimmed;
    } catch {
      return "";
    }
  }

  if (trimmed.startsWith("/")) {
    return `${uri.replace(/\/$/, "")}${trimmed}`;
  }

  return "";
}
