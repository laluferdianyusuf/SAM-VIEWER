import type { SafeUser } from "./api";

declare global {
  namespace Express {
    interface Request {
      users?: SafeUser | null;
      validated?: Record<string, unknown>;
    }
  }
}

export {};
