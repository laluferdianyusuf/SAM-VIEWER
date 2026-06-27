import axios from "axios";

export function getErrorMessage(err: unknown, fallback = "Unknown error"): string {
  if (axios.isAxiosError(err)) {
    const data = err.response?.data as { message?: string } | undefined;
    if (data?.message) return data.message;
    return err.message || fallback;
  }

  if (err instanceof Error) {
    return err.message;
  }

  if (typeof err === "string") {
    return err;
  }

  return fallback;
}

export function loadStoredLogs(key: string): string[] {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : [];
  } catch {
    localStorage.removeItem(key);
    return [];
  }
}
