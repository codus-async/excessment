import { SpinnerIcon } from "@/components/spinner-icon";

type ActionKey =
  | "assign"
  | "edit"
  | "duplicate"
  | "print"
  | "import"
  | "submit"
  | "delete";

type Props = {
  selectedTests: { label: string }[];
  onClear: () => void;
  onAssign?: () => void;
  onEdit?: () => void;
  onDuplicate?: () => void;
  onPrint?: () => void;
  onImport?: () => void;
  onSubmit?: () => void;
  onDelete?: () => void;
  pendingActions?: ActionKey[];
  allowBulkEdit?: boolean;
  busy?: boolean;
};

const actions: {
  key: ActionKey;
  label: string;
  icon: string;
  className: string;
}[] = [
  {
    key: "assign",
    label: "Assign",
    icon: "M5 12.5 9.5 17 19 7.5M4 4h16v16H4z",
    className:
      "bg-academic-navy text-on-academic-navy hover:bg-academic-navy/90",
  },
  {
    key: "edit",
    label: "Edit",
    icon: "m14 5 5 5M4 20l4-.8L20 7.2 16.8 4 4.8 16 4 20Z",
    className:
      "border border-slate-border bg-slate-canvas text-slate-900 hover:bg-slate-border/40",
  },
  {
    key: "duplicate",
    label: "Duplicate",
    icon: "M8 8V4h12v12h-4M4 8h12v12H4z",
    className:
      "border border-slate-border bg-slate-canvas text-slate-900 hover:bg-slate-border/40",
  },
  {
    key: "print",
    label: "Print",
    icon: "M8 8V4h8v4M8 18H5a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-3M8 14h8v6H8z",
    className:
      "border border-slate-border bg-slate-canvas text-slate-900 hover:bg-slate-border/40",
  },
  {
    key: "import",
    label: "Import",
    icon: "M12 3v12m0 0 4-4m-4 4-4-4M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2",
    className:
      "border border-slate-border bg-slate-canvas text-slate-900 hover:bg-slate-border/40",
  },
  {
    key: "submit",
    label: "Submit",
    icon: "M5 12.5 9.5 17 19 7.5",
    className:
      "border border-academic-navy/30 bg-navy-tint text-academic-navy hover:bg-academic-navy/10",
  },
  {
    key: "delete",
    label: "Delete",
    icon: "M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3",
    className:
      "border border-slate-border bg-slate-canvas text-status-error hover:bg-status-error-bg",
  },
];

export function TestSelectionToolbar({
  selectedTests,
  onClear,
  onAssign,
  onEdit,
  onDuplicate,
  onPrint,
  onImport,
  onSubmit,
  onDelete,
  pendingActions = [],
  allowBulkEdit = false,
  busy = false,
}: Props) {
  if (selectedTests.length === 0) return null;

  const handlers: Partial<Record<ActionKey, (() => void) | undefined>> = {
    assign: onAssign,
    edit: onEdit,
    duplicate: onDuplicate,
    print: onPrint,
    import: onImport,
    submit: onSubmit,
    delete: onDelete,
  };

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
        {actions.map((action) => {
          const handler = handlers[action.key];
          const pending = pendingActions.includes(action.key);
          if (!handler && !pending) return null;
          const needsSingleSelection =
            action.key === "duplicate" ||
            (action.key === "edit" && !allowBulkEdit);
          const disabled =
            busy ||
            pending ||
            (needsSingleSelection && selectedTests.length !== 1);

          return (
            <button
              key={action.label}
              type="button"
              onClick={handler}
              disabled={disabled}
              title={
                pending ? `${action.label} is coming soon.` : undefined
              }
              className={`inline-flex h-9 items-center gap-xs rounded-md px-md font-chip text-chip transition-colors duration-state-change ease-state-change ${action.className} ${
                disabled ? "cursor-not-allowed opacity-50" : ""
              }`}
            >
              {busy && !pending ? (
                <SpinnerIcon />
              ) : (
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
              )}
              {action.label}
              {pending ? (
                <span className="rounded-pill bg-slate-canvas px-1 font-micro text-micro uppercase tracking-wider text-slate-500">
                  Soon
                </span>
              ) : null}
            </button>
          );
        })}
      </div>
    </div>
  );
}
