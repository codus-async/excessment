import type { DashboardNavItem } from "./dashboard-shell.types";

export function isNavItemActive(item: DashboardNavItem, pathname: string) {
  if (item.active !== undefined) return item.active;
  if (item.href.startsWith("#")) return false;

  const hrefPath =
    item.href.split(/[?#]/)[0].replace(/\/+$/, "") || "/";

  if (hrefPath === "/") return pathname === "/";
  if (item.match === "exact") return pathname === hrefPath;

  return pathname === hrefPath || pathname.startsWith(`${hrefPath}/`);
}
