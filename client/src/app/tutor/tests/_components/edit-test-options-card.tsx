"use client";

import { useState, type ChangeEventHandler } from "react";
import type { TestSettings } from "@/lib/tests/test-types";

type RadioLineProps = {
  name: string;
  value: string;
  label: string;
  defaultChecked?: boolean;
  checked?: boolean;
  onChange?: ChangeEventHandler<HTMLInputElement>;
};

function RadioLine({
  name,
  value,
  label,
  defaultChecked,
  checked,
  onChange,
}: RadioLineProps) {
  return (
    <label className="flex items-center gap-sm rounded-md border border-slate-border/80 bg-slate-canvas/50 p-sm transition-colors hover:bg-slate-canvas">
      <input
        type="radio"
        name={name}
        value={value}
        defaultChecked={defaultChecked}
        checked={checked}
        onChange={onChange}
        className="h-4 w-4 cursor-pointer border-slate-border text-academic-navy focus:ring-academic-navy"
      />
      <span className="font-caption text-caption text-slate-900">{label}</span>
    </label>
  );
}

function ToggleChoice({
  name,
  options,
  defaultValue,
}: {
  name: string;
  options: { value: string; label: string }[];
  defaultValue: string;
}) {
  return (
    <div
      role="radiogroup"
      aria-label={name}
      className="inline-flex rounded-md border border-slate-border bg-slate-canvas p-xxs"
    >
      {options.map((option) => (
        <label
          key={option.value}
          className="relative flex-1 cursor-pointer text-center"
        >
          <input
            type="radio"
            name={name}
            value={option.value}
            defaultChecked={option.value === defaultValue}
            className="peer absolute inset-0 z-10 h-full w-full cursor-pointer opacity-0"
          />
          <span className="block rounded px-sm py-xs font-caption text-caption-strong text-slate-600 transition-all peer-checked:bg-surface peer-checked:text-academic-navy peer-checked:shadow-sm peer-focus-visible:ring-2 peer-focus-visible:ring-inset peer-focus-visible:ring-academic-navy">
            {option.label}
          </span>
        </label>
      ))}
    </div>
  );
}

