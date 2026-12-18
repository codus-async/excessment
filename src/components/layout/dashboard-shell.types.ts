import type { ReactNode } from "react";

export type DashboardIconName =
  | "assignment"
  | "results"
  | "dashboard"
  | "users"
  | "calendar"
  | "document"
  | "tune"
  | "audit"
  | "quiz"
  | "design"
  | "settings"
  | "logout"
  | "search"
  | "notifications"
  | "menu"
  | "close"
  | "chevronDown";

export type DashboardNavItem = {
  label: string;
  href: string;
  icon?: DashboardIconName;
  /** Override automatic pathname matching. */
  active?: boolean;
  /** Prefix matching is the default. */
  match?: "exact" | "prefix";
};

export type DashboardBreadcrumb = {
  label: string;
  href?: string;
};

export type DashboardUser = {
  name: string;
  identifier: string;
  avatarUrl?: string;
};

export type DashboardSearch = {
  placeholder?: string;
  ariaLabel?: string;
  defaultValue?: string;
  action?: string;
  onSubmit?: (query: string) => void;
};

export type DashboardLogout = {
  label?: string;
  href?: string;
  onLogout?: () => void;
};

export type DashboardNotificationItem = {
  id: string;
  title: string;
  message?: string;
  time: string;
  /** Defaults to true. */
  unread?: boolean;
  href?: string;
  onClick?: () => void;
};

export type DashboardNotifications = {
  label?: string;
  items?: DashboardNotificationItem[];
  markAllReadLabel?: string;
  onMarkAllRead?: () => void;
};

export type DashboardProfileDetail = {
  label: string;
  value: string;
};

export type DashboardProfile = {
  /** Falls back to the shell's role label. */
  role?: string;
  details?: DashboardProfileDetail[];
  email?: string;
  emailLabel?: string;
};

export type DashboardShellProps = {
  children: ReactNode;
  navigation: DashboardNavItem[];
  /** Defaults to a trail based on the role and active navigation item. */
  breadcrumbs?: DashboardBreadcrumb[];
  roleLabel?: string;
  user: DashboardUser;
  profile?: DashboardProfile;
  navigationLabel?: string;
  homeHref?: string;
  /** Pass null to hide the header search field. */
  search?: DashboardSearch | null;
  /** Pass null to hide the notification button. */
  notifications?: DashboardNotifications | null;
  /** Pass null to hide the sidebar logout control. */
  logout?: DashboardLogout | null;
  /** Controls rendered beside the notification button. */
  headerActions?: ReactNode;
  /** Content rendered between the logo and sidebar navigation. */
  sidebarContent?: ReactNode;
  /** Additional classes for the main content canvas. */
  mainClassName?: string;
};
