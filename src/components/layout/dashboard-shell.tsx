"use client";

import { useCallback, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { DashboardHeader } from "./dashboard-header";
import {
  DEFAULT_LOGOUT,
  DEFAULT_NOTIFICATIONS,
  DEFAULT_SEARCH,
} from "./dashboard-defaults";
import { DashboardSidebar } from "./dashboard-sidebar";
import { isNavItemActive } from "./dashboard-navigation";
import type { DashboardShellProps } from "./dashboard-shell.types";

export type {
  DashboardBreadcrumb,
  DashboardIconName,
  DashboardLogout,
  DashboardNavItem,
  DashboardNotificationItem,
  DashboardNotifications,
  DashboardProfile,
  DashboardProfileDetail,
  DashboardSearch,
  DashboardShellProps,
  DashboardUser,
} from "./dashboard-shell.types";

export function DashboardShell({
  children,
  navigation,
  breadcrumbs,
  roleLabel,
  user,
  profile,
  navigationLabel = "Primary navigation",
  homeHref = "/",
  search = DEFAULT_SEARCH,
  notifications = DEFAULT_NOTIFICATIONS,
  logout = DEFAULT_LOGOUT,
  headerActions,
  sidebarContent,
  mainClassName,
}: DashboardShellProps) {
  const pathname = usePathname();
  const [isMobileNavigationOpen, setIsMobileNavigationOpen] = useState(false);
  const mobileNavigationButtonRef = useRef<HTMLButtonElement>(null);

  const activeNavItem = navigation.find((item) =>
    isNavItemActive(item, pathname),
  );
  const resolvedBreadcrumbs =
    breadcrumbs ??
    [
      ...(roleLabel ? [{ label: roleLabel }] : []),
      ...(activeNavItem ? [{ label: activeNavItem.label }] : []),
    ];

  const closeMobileNavigation = useCallback((returnFocus = false) => {
    setIsMobileNavigationOpen(false);
    if (returnFocus) mobileNavigationButtonRef.current?.focus();
  }, []);

  return (
    <div className="flex min-h-dvh w-full flex-col bg-slate-canvas text-ink lg:fixed lg:inset-0 lg:flex-row lg:overflow-hidden">
      <a
        href="#main-content"
        className="absolute top-md left-[-9999px] z-50 rounded bg-surface px-md py-sm font-sans text-caption-strong text-slate-900 shadow-elevation-1 focus:left-md"
      >
        Skip to content
      </a>

      <DashboardSidebar
        navigation={navigation}
        navigationLabel={navigationLabel}
        pathname={pathname}
        homeHref={homeHref}
        sidebarContent={sidebarContent}
        user={user}
        logout={logout}
        isOpen={isMobileNavigationOpen}
        onClose={closeMobileNavigation}
      />

      <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-visible lg:overflow-hidden">
        <DashboardHeader
          breadcrumbs={resolvedBreadcrumbs}
          roleLabel={roleLabel}
          user={user}
          profile={profile}
          search={search}
          notifications={notifications}
          headerActions={headerActions}
          isMobileNavigationOpen={isMobileNavigationOpen}
          onOpenMobileNavigation={() => setIsMobileNavigationOpen(true)}
          menuButtonRef={mobileNavigationButtonRef}
        />

        <main
          id="main-content"
          className={[
            "flex min-h-0 w-full flex-1 flex-col overflow-visible p-md lg:overflow-y-auto lg:p-xl",
            mainClassName,
          ]
            .filter(Boolean)
            .join(" ")}
        >
          <div className="mx-auto flex w-full max-w-[1040px] flex-1 flex-col gap-xl">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
