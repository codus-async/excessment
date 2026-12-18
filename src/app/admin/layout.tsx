import type { ReactNode } from "react";
import { AuthGuard } from "@/components/auth/auth-guard";
import { DashboardShell, type DashboardNavItem } from "@/components/layout";

const navigation = [
  {
    label: "Overview",
    href: "/admin/overview",
    icon: "dashboard",
    match: "exact",
  },
  {
    label: "Configurations",
    href: "/admin/configurations",
    icon: "tune",
  },
  {
    label: "Results",
    href: "/admin/results",
    icon: "results",
  },
  {
    label: "Users",
    href: "/admin/users",
    icon: "users",
  },
  {
    label: "Audits",
    href: "/admin/audits",
    icon: "audit",
  },
] satisfies DashboardNavItem[];

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <AuthGuard role="administrator">
      <DashboardShell
        navigation={navigation}
        navigationLabel="Administrator navigation"
        roleLabel="Administrator"
        homeHref="/admin/overview"
        user={{
          name: "Mr. Ibrahim Danjuma",
          identifier: "Vice Principal",
        }}
        profile={{
          role: "Administrator",
          details: [
            { label: "Office", value: "Academics" },
            { label: "Session", value: "2026/2027" },
            { label: "Scope", value: "Whole school" },
          ],
          email: "danjuma@cyphersment.edu",
          emailLabel: "School Email",
        }}
        notifications={{
          items: [
            {
              id: "moderation-queue",
              title: "Moderation Queue Updated",
              message: "12 Physics scripts are ready for final review.",
              time: "1h ago",
              unread: true,
            },
            {
              id: "class-configuration",
              title: "Class Configuration Saved",
              message: "Year 2 subject assignments were updated.",
              time: "3h ago",
              unread: true,
            },
            {
              id: "audit-export",
              title: "Audit Log Export Ready",
              message: "Your export of 128 entries is available.",
              time: "Yesterday",
              unread: false,
            },
          ],
        }}
        search={{
          placeholder: "Search subjects or tutors...",
          ariaLabel: "Search subjects or tutors",
        }}
      >
        {children}
      </DashboardShell>
    </AuthGuard>
  );
}
