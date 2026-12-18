import Link from "next/link";
import {
  useEffect,
  useId,
  useRef,
  useState,
  type RefObject,
  type ReactNode,
} from "react";
import { DEFAULT_NOTIFICATION_ITEMS } from "./dashboard-defaults";
import { DashboardAvatar, DashboardIcon } from "./dashboard-icons";
import { DashboardNotificationsPanel } from "./dashboard-notifications-panel";
import { DashboardProfilePanel } from "./dashboard-profile-panel";
import type {
  DashboardBreadcrumb,
  DashboardNotificationItem,
  DashboardNotifications,
  DashboardProfile,
  DashboardSearch,
  DashboardUser,
} from "./dashboard-shell.types";

type DashboardHeaderProps = {
  breadcrumbs: DashboardBreadcrumb[];
  roleLabel?: string;
  user: DashboardUser;
  profile?: DashboardProfile;
  search: DashboardSearch | null;
  notifications: DashboardNotifications | null;
  headerActions?: ReactNode;
  isMobileNavigationOpen: boolean;
  onOpenMobileNavigation: () => void;
  menuButtonRef: RefObject<HTMLButtonElement | null>;
};

export function DashboardHeader({
  breadcrumbs,
  roleLabel,
  user,
  profile,
  search,
  notifications,
  headerActions,
  isMobileNavigationOpen,
  onOpenMobileNavigation,
  menuButtonRef,
}: DashboardHeaderProps) {
  const [openMenu, setOpenMenu] = useState<
    "notifications" | "profile" | null
  >(null);
  const [readNotificationIds, setReadNotificationIds] = useState<Set<string>>(
    () => new Set(),
  );
  const menusRef = useRef<HTMLDivElement>(null);
  const notificationTriggerRef = useRef<HTMLButtonElement>(null);
  const profileTriggerRef = useRef<HTMLButtonElement>(null);
  const notificationsPanelId = useId();
  const profilePanelId = useId();
  const notificationItems = notifications?.items ?? DEFAULT_NOTIFICATION_ITEMS;
  const unreadCount = notificationItems.filter(
    (item) => item.unread !== false && !readNotificationIds.has(item.id),
  ).length;

  useEffect(() => {
    if (!openMenu) return;

    function handlePointerDown(event: PointerEvent) {
      if (menusRef.current?.contains(event.target as Node)) return;
      setOpenMenu(null);
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key !== "Escape") return;

      const trigger =
        openMenu === "notifications"
          ? notificationTriggerRef.current
          : profileTriggerRef.current;

      setOpenMenu(null);
      trigger?.focus();
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [openMenu]);

  function toggleMenu(menu: "notifications" | "profile") {
    setOpenMenu((current) => (current === menu ? null : menu));
  }

  function handleOpenMobileNavigation() {
    setOpenMenu(null);
    onOpenMobileNavigation();
  }

  function handleNotificationClick(item: DashboardNotificationItem) {
    setReadNotificationIds((current) => {
      if (current.has(item.id)) return current;

      const next = new Set(current);
      next.add(item.id);
      return next;
    });
    item.onClick?.();
    setOpenMenu(null);
  }

  function handleMarkAllRead() {
    setReadNotificationIds(new Set(notificationItems.map((item) => item.id)));
    notifications?.onMarkAllRead?.();
  }

  return (
    <header className="sticky top-0 z-30 flex h-16 w-full flex-nowrap items-center justify-between gap-sm border-b border-slate-border/60 bg-surface px-md lg:relative lg:z-40 lg:min-h-16 lg:h-auto lg:flex-wrap lg:gap-md lg:px-xl lg:py-sm">
      <button
        ref={menuButtonRef}
        type="button"
        aria-label="Open navigation menu"
        aria-controls="dashboard-mobile-navigation"
        aria-expanded={isMobileNavigationOpen}
        onClick={handleOpenMobileNavigation}
        className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-md text-slate-700 transition-colors duration-state-change ease-state-change hover:bg-slate-canvas hover:text-slate-900 lg:hidden"
      >
        <DashboardIcon name="menu" className="h-[22px] w-[22px]" />
      </button>

      <nav aria-label="Breadcrumb" className="hidden min-w-0 lg:block">
        <ol className="flex flex-wrap items-center gap-xs">
          {breadcrumbs.map((crumb, index) => {
            const current = index === breadcrumbs.length - 1;

            return (
              <li
                key={`${crumb.label}-${index}`}
                className="flex items-center gap-xs"
              >
                {index > 0 ? (
                  <span aria-hidden="true" className="text-slate-500">
                    /
                  </span>
                ) : null}
                {crumb.href && !current ? (
                  <Link
                    href={crumb.href}
                    className="font-sans text-small text-slate-500 transition-colors ease-state hover:text-slate-900"
                  >
                    {crumb.label}
                  </Link>
                ) : (
                  <span
                    aria-current={current ? "page" : undefined}
                    className={
                      current
                        ? "font-sans text-caption-strong text-slate-900"
                        : "font-sans text-small text-slate-500"
                    }
                  >
                    {crumb.label}
                  </span>
                )}
              </li>
            );
          })}
        </ol>
      </nav>

      <div className="flex items-center justify-end gap-md">
        {search ? (
          <form
            role="search"
            action={search.action}
            onSubmit={(event) => {
              if (!search.onSubmit) return;
              event.preventDefault();
              const data = new FormData(event.currentTarget);
              search.onSubmit(String(data.get("query") ?? ""));
            }}
            className="relative hidden w-[240px] items-center lg:flex"
          >
            <span className="pointer-events-none absolute left-xs text-slate-500">
              <DashboardIcon name="search" />
            </span>
            <input
              type="search"
              name="query"
              defaultValue={search.defaultValue}
              aria-label={search.ariaLabel ?? search.placeholder ?? "Search"}
              placeholder={search.placeholder ?? "Search…"}
              className="h-9 w-full border-0 bg-transparent pr-sm pl-8 font-sans text-caption text-slate-900 placeholder:text-slate-500 focus:ring-0 focus:outline-none"
            />
          </form>
        ) : null}

        <div ref={menusRef} className="relative flex items-center gap-md">
          {headerActions}

          {notifications ? (
            <button
              ref={notificationTriggerRef}
              type="button"
              aria-label={notifications.label ?? "Notifications"}
              aria-expanded={openMenu === "notifications"}
              aria-controls={notificationsPanelId}
              onClick={() => toggleMenu("notifications")}
              className={[
                "relative inline-flex h-9 w-9 items-center justify-center rounded-full transition-colors ease-state",
                openMenu === "notifications"
                  ? "bg-slate-canvas text-academic-navy"
                  : "text-slate-600 hover:bg-slate-canvas hover:text-slate-900",
              ].join(" ")}
            >
              <DashboardIcon name="notifications" className="h-5 w-5" />
              {unreadCount > 0 ? (
                <span
                  aria-hidden="true"
                  className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-academic-navy ring-2 ring-surface"
                />
              ) : null}
            </button>
          ) : null}

          <button
            ref={profileTriggerRef}
            type="button"
            aria-label={`Open ${user.name} profile menu`}
            aria-expanded={openMenu === "profile"}
            aria-controls={profilePanelId}
            onClick={() => toggleMenu("profile")}
            className="flex h-9 min-w-0 items-center gap-sm rounded-md px-1.5 text-left transition-colors ease-state hover:bg-slate-soft lg:bg-slate-canvas lg:px-sm lg:py-1.5"
          >
            <DashboardAvatar user={user} />
            <div className="hidden min-w-0 flex-col leading-tight lg:flex">
              <span className="truncate font-sans text-caption-strong text-slate-900">
                {user.name}
              </span>
              <span className="truncate font-sans text-small text-slate-500 tabular-nums">
                {user.identifier}
              </span>
            </div>
            <DashboardIcon
              name="chevronDown"
              className={[
                "hidden h-[18px] w-[18px] shrink-0 text-slate-500 transition-transform ease-state lg:block",
                openMenu === "profile" ? "rotate-180" : "",
              ].join(" ")}
            />
          </button>

          {notifications && openMenu === "notifications" ? (
            <DashboardNotificationsPanel
              id={notificationsPanelId}
              notifications={notifications}
              items={notificationItems}
              unreadCount={unreadCount}
              readNotificationIds={readNotificationIds}
              onMarkAllRead={handleMarkAllRead}
              onItemClick={handleNotificationClick}
            />
          ) : null}

          {openMenu === "profile" ? (
            <DashboardProfilePanel
              id={profilePanelId}
              user={user}
              profile={profile}
              roleLabel={roleLabel}
            />
          ) : null}
        </div>
      </div>
    </header>
  );
}
