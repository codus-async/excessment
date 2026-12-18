import Link from "next/link";
import type {
  DashboardNotificationItem,
  DashboardNotifications,
} from "./dashboard-shell.types";

type DashboardNotificationsPanelProps = {
  id: string;
  notifications: DashboardNotifications;
  items: DashboardNotificationItem[];
  unreadCount: number;
  readNotificationIds: ReadonlySet<string>;
  onMarkAllRead: () => void;
  onItemClick: (item: DashboardNotificationItem) => void;
};

export function DashboardNotificationsPanel({
  id,
  notifications,
  items,
  unreadCount,
  readNotificationIds,
  onMarkAllRead,
  onItemClick,
}: DashboardNotificationsPanelProps) {
  return (
    <div
      id={id}
      role="region"
      aria-label="Notifications panel"
      className="absolute top-full right-0 z-50 mt-sm w-[320px] max-w-[calc(100vw_-_2rem)] overflow-hidden rounded-md border border-slate-border/60 bg-surface shadow-elevation-3"
    >
      <div className="flex items-center justify-between gap-sm border-b border-slate-border/60 bg-slate-canvas/40 px-md py-sm">
        <div className="flex items-center gap-xs">
          <span className="font-sans text-caption-strong text-slate-900">
            {notifications.label ?? "Notifications"}
          </span>
          <span
            aria-live="polite"
            className="inline-flex items-center rounded-pill bg-navy-tint px-xs py-0.5 font-sans text-micro text-academic-navy tabular-nums"
          >
            {unreadCount} unread
          </span>
        </div>
        <button
          type="button"
          onClick={onMarkAllRead}
          disabled={unreadCount === 0}
          className="rounded font-sans text-small text-academic-navy hover:underline focus-visible:ring-2 focus-visible:ring-primary disabled:cursor-not-allowed disabled:opacity-60"
        >
          {notifications.markAllReadLabel ?? "Mark all read"}
        </button>
      </div>

      <ul className="max-h-[360px] divide-y divide-slate-border/60 overflow-y-auto py-xxs">
        {items.length === 0 ? (
          <li className="px-md py-lg text-center font-sans text-small text-slate-500">
            No notifications yet.
          </li>
        ) : (
          items.map((item) => {
            const unread =
              item.unread !== false && !readNotificationIds.has(item.id);

            const content = (
              <div className="flex items-start gap-sm">
                <span
                  aria-hidden="true"
                  className={[
                    "mt-1.5 h-2 w-2 shrink-0 rounded-full",
                    unread ? "bg-academic-navy" : "bg-slate-border",
                  ].join(" ")}
                />
                <div className="flex min-w-0 flex-1 flex-col gap-xxs">
                  <div className="flex items-center justify-between gap-xs">
                    <span
                      className={[
                        "truncate font-sans",
                        unread
                          ? "text-caption-strong text-slate-900"
                          : "text-caption text-slate-700",
                      ].join(" ")}
                    >
                      {item.title}
                    </span>
                    <span className="whitespace-nowrap font-sans text-micro text-slate-500 tabular-nums">
                      {item.time}
                    </span>
                  </div>
                  {item.message ? (
                    <p
                      className={[
                        "font-sans text-small",
                        unread ? "text-slate-600" : "text-slate-500",
                      ].join(" ")}
                    >
                      {item.message}
                    </p>
                  ) : null}
                </div>
              </div>
            );

            return (
              <li key={item.id}>
                {item.href ? (
                  <Link
                    href={item.href}
                    onClick={() => onItemClick(item)}
                    className="block px-md py-sm transition-colors ease-state hover:bg-slate-canvas/50"
                  >
                    {content}
                  </Link>
                ) : (
                  <button
                    type="button"
                    onClick={() => onItemClick(item)}
                    className="block w-full px-md py-sm text-left transition-colors ease-state hover:bg-slate-canvas/50"
                  >
                    {content}
                  </button>
                )}
              </li>
            );
          })
        )}
      </ul>
    </div>
  );
}
