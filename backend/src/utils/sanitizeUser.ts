import type { SafeUser } from "../types/api";

interface UserLike {
  toJSON?: () => Record<string, unknown>;
  [key: string]: unknown;
}

export function sanitizeUser(user: UserLike | null | undefined): SafeUser | null {
  if (!user) return null;

  const plain = (user.toJSON ? user.toJSON() : { ...user }) as SafeUser & {
    password?: string;
  };
  delete plain.password;

  return plain;
}

export function sanitizeUsers(users: unknown): SafeUser[] {
  if (!Array.isArray(users)) return [];
  return users
    .map((user) => sanitizeUser(user as UserLike))
    .filter((user): user is SafeUser => user !== null);
}
