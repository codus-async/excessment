"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type Dispatch,
  type PropsWithChildren,
  type SetStateAction,
} from "react";
import { useToast } from "@/components/toast";
import {
  referenceService,
  type ReferenceClass,
} from "@/lib/reference/reference-service";

export type TutorClass = "year-1" | "year-2";

type TutorWorkspaceContextValue = {
  classes: ReferenceClass[];
  classesLoading: boolean;
  selectedClassId: string | null;
  setSelectedClassId: Dispatch<SetStateAction<string | null>>;
  selectedClassName: string;
  selectedClass: TutorClass;
  isClassSelectionReady: boolean;
};

const TutorWorkspaceContext =
  createContext<TutorWorkspaceContextValue | null>(null);

export function TutorWorkspaceProvider({ children }: PropsWithChildren) {
  const { error: showError } = useToast();
  const [classes, setClasses] = useState<ReferenceClass[]>([]);
  const [classesLoading, setClassesLoading] = useState(true);
  const [selectedClassId, setSelectedClassId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function loadClasses() {
      try {
        const list = await referenceService.listClasses();
        if (!active) return;
        setClasses(list);
        setSelectedClassId((current) => {
          if (current && list.some((item) => item.id === current)) {
            return current;
          }
          return (
            list.find((item) => item.name === "Year 2")?.id ??
            list[0]?.id ??
            null
          );
        });
      } catch (error) {
        if (!active) return;
        showError(
          error instanceof Error ? error.message : "Unable to load classes.",
        );
      } finally {
        if (active) setClassesLoading(false);
      }
    }

    void loadClasses();
    return () => {
      active = false;
    };
  }, [showError]);

  const selectedClassName =
    classes.find((item) => item.id === selectedClassId)?.name ?? "Class";

  const selectedClass: TutorClass = selectedClassName
    .toLowerCase()
    .includes("2")
    ? "year-2"
    : "year-1";

  const isClassSelectionReady = !classesLoading && selectedClassId !== null;

  const value = useMemo(
    () => ({
      classes,
      classesLoading,
      selectedClassId,
      setSelectedClassId,
      selectedClassName,
      selectedClass,
      isClassSelectionReady,
    }),
    [
      classes,
      classesLoading,
      selectedClassId,
      selectedClassName,
      selectedClass,
      isClassSelectionReady,
    ],
  );

  return (
    <TutorWorkspaceContext.Provider value={value}>
      {children}
    </TutorWorkspaceContext.Provider>
  );
}

export function useTutorWorkspace() {
  const context = useContext(TutorWorkspaceContext);

  if (!context) {
    throw new Error(
      "useTutorWorkspace must be used within TutorWorkspaceProvider",
    );
  }

  return context;
}

export function TutorClassSwitcher() {
  const {
    classes,
    classesLoading,
    selectedClassId,
    setSelectedClassId,
  } = useTutorWorkspace();

  return (
    <div className="mb-md shrink-0 px-md">
      <div className="flex items-center gap-sm rounded-md border border-slate-border bg-slate-canvas px-sm py-xs shadow-sm">
        <svg
          aria-hidden="true"
          className="h-[18px] w-[18px] shrink-0 text-academic-navy"
          fill="none"
          viewBox="0 0 24 24"
        >
          <path
            d="m2 8 10-5 10 5-10 5L2 8Z"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="1.8"
          />
          <path
            d="M6 10v5c3.5 3 8.5 3 12 0v-5M22 8v6"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="1.8"
          />
        </svg>
        <label className="sr-only" htmlFor="tutor-class-switcher">
          Switch Class
        </label>
        <select
          id="tutor-class-switcher"
          aria-label="Switch Class"
          className="w-full cursor-pointer border-0 bg-transparent p-0 pr-6 font-sans text-caption-strong text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-academic-navy disabled:cursor-not-allowed"
          onChange={(event) => setSelectedClassId(event.target.value || null)}
          value={selectedClassId ?? ""}
          disabled={classesLoading || classes.length === 0}
        >
          {classesLoading ? <option value="">Loading classes…</option> : null}
          {!classesLoading && classes.length === 0 ? (
            <option value="">No classes available</option>
          ) : null}
          {classes.map((classRow) => (
            <option key={classRow.id} value={classRow.id}>
              {classRow.name}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
