import type { AuthUser } from "@tringplay/types";

/** "Ann Lee" -> "AL", "ann.lee@example.com" -> "AL". */
export function initialsOf(user: AuthUser): string {
  const source = user.name?.trim() || user.email;
  const parts = source.split(/[\s@.]+/).filter(Boolean);
  return ((parts[0]?.[0] ?? "?") + (parts.length > 1 ? (parts[1]?.[0] ?? "") : "")).toUpperCase();
}
