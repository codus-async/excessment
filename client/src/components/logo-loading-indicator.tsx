import { Logo } from "@/components/logo";

type Props = {
  label?: string;
  className?: string;
};

export function LogoLoadingIndicator({
  label = "Loading Cyphersment",
  className = "",
}: Props) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={label}
      className={`flex items-center justify-center ${className}`}
    >
      <div className="animate-logo-breathe">
        <Logo showWordmark={false} size={56} />
      </div>
    </div>
  );
}
