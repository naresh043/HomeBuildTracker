import { useEffect, type ReactNode } from "react";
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
  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !preventClose) {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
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
            "fixed inset-0 flex items-end justify-center bg-slate-950/45 p-0 backdrop-blur-[2px] sm:items-center sm:p-4",
            zIndexClass,
          )}
        >
          <motion.section
            variants={dialogPanelVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            role={role}
            aria-modal="true"
            aria-labelledby={titleId}
            className={cn(
              "flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-3xl border border-border bg-card shadow-dialog sm:rounded-2xl",
              SIZE_CLASSES[size],
            )}
          >
            <header className="flex shrink-0 items-start justify-between gap-4 border-b border-border px-5 py-4">
              <div className="min-w-0">
                <h2
                  id={titleId}
                  className="text-base font-semibold tracking-tight text-foreground sm:text-lg"
                >
                  {title}
                </h2>
                {description && (
                  <p className="mt-1 text-xs leading-5 text-muted-foreground sm:text-sm">
                    {description}
                  </p>
                )}
              </div>

              <button
                type="button"
                aria-label={`Close ${title}`}
                disabled={preventClose}
                onClick={onClose}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </header>

            <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4 sm:py-5">
              {children}
            </div>

            {footer && (
              <footer className="flex shrink-0 flex-col-reverse gap-2 border-t border-border bg-muted/20 px-5 py-3.5 sm:flex-row sm:justify-end">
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
            className="min-h-10 rounded-xl border border-border bg-card px-4 text-sm font-medium text-foreground transition-colors hover:bg-muted disabled:opacity-50"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            disabled={isConfirming}
            onClick={onConfirm}
            className={cn(
              "inline-flex min-h-10 items-center justify-center gap-2 rounded-xl px-4 text-sm font-medium transition-opacity disabled:opacity-60",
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
