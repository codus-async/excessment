"use client";

import {
  createContext,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";
import type {
  ButtonHTMLAttributes,
  ComponentPropsWithoutRef,
  HTMLAttributes,
  ReactNode,
} from "react";

type ModalContextValue = {
  open: boolean;
  setOpen: (open: boolean) => void;
  titleId: string;
  descriptionId: string;
};

const ModalContext = createContext<ModalContextValue | null>(null);

function useModalContext() {
  const context = useContext(ModalContext);

  if (!context) {
    throw new Error("Modal components must be used within Modal.Root.");
  }

  return context;
}

type ModalRootProps = {
  children: ReactNode;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
};

function ModalRoot({
  children,
  open,
  defaultOpen = false,
  onOpenChange,
}: ModalRootProps) {
  const isControlled = open !== undefined;
  const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen);
  const isOpen = isControlled ? open : uncontrolledOpen;
  const titleId = useId();
  const descriptionId = useId();

  function setOpen(nextOpen: boolean) {
    if (nextOpen === isOpen) return;
    if (!isControlled) setUncontrolledOpen(nextOpen);
    onOpenChange?.(nextOpen);
  }

  return (
    <ModalContext.Provider
      value={{ open: isOpen, setOpen, titleId, descriptionId }}
    >
      {children}
    </ModalContext.Provider>
  );
}

type ModalTriggerProps = ButtonHTMLAttributes<HTMLButtonElement>;

function ModalTrigger({
  onClick,
  type = "button",
  ...props
}: ModalTriggerProps) {
  const { setOpen } = useModalContext();

  return (
    <button
      {...props}
      type={type}
      aria-haspopup="dialog"
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) setOpen(true);
      }}
    />
  );
}

type ModalContentProps = Omit<
  ComponentPropsWithoutRef<"dialog">,
  "open" | "children"
> & {
  children: ReactNode;
};

function ModalContent({
  children,
  className,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
  "aria-describedby": ariaDescribedBy,
  onCancel,
  ...props
}: ModalContentProps) {
  const { open, setOpen, titleId, descriptionId } = useModalContext();
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || !open) return;

    if (!dialog.open) dialog.showModal();

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      if (dialog.open) dialog.close();
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

  return (
    <dialog
      {...props}
      ref={dialogRef}
      aria-modal="true"
      aria-label={ariaLabel}
      aria-labelledby={ariaLabelledBy ?? titleId}
      aria-describedby={ariaDescribedBy ?? descriptionId}
      onCancel={(event) => {
        onCancel?.(event);
        if (event.defaultPrevented) return;
        event.preventDefault();
        setOpen(false);
      }}
      className={[
        "fixed inset-0 m-0 h-full max-h-none w-full max-w-none overflow-y-auto border-0 bg-transparent p-0 text-ink backdrop:bg-transparent",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <div className="relative flex min-h-full items-center justify-center p-md">
        {children}
      </div>
    </dialog>
  );
}

type ModalOverlayProps = HTMLAttributes<HTMLDivElement>;

function ModalOverlay({ className, onClick, ...props }: ModalOverlayProps) {
  const { setOpen } = useModalContext();

  return (
    <div
      {...props}
      aria-hidden="true"
      onClick={(event) => {
        onClick?.(event);
        if (
          !event.defaultPrevented &&
          event.target === event.currentTarget
        ) {
          setOpen(false);
        }
      }}
      className={[
        "absolute inset-0 bg-slate-900/50",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    />
  );
}

function ModalPanel({
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      {...props}
      className={[
        "relative z-10 flex w-full max-w-[480px] flex-col gap-lg rounded-md border border-slate-border bg-surface p-xl shadow-xl",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    />
  );
}

function ModalHeader({
  className,
  ...props
}: HTMLAttributes<HTMLElement>) {
  return (
    <header
      {...props}
      className={["flex flex-col gap-xxs", className]
        .filter(Boolean)
        .join(" ")}
    />
  );
}

function ModalTitle({
  className,
  ...props
}: ComponentPropsWithoutRef<"h2">) {
  const { titleId } = useModalContext();

  return (
    <h2
      {...props}
      id={titleId}
      className={["font-download text-portal-title text-slate-900", className]
        .filter(Boolean)
        .join(" ")}
    />
  );
}

function ModalDescription({
  className,
  ...props
}: ComponentPropsWithoutRef<"p">) {
  const { descriptionId } = useModalContext();

  return (
    <p
      {...props}
      id={descriptionId}
      className={["font-small text-small text-slate-500", className]
        .filter(Boolean)
        .join(" ")}
    />
  );
}

function ModalBody({
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      {...props}
      className={["flex flex-col gap-lg", className]
        .filter(Boolean)
        .join(" ")}
    />
  );
}

function ModalFooter({
  className,
  ...props
}: HTMLAttributes<HTMLElement>) {
  return (
    <footer
      {...props}
      className={[
        "flex flex-wrap items-center justify-end gap-sm border-t border-slate-border pt-sm",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    />
  );
}

type ModalCloseProps = ButtonHTMLAttributes<HTMLButtonElement>;

function ModalClose({
  onClick,
  type = "button",
  ...props
}: ModalCloseProps) {
  const { setOpen } = useModalContext();

  return (
    <button
      {...props}
      type={type}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) setOpen(false);
      }}
    />
  );
}

type ModalCloseButtonProps = Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  "children"
>;

function ModalCloseButton({
  className,
  "aria-label": ariaLabel,
  ...props
}: ModalCloseButtonProps) {
  return (
    <ModalClose
      {...props}
      aria-label={ariaLabel ?? "Close modal"}
      className={[
        "inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-600 text-surface transition-colors duration-state-change ease-state-change hover:bg-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-academic-navy focus-visible:ring-offset-2",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        className="h-4 w-4"
      >
        <path d="m6 6 12 12M18 6 6 18" />
      </svg>
    </ModalClose>
  );
}

export const Modal = Object.assign(ModalRoot, {
  Root: ModalRoot,
  Trigger: ModalTrigger,
  Content: ModalContent,
  Overlay: ModalOverlay,
  Panel: ModalPanel,
  Header: ModalHeader,
  Title: ModalTitle,
  Description: ModalDescription,
  Body: ModalBody,
  Footer: ModalFooter,
  Close: ModalClose,
  CloseButton: ModalCloseButton,
});
