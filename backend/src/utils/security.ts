import path from "path";

const BLOCKED_HOSTS = new Set([
  "169.254.169.254",
  "metadata.google.internal",
  "metadata.google",
]);

interface DeviceHosts {
  deviceIP?: string | null;
  cameraIP?: string | null;
}

function isPrivateOrLoopbackHost(hostname: string): boolean {
  const host = hostname.toLowerCase();

  if (host === "localhost" || host === "0.0.0.0" || host === "::1") {
    return true;
  }

  if (host.startsWith("127.")) return true;

  const parts = host.split(".").map(Number);
  if (parts.length === 4 && parts.every((p) => !Number.isNaN(p))) {
    if (parts[0] === 10) return true;
    if (parts[0] === 192 && parts[1] === 168) return true;
    if (parts[0] === 169 && parts[1] === 254) return true;
    if (parts[0] === 172 && parts[1] >= 16 && parts[1] <= 31) return true;
  }

  return false;
}

export function isAllowedVideoUrl(
  urlString: string,
  device?: DeviceHosts | null
): boolean {
  try {
    const parsed = new URL(urlString);

    if (!["http:", "https:"].includes(parsed.protocol)) {
      return false;
    }

    const hostname = parsed.hostname.toLowerCase();

    if (BLOCKED_HOSTS.has(hostname)) {
      return false;
    }

    const deviceHosts = [device?.deviceIP, device?.cameraIP]
      .filter(Boolean)
      .map((ip) => String(ip).toLowerCase());

    if (deviceHosts.includes(hostname)) {
      return true;
    }

    if (isPrivateOrLoopbackHost(hostname)) {
      return false;
    }

    return true;
  } catch {
    return false;
  }
}

export function sanitizeJsonFilename(filename: unknown): string | null {
  if (!filename || typeof filename !== "string") {
    return null;
  }

  const base = path.basename(filename);

  if (!/^[a-zA-Z0-9._-]+\.json$/.test(base)) {
    return null;
  }

  return base;
}

export function sanitizeDrivePath(drivePath: unknown): string {
  if (process.platform === "win32") {
    if (typeof drivePath === "string" && /^[A-Za-z]:\\?$/.test(drivePath)) {
      return `${drivePath.charAt(0).toUpperCase()}:\\`;
    }
    return "C:\\";
  }

  return "/";
}

export function getAllowedOrigins(): string[] {
  const fromEnv = process.env.ALLOWED_ORIGINS;

  if (fromEnv) {
    return fromEnv
      .split(",")
      .map((origin) => origin.trim())
      .filter(Boolean);
  }

  return [
    "http://localhost:5123",
    "http://localhost:2090",
    "http://127.0.0.1:5123",
    "http://127.0.0.1:2090",
  ];
}

export function isOriginAllowed(origin?: string | null): boolean {
  if (!origin) return true;

  const allowedOrigins = getAllowedOrigins();

  if (allowedOrigins.includes(origin)) {
    return true;
  }

  if (
    process.env.NODE_ENV !== "production" &&
    /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)
  ) {
    return true;
  }

  return false;
}