export function EditTestOptionsCard({ settings }: { settings: TestSettings }) {
  const [gradeSaving, setGradeSaving] = useState(settings.gradeSaving);
  const [navigation, setNavigation] = useState(settings.navigation);
  const [canChangeAnswers, setCanChangeAnswers] = useState(
    settings.canChangeAnswers,
  );

  function changeNavigation(value: "backward" | "forward_only") {
    setNavigation(value);
    if (value === "forward_only") setCanChangeAnswers(false);
  }

  return (
    <section
      aria-labelledby="section-options-title"
      className="flex flex-col gap-lg rounded-md border border-slate-border/60 bg-surface p-lg shadow-sm"
    >
      <div className="flex flex-wrap items-center justify-between gap-sm border-b border-slate-border/60 pb-sm">
        <div>
          <h2
            id="section-options-title"
            className="font-title text-title text-slate-900"
          >
            Class Testing Options
          </h2>
          <p className="font-small text-small text-slate-500">
            Control student runner behavior, grading rules, navigation, and
            feedback.
          </p>
        </div>
        <label className="inline-flex cursor-pointer select-none items-center gap-xs rounded-md border border-slate-border bg-slate-canvas px-sm py-xs transition-colors hover:bg-navy-tint/50">
          <input
            type="checkbox"
            name="useAsDefault"
            defaultChecked={settings.useAsDefault}
            className="h-4 w-4 cursor-pointer rounded border-slate-border text-academic-navy focus:ring-academic-navy"
          />
          <span className="font-caption text-caption-strong text-slate-900">
            Use as default
          </span>
        </label>
      </div>

      <div className="grid grid-cols-1 gap-xl lg:grid-cols-2">
        <div className="flex flex-col gap-lg">
          <div className="grid grid-cols-1 gap-md sm:grid-cols-2">
            <div className="flex flex-col gap-xs">
              <span className="font-caption text-caption-strong text-slate-900">
                Animate
              </span>
              <ToggleChoice
                name="animate"
                defaultValue={settings.animate ? "yes" : "no"}
                options={[
                  { value: "yes", label: "Yes" },
                  { value: "no", label: "No" },
                ]}
              />
            </div>
            <div className="flex flex-col gap-xs">
              <span className="font-caption text-caption-strong text-slate-900">
                Autosave
              </span>
              <ToggleChoice
                name="autosave"
                defaultValue={settings.autosave ? "on" : "off"}
                options={[
                  { value: "on", label: "Autosave on +" },
                  { value: "off", label: "Autosave off −" },
                ]}
              />
            </div>
          </div>

          <div className="flex flex-col gap-xs border-t border-slate-border/60 pt-sm">
            <span className="font-caption text-caption-strong text-slate-900">
              Clock Behavior
            </span>
            <div className="flex flex-col gap-xs">
              <RadioLine
                name="clockBehavior"
                value="pause"
                label="Clock pauses on exit"
                defaultChecked={settings.clockBehavior === "pause"}
              />
              <RadioLine
                name="clockBehavior"
                value="never"
                label="Clock never pauses"
                defaultChecked={settings.clockBehavior === "never"}
              />
            </div>
          </div>

          <div className="flex flex-col gap-xs border-t border-slate-border/60 pt-sm">
            <div className="flex items-center justify-between gap-md">
              <span className="font-caption text-caption-strong text-slate-900">
                Grade Saving &amp; Retries
              </span>
              <div className="flex items-center gap-xs">
                <label
                  htmlFor="allow-retries"
                  className="font-small text-small text-slate-600"
                >
                  Allow retries
                </label>
                <select
                  id="allow-retries"
                  name="allowRetries"
                  defaultValue={String(settings.allowRetries)}
                  className="h-8 cursor-pointer rounded-md border border-slate-border bg-surface pl-sm pr-7 font-caption text-caption-strong tabular-nums text-slate-900 focus:border-academic-navy focus:ring-1 focus:ring-academic-navy"
                >
                  {[0, 1, 2, 3, 4, 5, 10, 25, 100].map((retries) => (
                    <option key={retries} value={retries}>
                      {retries}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="mt-xxs flex flex-col gap-xs">
              <RadioLine
                name="gradeSaving"
                value="always"
                label="Always save grades"
                checked={gradeSaving === "always"}
                onChange={() => setGradeSaving("always")}
              />
              <label className="flex flex-wrap items-center gap-sm rounded-md border border-slate-border/80 bg-slate-canvas/50 p-sm transition-colors hover:bg-slate-canvas">
                <input
                  type="radio"
                  name="gradeSaving"
                  value="threshold"
                  checked={gradeSaving === "threshold"}
                  onChange={() => setGradeSaving("threshold")}
                  className="h-4 w-4 cursor-pointer border-slate-border text-academic-navy focus:ring-academic-navy"
                />
                <span className="font-caption text-caption text-slate-900">
                  Save grades when score ≥
                </span>
                <span className="inline-flex items-center gap-xxs">
                  <input
                    id="grade-threshold-input"
                    name="gradeThreshold"
                    type="number"
                    min={0}
                    max={100}
                    defaultValue={settings.gradeThreshold}
                    disabled={gradeSaving !== "threshold"}
                    className="h-8 w-16 rounded border border-slate-border bg-surface px-xs text-center font-caption text-caption tabular-nums text-slate-900 focus:border-academic-navy focus:ring-1 focus:ring-academic-navy disabled:bg-slate-soft disabled:opacity-50"
                  />
                  <span className="font-caption text-caption text-slate-600">
                    %
                  </span>
                </span>
              </label>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-lg">
          <div className="flex flex-col gap-xs">
            <span className="font-caption text-caption-strong text-slate-900">
              Results When Finished
            </span>
            <div className="flex flex-col gap-xs">
              <RadioLine
                name="resultsVisibility"
                value="detailed"
                label="Show detailed results when finished"
                defaultChecked={settings.resultsVisibility === "detailed"}
              />
              <RadioLine
                name="resultsVisibility"
                value="grade_only"
                label="Show grade alone when finished"
                defaultChecked={settings.resultsVisibility === "grade_only"}
              />
              <RadioLine
                name="resultsVisibility"
                value="none"
                label="Do not show results when finished"
                defaultChecked={settings.resultsVisibility === "none"}
              />
            </div>
          </div>

          <div className="flex flex-col gap-xs border-t border-slate-border/60 pt-sm">
            <span className="font-caption text-caption-strong text-slate-900">
              Navigation
            </span>
            <div className="flex flex-col gap-xs">
              <RadioLine
                name="navigation"
                value="forward_only"
                label="Students may only navigate forward"
                checked={navigation === "forward_only"}
                onChange={() => changeNavigation("forward_only")}
              />
              <div className="flex flex-col gap-xs rounded-md border border-slate-border/80 bg-slate-canvas/50 p-sm">
                <RadioLine
                  name="navigation"
                  value="backward"
                  label="Students may navigate backward"
                  checked={navigation === "backward"}
                  onChange={() => changeNavigation("backward")}
                />
                <label className="flex cursor-pointer items-center gap-xs pl-6 pt-xxs">
                  <input
                    type="checkbox"
                    name="canChangeAnswers"
                    checked={canChangeAnswers}
                    disabled={navigation === "forward_only"}
                    onChange={(event) =>
                      setCanChangeAnswers(event.target.checked)
                    }
                    className="h-4 w-4 cursor-pointer rounded border-slate-border text-academic-navy focus:ring-academic-navy disabled:cursor-not-allowed"
                  />
                  <span className="font-small text-small text-slate-600">
                    can change answers
                  </span>
                </label>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-xs border-t border-slate-border/60 pt-sm">
            <span className="font-caption text-caption-strong text-slate-900">
              Progress While Testing
            </span>
            <div className="flex flex-col gap-xs">
              <RadioLine
                name="progressDisplay"
                value="complete"
                label="Show number complete while testing"
                defaultChecked={settings.progressDisplay === "complete"}
              />
              <RadioLine
                name="progressDisplay"
                value="right_wrong"
                label="Show number right / wrong while testing"
                defaultChecked={settings.progressDisplay === "right_wrong"}
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
