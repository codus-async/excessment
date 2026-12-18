"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  ToastCloseIcon,
  ToastErrorIcon,
  ToastInfoIcon,
  ToastSuccessIcon,
  ToastWarningIcon,
} from "./toast-icons";

export type ToastVariant = "success" | "error" | "info" | "warning";

export type ToastOptions = {
  variant?: ToastVariant;
  /** Optional heading rendered above the message. */
  title?: ReactNode;
  message: ReactNode;
  /** Auto-dismiss delay in milliseconds. 0 keeps the toast until it is dismissed. */
  duration?: number;
  /** Stable id. Passing an existing id replaces that toast instead of stacking another. */
  id?: string;
  /** Runs once the toast has animated out, however it was closed. */
  onClose?: () => void;
};

type ToastShortcutOptions = Omit<ToastOptions, "variant" | "message">;

export type ToastApi = {
  toast: (options: ToastOptions) => string;
  success: (message: ReactNode, options?: ToastShortcutOptions) => string;
  error: (message: ReactNode, options?: ToastShortcutOptions) => string;
  info: (message: ReactNode, options?: ToastShortcutOptions) => string;
  warning: (message: ReactNode, options?: ToastShortcutOptions) => string;
  dismiss: (id: string) => void;
  dismissAll: () => void;
};

type ToastRecord = {
  id: string;
  variant: ToastVariant;
  title?: ReactNode;
  message: ReactNode;
  duration: number;
  onClose?: () => void;
  leaving: boolean;
};

const DEFAULT_DURATION = 6000;
const EXIT_DURATION = 150;
const MAX_TOASTS = 4;

const ToastContext = createContext<ToastApi | null>(null);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastRecord[]>([]);
  const nextId = useRef(0);

  const toast = useCallback((options: ToastOptions) => {
    const id = options.id ?? `toast-${++nextId.current}`;

    const record: ToastRecord = {
      id,
      variant: options.variant ?? "info",
      title: options.title,
      message: options.message,
      duration: options.duration ?? DEFAULT_DURATION,
      onClose: options.onClose,
      leaving: false,
    };

    setToasts((current) => {
      const exists = current.some((item) => item.id === id);
      const next = exists
        ? current.map((item) => (item.id === id ? record : item))
        : [...current, record];

      // A full stack drops its oldest toast to keep the viewport compact.
      return next.slice(-MAX_TOASTS);
    });

    return id;
  }, []);

  const dismiss = useCallback((id: string) => {
    setToasts((current) =>
      current.map((item) =>
        item.id === id ? { ...item, leaving: true } : item,
      ),
    );
  }, []);

  const dismissAll = useCallback(() => {
    setToasts((current) => current.map((item) => ({ ...item, leaving: true })));
  }, []);

  const remove = useCallback((id: string) => {
    setToasts((current) => current.filter((item) => item.id !== id));
  }, []);

  const api = useMemo<ToastApi>(
    () => ({
      toast,
      success: (message, options) =>
        toast({ ...options, variant: "success", message }),
      error: (message, options) =>
        toast({ ...options, variant: "error", message }),
      info: (message, options) =>
        toast({ ...options, variant: "info", message }),
      warning: (message, options) =>
        toast({ ...options, variant: "warning", message }),
      dismiss,
      dismissAll,
    }),
    [toast, dismiss, dismissAll],
  );

  return (
    <ToastContext.Provider value={api}>
      {children}
      <ToastViewport toasts={toasts} dismiss={dismiss} remove={remove} />
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);

  if (!context) {
    throw new Error("useToast must be used inside a <ToastProvider>.");
  }

  return context;
}

function ToastViewport({
  toasts,
  dismiss,
  remove,
}: {
  toasts: ToastRecord[];
  dismiss: (id: string) => void;
  remove: (id: string) => void;
}) {
  if (toasts.length === 0) return null;

  return (
    <div className="pointer-events-none fixed bottom-md left-md right-md z-50 sm:bottom-lg sm:left-auto sm:right-lg sm:w-full sm:max-w-[380px]">
      <div className="flex flex-col gap-sm">
        {toasts.map((toast) => (
          <ToastItem
            key={toast.id}
            toast={toast}
            dismiss={dismiss}
            remove={remove}
          />
        ))}
      </div>
    </div>
  );
}

const VARIANT_STYLES: Record<
  ToastVariant,
  { container: string; icon: (props: { className?: string }) => ReactNode }
> = {
  success: {
    container:
      "border-status-success-border bg-status-success-bg text-status-success",
    icon: ToastSuccessIcon,
  },
  error: {
    container:
      "border-status-error-border bg-status-error-bg text-status-error",
    icon: ToastErrorIcon,
  },
  warning: {
    container:
      "border-status-warning-border bg-status-warning-bg text-status-warning",
    icon: ToastWarningIcon,
  },
  info: {
    container: "border-primary-tint bg-navy-tint text-academic-navy",
    icon: ToastInfoIcon,
  },
};

function ToastItem({
  toast,
  dismiss,
  remove,
}: {
  toast: ToastRecord;
  dismiss: (id: string) => void;
  remove: (id: string) => void;
}) {
  const [paused, setPaused] = useState(false);
  const { leaving, id, onClose } = toast;
  const { container, icon: VariantIcon } = VARIANT_STYLES[toast.variant];

  // Hold the toast on screen while the pointer or keyboard focus is inside it.
  useEffect(() => {
    if (leaving || paused || toast.duration === 0) return;

    const timer = setTimeout(() => dismiss(toast.id), toast.duration);

    return () => clearTimeout(timer);
  }, [dismiss, leaving, paused, toast.duration, toast.id]);

  // Remove the toast once the exit animation has finished.
  useEffect(() => {
    if (!leaving) return;

    const timer = setTimeout(() => {
      onClose?.();
      remove(id);
    }, EXIT_DURATION);

    return () => clearTimeout(timer);
  }, [leaving, remove, id, onClose]);

  return (
    <div
      role={toast.variant === "error" || toast.variant === "warning" ? "alert" : "status"}
      className={`pointer-events-auto flex items-start gap-sm rounded-md border p-md shadow-elevation-3 ${
        leaving ? "animate-surface-exit" : "animate-surface-enter"
      } ${container}`}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
    >
      <VariantIcon className="mt-xxs h-[18px] w-[18px] shrink-0" />

      <div className="flex min-w-0 flex-1 flex-col gap-xxs">
        {toast.title ? (
          <p className="font-sans text-caption-strong break-words">
            {toast.title}
          </p>
        ) : null}
        <p className="font-sans text-small text-pretty break-words">
          {toast.message}
        </p>
      </div>

      <button
        type="button"
        onClick={() => dismiss(toast.id)}
        aria-label="Dismiss notification"
        className="shrink-0 rounded transition-colors ease-state hover:text-slate-900 focus-visible:ring-2 focus-visible:ring-current focus-visible:outline-none"
      >
        <ToastCloseIcon className="h-[18px] w-[18px]" />
      </button>
    </div>
  );
}
