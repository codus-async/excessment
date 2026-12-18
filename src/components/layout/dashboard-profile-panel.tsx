import { DashboardAvatar } from "./dashboard-icons";
import type {
  DashboardProfile,
  DashboardUser,
} from "./dashboard-shell.types";

type DashboardProfilePanelProps = {
  id: string;
  user: DashboardUser;
  profile?: DashboardProfile;
  roleLabel?: string;
};

export function DashboardProfilePanel({
  id,
  user,
  profile,
  roleLabel,
}: DashboardProfilePanelProps) {
  const details = profile?.details ?? [];
  const role = profile?.role ?? roleLabel;

  return (
    <div
      id={id}
      role="region"
      aria-label="User profile information"
      className="absolute top-full right-0 z-50 mt-sm w-[250px] max-w-[calc(100vw_-_2rem)] overflow-hidden rounded-md border border-slate-border/60 bg-surface shadow-elevation-3"
    >
      <div className="flex items-center gap-sm border-b border-slate-border/60 bg-slate-canvas/40 px-md py-md">
        <DashboardAvatar
          user={user}
          size="h-10 w-10"
          textSize="text-caption-strong"
        />
        <div className="flex min-w-0 flex-1 flex-col gap-xxs">
          <span className="font-sans text-caption-strong text-slate-900">
            {user.name}
          </span>
          <div className="flex items-center gap-xs">
            <span className="font-sans text-small text-slate-500 tabular-nums">
              {user.identifier}
            </span>
            {role ? (
              <span className="inline-flex shrink-0 items-center rounded-pill bg-navy-tint px-xs py-0.5 font-sans text-micro text-academic-navy">
                {role}
              </span>
            ) : null}
          </div>
        </div>
      </div>

      {details.length > 0 || profile?.email ? (
        <dl className="flex flex-col gap-sm px-md py-sm">
          {details.map((detail) => (
            <div
              key={detail.label}
              className="flex items-center justify-between gap-sm"
            >
              <dt className="font-sans text-small text-slate-500">
                {detail.label}
              </dt>
              <dd className="text-right font-sans text-caption text-slate-900">
                {detail.value}
              </dd>
            </div>
          ))}
          {profile?.email ? (
            <div className="flex flex-col gap-xxs border-t border-slate-border/60 pt-xs">
              <dt className="font-sans text-micro tracking-wider text-slate-500 uppercase">
                {profile.emailLabel ?? "School Email"}
              </dt>
              <dd className="truncate font-sans text-small text-slate-700">
                {profile.email}
              </dd>
            </div>
          ) : null}
        </dl>
      ) : null}
    </div>
  );
}
