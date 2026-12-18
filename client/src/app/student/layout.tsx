import type { ReactNode } from "react";
import { AuthGuard } from "@/components/auth/auth-guard";
import { DashboardShell, type DashboardNavItem } from "@/components/layout";

const navigation = [
  {
    label: "Assessment Lobby",
    href: "/student/assessment-lobby",
    icon: "assignment",
  },
  {
    label: "Results",
    href: "/student/results",
    icon: "results",
  },
] satisfies DashboardNavItem[];

export default function StudentLayout({ children }: { children: ReactNode }) {
  return (
    <AuthGuard role="student">
      <DashboardShell
        navigation={navigation}
        navigationLabel="Student navigation"
        roleLabel="Student"
        homeHref="/student/assessment-lobby"
        user={{
          name: "Tunde Adeyemi",
          identifier: "STU-2026-042",
        }}
        profile={{
          role: "Student",
          details: [
            { label: "Class", value: "Year 2" },
            { label: "Session", value: "2026/2027" },
            { label: "Subjects", value: "9 Enrolled" },
          ],
          email: "adeyemi@cyphersment.edu",
          emailLabel: "School Email",
        }}
        notifications={{
          items: [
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
          ],
        }}
        search={{
          placeholder: "Search assessments...",
          ariaLabel: "Search assessments",
        }}
      >
        {children}
      </DashboardShell>
    </AuthGuard>
  );
}
