type Props = {
  ariaLabel: string;
  fileName: string;
  onFileNameChange: (fileName: string) => void;
};

export function TheoryImagePicker({
  ariaLabel,
  fileName,
  onFileNameChange,
}: Props) {
  const hasFile = Boolean(fileName);

  return (
    <label
      title="Attach image"
      className={[
        "inline-flex h-8 shrink-0 cursor-pointer items-center justify-center transition-colors duration-state-change ease-state-change",
        hasFile
          ? "gap-xxs rounded-md bg-navy-tint px-xs text-academic-navy"
          : "w-8 rounded-md text-slate-400 hover:bg-slate-canvas hover:text-academic-navy",
      ].join(" ")}
    >
      <input
        type="file"
        accept="image/*"
        aria-label={ariaLabel}
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) onFileNameChange(file.name);
        }}
        className="sr-only"
      />
      <svg
        aria-hidden="true"
        className="h-[18px] w-[18px] shrink-0"
        fill="none"
        viewBox="0 0 24 24"
      >
        <rect
          x="3"
          y="3"
          width="18"
          height="18"
          rx="2"
          stroke="currentColor"
          strokeWidth="1.8"
        />
        <circle cx="8.5" cy="8.5" r="1.5" fill="currentColor" />
        <path
          d="m21 15-5-5L5 21"
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="1.8"
        />
      </svg>
      {hasFile ? (
        <span className="max-w-[120px] truncate font-small text-small">
          {fileName}
        </span>
      ) : null}
    </label>
  );
}
