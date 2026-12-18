import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Logo } from "@/components/logo";
import { DashboardAvatar, DashboardIcon } from "./dashboard-icons";
import { isNavItemActive } from "./dashboard-navigation";
import type {
  DashboardLogout,
  DashboardNavItem,
  DashboardUser,
} from "./dashboard-shell.types";

type DashboardSidebarProps = {
  navigation: DashboardNavItem[];
  navigationLabel: string;
  pathname: string;
  homeHref: string;
  sidebarContent?: ReactNode;
  user: DashboardUser;
  logout: DashboardLogout | null;
  isOpen: boolean;
  onClose: (returnFocus?: boolean) => void;
};

export function DashboardSidebar({
  navigation,
  navigationLabel,
  pathname,
  homeHref,
  sidebarContent,
  user,
  logout,
  isOpen,
  onClose,
}: DashboardSidebarProps) {
  const [isMobileViewport, setIsMobileViewport] = useState(false);
  const mobileNavigationRef = useRef<HTMLElement>(null);
  const mobileNavigationCloseRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const mobileQuery = window.matchMedia("(max-width: 1023px)");

    function syncViewport() {
      setIsMobileViewport(mobileQuery.matches);
      if (!mobileQuery.matches) onClose();
    }

    syncViewport();
    mobileQuery.addEventListener("change", syncViewport);

    return () => mobileQuery.removeEventListener("change", syncViewport);
  }, [onClose]);

  useEffect(() => {
    if (!isOpen) return;

    const previousBodyOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    mobileNavigationCloseRef.current?.focus();

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose(true);
        return;
      }

      if (event.key !== "Tab") return;

      const drawer = mobileNavigationRef.current;
      if (!drawer) return;

      const focusableElements = Array.from(
        drawer.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ),
      );
      const firstElement = focusableElements[0];
      const lastElement = focusableElements[focusableElements.length - 1];

      if (!firstElement || !lastElement) return;

      if (event.shiftKey && document.activeElement === firstElement) {
        event.preventDefault();
        lastElement.focus();
      } else if (!event.shiftKey && document.activeElement === lastElement) {
        event.preventDefault();
        firstElement.focus();
      }
    }

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousBodyOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  return (
    <>
      <button
        type="button"
        aria-label="Dismiss navigation overlay"
        aria-hidden={!isOpen}
        tabIndex={-1}
        disabled={!isOpen}
        inert={!isOpen}
        onClick={() => onClose(true)}
        className={[
          "fixed inset-0 z-40 bg-slate-900/50 transition-opacity duration-200 ease-surface-enter lg:hidden",
          isOpen ? "opacity-100" : "pointer-events-none opacity-0",
        ].join(" ")}
      />

      <aside
        id="dashboard-mobile-navigation"
        ref={mobileNavigationRef}
        role={isOpen ? "dialog" : undefined}
        aria-modal={isOpen ? true : undefined}
        aria-label={isOpen ? "Navigation Menu" : undefined}
        aria-hidden={isMobileViewport && !isOpen ? true : undefined}
        inert={isMobileViewport && !isOpen}
        className={[
          "fixed inset-y-0 left-0 z-50 flex h-dvh w-[264px] max-w-[82vw] shrink-0 flex-col overflow-y-auto border-r border-slate-border bg-surface py-lg shadow-elevation-3 transition-transform duration-200 ease-surface-enter",
          isOpen ? "translate-x-0" : "-translate-x-full",
          "lg:static lg:z-auto lg:h-auto lg:min-h-screen lg:w-[220px] lg:max-w-none lg:translate-x-0 lg:overflow-visible lg:border-b-0 lg:border-r lg:py-lg lg:shadow-none lg:transition-none",
        ].join(" ")}
      >
        <div className="flex shrink-0 items-center justify-between border-b border-slate-border/60 px-lg pb-lg lg:border-0 lg:pb-xl">
          <Link
            href={homeHref}
            aria-label="Cyphersment home"
            onClick={() => onClose()}
          >
            <Logo />
          </Link>
          <button
            ref={mobileNavigationCloseRef}
            type="button"
            aria-label="Close navigation menu"
            onClick={() => onClose(true)}
            className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-600 text-surface transition-colors duration-state-change ease-state-change hover:bg-slate-900 lg:hidden"
          >
            <DashboardIcon name="close" className="h-4 w-4" />
          </button>
        </div>

        {sidebarContent}

        <nav
          aria-label={navigationLabel}
          className="flex min-h-0 flex-1 flex-col gap-xxs overflow-y-auto py-md lg:overflow-visible lg:py-0"
        >
          {navigation.map((item) => {
            const active = isNavItemActive(item, pathname);

            return (
              <Link
                key={`${item.href}-${item.label}`}
                href={item.href}
                aria-current={active ? "page" : undefined}
                onClick={() => onClose()}
                className={[
                  "flex items-center gap-sm px-lg py-sm font-sans transition-colors ease-state",
                  active
                    ? "bg-academic-navy text-caption-strong text-on-academic-navy"
                    : "text-caption text-slate-600 hover:bg-slate-canvas hover:text-slate-900",
                ].join(" ")}
              >
                {item.icon ? <DashboardIcon name={item.icon} /> : null}
                <span className="min-w-0">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {logout ? (
          <div className="mt-auto shrink-0 border-t border-slate-border/60 px-lg pt-md lg:border-0">
            <div className="mb-md flex items-center gap-sm lg:hidden">
              <DashboardAvatar user={user} />
              <div className="flex min-w-0 flex-col leading-tight">
                <span className="truncate font-sans text-caption-strong text-slate-900">
                  {user.name}
                </span>
                <span className="truncate font-sans text-small text-slate-500 tabular-nums">
                  {user.identifier}
                </span>
              </div>
            </div>
            {logout.onLogout ? (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  logout.onLogout?.();
                }}
                className="flex w-full items-center gap-sm rounded py-sm font-sans text-caption text-slate-600 transition-colors ease-state hover:text-status-error"
              >
                <DashboardIcon name="logout" />
                <span>{logout.label ?? "Logout"}</span>
              </button>
            ) : (
              <Link
                href={logout.href ?? "/auth/login"}
                onClick={() => onClose()}
                className="flex w-full items-center gap-sm rounded py-sm font-sans text-caption text-slate-600 transition-colors ease-state hover:text-status-error"
              >
                <DashboardIcon name="logout" />
                <span>{logout.label ?? "Logout"}</span>
              </Link>
            )}
          </div>
        ) : null}
      </aside>
    </>
  );
}
