import { useEffect, useRef, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { AlertTriangle, Loader2, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { dialogBackdropVariants, dialogPanelVariants } from "@/lib/motion";

type DialogSize = "sm" | "md" | "lg" | "xl" | "2xl";

const SIZE_CLASSES: Record<DialogSize, string> = {
  sm: "sm:max-w-sm",
  md: "sm:max-w-md",
  lg: "sm:max-w-lg",
  xl: "sm:max-w-xl",
  "2xl": "sm:max-w-2xl",
};

const FOCUSABLE_SELECTOR = [
  "a[href]",
  "button:not([disabled])",
  "input:not([disabled])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  "summary",
  "[tabindex]:not([tabindex='-1'])",
].join(",");

interface DialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  titleId: string;
  size?: DialogSize;
  role?: "dialog" | "alertdialog";
  preventClose?: boolean;
  zIndexClass?: string;
  children: ReactNode;
  footer?: ReactNode;
}

export function Dialog({
  open,
  onClose,
  title,
  description,
  titleId,
  size = "lg",
  role = "dialog",
  preventClose = false,
  zIndexClass = "z-50",
  children,
  footer,
}: DialogProps) {
  const panelRef = useRef<HTMLElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const descriptionId = description ? `${titleId}-description` : undefined;

  useEffect(() => {
    if (!open) return;

    previousFocusRef.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const focusTimer = window.setTimeout(() => {
      const panel = panelRef.current;
      if (!panel) return;
      if (panel.contains(document.activeElement)) return;
      const firstFocusable = panel.querySelector<HTMLElement>(FOCUSABLE_SELECTOR);
      (firstFocusable ?? panel).focus({ preventScroll: true });
    }, 0);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !preventClose) {
        onClose();
        return;
      }

      if (event.key === "Tab" && panelRef.current) {
        const focusable = Array.from(
          panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
        ).filter((el) => el.offsetParent !== null);

        if (focusable.length === 0) {
          event.preventDefault();
          return;
        }

        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        const active = document.activeElement;

        if (event.shiftKey) {
          if (active === first || !panelRef.current.contains(active)) {
            event.preventDefault();
            last.focus();
          }
        } else if (active === last || !panelRef.current.contains(active)) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
      previousFocusRef.current?.focus({ preventScroll: true });
    };
  }, [open, onClose, preventClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          variants={dialogBackdropVariants}
          initial="hidden"
          animate="visible"
          exit="exit"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !preventClose) {
              onClose();
            }
          }}
          className={cn(
            "fixed inset-0 flex items-end justify-center bg-[#292626]/45 p-0 pt-[calc(var(--safe-area-top)+0.5rem)] backdrop-blur-[2px] sm:items-center sm:p-4",
            zIndexClass,
          )}
        >
          <motion.section
            ref={panelRef}
            tabIndex={-1}
            variants={dialogPanelVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            role={role}
            aria-modal="true"
            aria-labelledby={titleId}
            aria-describedby={descriptionId}
            className={cn(
              "flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-3xl border border-border bg-card shadow-dialog outline-none sm:max-h-[90dvh] sm:rounded-2xl",
              SIZE_CLASSES[size],
            )}
          >
            <header className="flex shrink-0 items-start justify-between gap-2.5 border-b border-border px-3.5 py-3 sm:gap-4 sm:px-5 sm:py-4">
              <div className="min-w-0 flex-1">
                <h2
                  id={titleId}
                  className="break-words text-base font-semibold tracking-tight text-foreground sm:text-lg"
                >
                  {title}
                </h2>
                {description && (
                  <p
                    id={descriptionId}
                    className="mt-1 break-words text-xs leading-5 text-muted-foreground sm:text-sm"
                  >
                    {description}
                  </p>
                )}
              </div>

              <button
                type="button"
                aria-label={`Close ${title}`}
                disabled={preventClose}
                onClick={onClose}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 sm:h-9 sm:w-9"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </header>

            <div
              className={cn(
                "min-h-0 flex-1 overflow-y-auto overflow-x-hidden px-3.5 py-3.5 sm:px-5 sm:py-5",
                !footer && "pb-[calc(1rem+var(--safe-area-bottom))] sm:pb-5",
              )}
            >
              {children}
            </div>

            {footer && (
              <footer className="flex shrink-0 flex-col-reverse gap-2 border-t border-border bg-muted/20 px-3.5 py-3 pb-[calc(0.875rem+var(--safe-area-bottom))] sm:flex-row sm:flex-wrap sm:justify-end sm:px-5 sm:py-3.5 sm:pb-3.5">
                {footer}
              </footer>
            )}
          </motion.section>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

interface ConfirmDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  description: ReactNode;
  confirmLabel?: string;
  confirmLoadingLabel?: string;
  cancelLabel?: string;
  isConfirming?: boolean;
  tone?: "danger" | "warning" | "default";
  titleId?: string;
}

export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel = "Confirm",
  confirmLoadingLabel = "Processing…",
  cancelLabel = "Cancel",
  isConfirming = false,
  tone = "danger",
  titleId = "confirm-dialog-title",
}: ConfirmDialogProps) {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={title}
      titleId={titleId}
      size="md"
      role="alertdialog"
      preventClose={isConfirming}
      zIndexClass="z-[60]"
      footer={
        <>
          <button
            type="button"
            disabled={isConfirming}
            onClick={onClose}
            className="min-h-11 rounded-xl border border-border bg-card px-4 text-sm font-medium text-foreground transition-colors hover:bg-muted disabled:opacity-50 sm:min-h-10"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            disabled={isConfirming}
            onClick={onConfirm}
            className={cn(
              "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 text-sm font-medium transition-opacity disabled:opacity-60 sm:min-h-10",
              tone === "danger"
                ? "bg-destructive text-destructive-foreground hover:opacity-90"
                : "bg-primary text-primary-foreground hover:opacity-90",
            )}
          >
            {isConfirming && (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            )}
            {isConfirming ? confirmLoadingLabel : confirmLabel}
          </button>
        </>
      }
    >
      <div className="flex items-start gap-3">
        <div
          className={cn(
            "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl",
            tone === "danger"
              ? "bg-destructive-soft text-destructive"
              : "bg-warning-soft text-warning",
          )}
        >
          <AlertTriangle className="h-5 w-5" aria-hidden="true" />
        </div>
        <div className="min-w-0 text-sm leading-6 text-muted-foreground">
          {description}
        </div>
      </div>
    </Dialog>
  );
}
