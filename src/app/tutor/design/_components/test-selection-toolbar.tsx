type Props = {
  selectedTests: { label: string }[];
  onClear: () => void;
  onEdit?: () => void;
};

const actions = [
  {
    label: "Assign",
    icon: "M5 12.5 9.5 17 19 7.5M4 4h16v16H4z",
    className:
      "bg-academic-navy text-on-academic-navy hover:bg-academic-navy/90",
  },
  {
    label: "Edit",
    icon: "m14 5 5 5M4 20l4-.8L20 7.2 16.8 4 4.8 16 4 20Z",
    className:
      "border border-slate-border bg-slate-canvas text-slate-900 hover:bg-slate-border/40",
  },
  {
    label: "Duplicate",
    icon: "M8 8V4h12v12h-4M4 8h12v12H4z",
    className:
      "border border-slate-border bg-slate-canvas text-slate-900 hover:bg-slate-border/40",
  },
  {
    label: "Delete",
    icon: "M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3",
    className:
      "border border-slate-border bg-slate-canvas text-status-error hover:bg-status-error-bg",
  },
];

export function TestSelectionToolbar({
  selectedTests,
  onClear,
  onEdit,
}: Props) {
  if (selectedTests.length === 0) return null;

  const selectionStatus =
    selectedTests.length === 1
      ? `1 selected: ${selectedTests[0].label}`
      : `${selectedTests.length} tests selected`;

  return (
    <div
      id="selection-toolbar"
      className="flex flex-wrap items-center justify-between gap-md border-b border-slate-border/60 bg-surface px-lg py-md"
    >
      <div className="flex items-center gap-sm">
        <span className="font-caption text-caption-strong tabular-nums text-slate-900">
          {selectionStatus}
        </span>
        <button
          type="button"
          onClick={onClear}
          className="font-small text-small text-slate-500 underline-offset-2 hover:text-slate-900 hover:underline"
        >
          Clear
        </button>
      </div>

      <div
        role="toolbar"
        aria-label="Selected Test Actions"
        className="flex flex-wrap items-center gap-xs"
      >
        {actions.map((action) => (
          <button
            key={action.label}
            type="button"
            onClick={action.label === "Edit" ? onEdit : undefined}
            disabled={
              action.label === "Edit" &&
              onEdit !== undefined &&
              selectedTests.length !== 1
            }
            className={`inline-flex h-9 items-center gap-xs rounded-md px-md font-chip text-chip transition-colors duration-state-change ease-state-change disabled:pointer-events-none disabled:opacity-50 ${action.className}`}
          >
            <svg
              aria-hidden="true"
              className="h-4 w-4"
              fill="none"
              viewBox="0 0 24 24"
            >
              <path
                d={action.icon}
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="1.8"
              />
            </svg>
            {action.label}
          </button>
        ))}
      </div>
    </div>
  );
}
