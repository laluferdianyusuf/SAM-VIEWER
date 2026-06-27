import type { User } from "@/types/types";

export function isAdmin(user: User | null | undefined): boolean {
  return user?.credential === "Admin" || user?.credential === "Superadmin";
}

export const ADMIN_MENUS = ["User Registration", "Device Registration"] as const;

export const APP_MENUS = [
  "Home",
  "Viewer",
  "Setting",
  "Scheduler",
  ...ADMIN_MENUS,
] as const;

export type AppMenu = (typeof APP_MENUS)[number];

export function getVisibleMenus(user: User | null | undefined): AppMenu[] {
  if (isAdmin(user)) {
    return [...APP_MENUS];
  }
  return APP_MENUS.filter((menu) => !ADMIN_MENUS.includes(menu as typeof ADMIN_MENUS[number]));
}
