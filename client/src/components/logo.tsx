type LogoProps = {
  /** Hide the "Cyphersment" wordmark and render the shield mark alone. */
  showWordmark?: boolean;
  /** Rendered width/height of the shield mark in pixels. */
  size?: number;
  className?: string;
};

export function Logo({
  showWordmark = true,
  size = 28,
  className,
}: LogoProps) {
  return (
    <div
      className={["flex items-center gap-sm", className]
        .filter(Boolean)
        .join(" ")}
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0"
        role={showWordmark ? undefined : "img"}
        aria-label={showWordmark ? undefined : "Cyphersment"}
        aria-hidden={showWordmark || undefined}
      >
        <path d="M16 2L28 8.5V23.5L16 30L4 23.5V8.5L16 2Z" fill="#1E3A8A" />
        <path
          d="M16 5.5L24.8 10.3V21.7L16 26.5L7.2 21.7V10.3L16 5.5Z"
          stroke="#4176E6"
          strokeWidth="1.25"
        />
        <path
          d="M19.5 12.2C18.5 11.4 17.3 11 16 11C13.2 11 11 13.2 11 16C11 18.8 13.2 21 16 21C17.4 21 18.7 20.4 19.6 19.5"
          stroke="#FFFFFF"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <path
          d="M15.2 16L17.4 18.2L22.2 13"
          stroke="#FFFFFF"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      {showWordmark ? (
        <span className="font-sans text-body-strong tracking-tight text-slate-900">
          Cyphersment
        </span>
      ) : null}
    </div>
  );
}
