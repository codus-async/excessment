"use client";

import {
  createContext,
  useContext,
  useMemo,
  useState,
  type Dispatch,
  type PropsWithChildren,
  type SetStateAction,
} from "react";

export type TutorClass = "year-1" | "year-2";

type TutorWorkspaceContextValue = {
  selectedClass: TutorClass;
  setSelectedClass: Dispatch<SetStateAction<TutorClass>>;
};

const TutorWorkspaceContext =
  createContext<TutorWorkspaceContextValue | null>(null);

export function TutorWorkspaceProvider({ children }: PropsWithChildren) {
  const [selectedClass, setSelectedClass] = useState<TutorClass>("year-2");
  const value = useMemo(
    () => ({ selectedClass, setSelectedClass }),
    [selectedClass],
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
  const { selectedClass, setSelectedClass } = useTutorWorkspace();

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
          className="w-full cursor-pointer border-0 bg-transparent p-0 pr-6 font-sans text-caption-strong text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-academic-navy"
          onChange={(event) => {
            const value = event.target.value;
            if (value === "year-1" || value === "year-2") {
              setSelectedClass(value);
            }
          }}
          value={selectedClass}
        >
          <option value="year-2">Year 2</option>
          <option value="year-1">Year 1</option>
        </select>
      </div>
    </div>
  );
}
