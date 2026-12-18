"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { DashboardShell, type DashboardNavItem } from "@/components/layout";
import {
  TutorClassSwitcher,
  useTutorWorkspace,
} from "./tutor-workspace-context";

const navigation = [
  {
    label: "Overview",
    href: "/tutor/overview",
    icon: "dashboard",
    match: "exact",
  },
  {
    label: "Tests",
    href: "/tutor/tests",
    icon: "quiz",
  },
  {
    label: "Design",
    href: "/tutor/design",
    icon: "design",
  },
  {
    label: "Grades",
    href: "/tutor/grades",
    icon: "results",
  },
] satisfies DashboardNavItem[];

export function TutorWorkspaceShell({
  children,
}: {
  children: ReactNode;
}) {
  const { selectedClass } = useTutorWorkspace();
  const pathname = usePathname();
  const isQuestionBuilder =
    pathname === "/tutor/design/objective" ||
    pathname === "/tutor/design/theory";
  const isTestEditor = pathname.startsWith("/tutor/tests/");
  const breadcrumbs = isTestEditor
    ? [
        { label: "Tutor" },
        { label: "Tests", href: "/tutor/tests" },
        { label: "Edit Test" },
      ]
    : isQuestionBuilder
      ? [
          { label: "Tutor" },
          { label: "Tests Design", href: "/tutor/design" },
          {
            label:
              pathname === "/tutor/design/theory"
                ? "Create Theory Questions"
                : "Create Objective Questions",
          },
        ]
      : pathname === "/tutor/design"
        ? [{ label: "Tutor" }, { label: "Tests Design" }]
        : undefined;
  const searchPlaceholder = isQuestionBuilder
    ? "Search questions..."
    : pathname === "/tutor/grades"
      ? "Search students or subjects..."
      : "Search tests...";

  return (
    <DashboardShell
      navigation={navigation}
      breadcrumbs={breadcrumbs}
      navigationLabel="Tutor navigation"
      roleLabel="Tutor"
      homeHref="/tutor/overview"
      user={{
        name: "Mrs. Chidinma Okafor",
        identifier: "TUT-014",
      }}
      profile={{
        role: "Tutor",
        details: [
          {
            label: "Class",
            value: selectedClass === "year-2" ? "Year 2" : "Year 1",
          },
          { label: "Session", value: "2026/2027" },
          { label: "Subjects", value: "4 Assigned" },
        ],
        email: "okafor@cyphersment.edu",
        emailLabel: "School Email",
      }}
      sidebarContent={<TutorClassSwitcher />}
      notifications={{
        items: [
          {
            id: "objective-batch-saved",
            title: "Objective Batch Saved",
            message: "English Language • Term Exam batch saved.",
            time: "30m ago",
            unread: true,
          },
          {
            id: "theory-scripts-submitted",
            title: "Theory Scripts Submitted",
            message: "12 scripts are ready for grading.",
            time: "2h ago",
            unread: true,
          },
          {
            id: "physics-week-3-published",
            title: "Week 3 Results Published",
            message: "Year 2 Physics scores are now visible.",
            time: "Yesterday",
            unread: false,
          },
        ],
      }}
      search={{
        placeholder: searchPlaceholder,
        ariaLabel: searchPlaceholder.replace("...", ""),
      }}
    >
      {children}
    </DashboardShell>
  );
}
