import type {
  DashboardLogout,
  DashboardNotificationItem,
  DashboardNotifications,
  DashboardSearch,
} from "./dashboard-shell.types";

export const DEFAULT_SEARCH: DashboardSearch = {
  placeholder: "Search…",
  ariaLabel: "Search",
};

export const DEFAULT_NOTIFICATION_ITEMS: DashboardNotificationItem[] = [
  {
    id: "term-results-published",
    title: "Term 1 Results Published",
    message: "Your official Term 1 report is now available.",
    time: "2h ago",
    unread: true,
  },
  {
    id: "physics-week-3",
    title: "Physics (PHY) Week 3 Objective",
    message: "Assessment window opens today at 09:50.",
    time: "4h ago",
    unread: true,
  },
  {
    id: "maths-week-3",
    title: "Mathematics (MATHS) Week 3",
    message: "Submission receipt REC-8812 recorded.",
    time: "Yesterday",
    unread: false,
  },
];

export const DEFAULT_NOTIFICATIONS: DashboardNotifications = {
  label: "Notifications",
  items: DEFAULT_NOTIFICATION_ITEMS,
  markAllReadLabel: "Mark all read",
};

export const DEFAULT_LOGOUT: DashboardLogout = {
  label: "Logout",
  href: "/auth/login",
};
