import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Clock3,
  CreditCard,
  PauseCircle,
  Pencil,
  Plus,
  ReceiptText,
  RotateCcw,
  Star,
  Trash2,
  Truck,
} from "lucide-react";
import { Link } from "react-router-dom";

import { Badge, type BadgeVariant } from "@/components/ui/badge";
import { Dialog } from "@/components/ui/dialog";
import { useIsGuest } from "@/features/auth/useIsGuest";
import type {
  ConstructionStage,
  ConstructionStageStatus,
} from "@/features/stages/stage.types";
import {
  formatConstructionStageDate,
  formatConstructionStageStatus,
} from "@/features/stages/stage.utils";

interface StageDetailsDialogProps {
  stage: ConstructionStage | null;
  isCurrentStage: boolean;
  isUpdating?: boolean;
  isSettingCurrent?: boolean;
  isDeleting?: boolean;
  isRestoring?: boolean;
  onClose: () => void;
  onQuickStatus: (stage: ConstructionStage, status: ConstructionStageStatus) => void;
  onSetCurrent: (stage: ConstructionStage) => void;
  onEdit: (stage: ConstructionStage) => void;
  onDelete: (stage: ConstructionStage) => void;
  onRestore: (stage: ConstructionStage) => void;
}

const STATUS_BADGE: Record<ConstructionStageStatus, BadgeVariant> = {
  NOT_STARTED: "neutral",
  IN_PROGRESS: "brand",
  COMPLETED: "success",
  ON_HOLD: "warning",
};

export default function StageDetailsDialog({
  stage,
  isCurrentStage,
  isUpdating = false,
  isSettingCurrent = false,
  isDeleting = false,
  isRestoring = false,
  onClose,
  onQuickStatus,
  onSetCurrent,
  onEdit,
  onDelete,
  onRestore,
}: StageDetailsDialogProps) {
  const isGuest = useIsGuest();
  const busy = isUpdating || isSettingCurrent || isDeleting || isRestoring;

  return (
    <Dialog
      open={Boolean(stage)}
      onClose={onClose}
      title={stage ? `Stage ${stage.order}: ${stage.name}` : "Stage details"}
      description={stage?.description || "Construction stage milestone and linked activity."}
      titleId="stage-details-title"
      size="lg"
      preventClose={busy}
      footer={
        stage && !isGuest ? (
          stage.isDeleted ? (
            <button
              type="button"
              disabled={busy}
              onClick={() => onRestore(stage)}
              className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-xl bg-success px-4 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-55"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              {isRestoring ? "Restoring…" : "Restore stage"}
            </button>
          ) : (
            <>
              <button
                type="button"
                disabled={busy}
                onClick={() => onDelete(stage)}
                className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-xl border border-destructive/30 bg-destructive-soft/70 px-4 text-sm font-medium text-destructive transition-colors hover:bg-destructive-soft disabled:opacity-55"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
                Delete
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => {
                  onClose();
                  onEdit(stage);
                }}
                className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground transition-colors hover:bg-tertiary disabled:opacity-55"
              >
                <Pencil className="h-4 w-4" aria-hidden="true" />
                Edit stage
              </button>
            </>
          )
        ) : undefined
      }
    >
      {stage && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant={STATUS_BADGE[stage.status]}>
              {formatConstructionStageStatus(stage.status)}
            </Badge>
            {isCurrentStage && (
              <Badge variant="brand" icon={<Star className="h-3 w-3" aria-hidden="true" />}>
                Active house stage
              </Badge>
            )}
            {stage.isDeleted && <Badge variant="danger">Deleted</Badge>}
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-border bg-muted/25 p-3">
              <p className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
                Start date
              </p>
              <p className="mt-1 text-sm font-semibold text-foreground">
                {stage.startDate ? formatConstructionStageDate(stage.startDate) : "Not set"}
              </p>
            </div>
            <div className="rounded-xl border border-border bg-muted/25 p-3">
              <p className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                Completion date
              </p>
              <p className="mt-1 text-sm font-semibold text-foreground">
                {stage.completionDate
                  ? formatConstructionStageDate(stage.completionDate)
                  : "Not completed"}
              </p>
            </div>
          </div>

          {stage.notes && (
            <div className="rounded-xl border border-border bg-muted/25 p-3.5">
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Notes
              </p>
              <p className="mt-1 whitespace-pre-wrap text-sm leading-relaxed text-foreground">
                {stage.notes}
              </p>
            </div>
          )}

          {!isGuest && !stage.isDeleted && (
            <div className="space-y-2 border-t border-border pt-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Quick actions
              </p>
              <div className="flex flex-wrap gap-2">
                {stage.status !== "IN_PROGRESS" && (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => onQuickStatus(stage, "IN_PROGRESS")}
                    className="inline-flex min-h-9 items-center gap-1.5 rounded-xl border border-primary/30 bg-brand-soft/70 px-3 text-xs font-semibold text-brand transition-colors hover:bg-brand-soft disabled:opacity-55"
                  >
                    <Clock3 className="h-3.5 w-3.5" aria-hidden="true" />
                    Mark In Progress
                  </button>
                )}
                {stage.status !== "COMPLETED" && (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => onQuickStatus(stage, "COMPLETED")}
                    className="inline-flex min-h-9 items-center gap-1.5 rounded-xl border border-emerald-200 bg-success-soft/70 px-3 text-xs font-semibold text-success-foreground transition-colors hover:bg-success-soft disabled:opacity-55"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Mark Completed
                  </button>
                )}
                {stage.status !== "ON_HOLD" && (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => onQuickStatus(stage, "ON_HOLD")}
                    className="inline-flex min-h-9 items-center gap-1.5 rounded-xl border border-amber-200 bg-warning-soft/70 px-3 text-xs font-semibold text-warning-foreground transition-colors hover:bg-warning-soft disabled:opacity-55"
                  >
                    <PauseCircle className="h-3.5 w-3.5" aria-hidden="true" />
                    Put on Hold
                  </button>
                )}
                {!isCurrentStage && (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => onSetCurrent(stage)}
                    className="inline-flex min-h-9 items-center gap-1.5 rounded-xl border border-border bg-background px-3 text-xs font-medium text-foreground transition-colors hover:bg-muted disabled:opacity-55"
                  >
                    <Star className="h-3.5 w-3.5 text-gold-foreground" aria-hidden="true" />
                    {isSettingCurrent ? "Updating…" : "Set as current stage"}
                  </button>
                )}
              </div>
            </div>
          )}

          <div className="space-y-2 border-t border-border pt-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Related records
            </p>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              <Link
                to={`/payments?stageId=${encodeURIComponent(stage._id)}`}
                onClick={onClose}
                className="flex min-h-11 items-center justify-between gap-2 rounded-xl border border-border bg-background px-3 text-xs font-semibold text-foreground transition-colors hover:border-brand/40 hover:bg-muted/50"
              >
                <span className="flex items-center gap-2">
                  <CreditCard className="h-4 w-4 text-brand" aria-hidden="true" />
                  Payments
                </span>
                <ArrowRight className="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
              </Link>
              <Link
                to={`/expenses?stageId=${encodeURIComponent(stage._id)}`}
                onClick={onClose}
                className="flex min-h-11 items-center justify-between gap-2 rounded-xl border border-border bg-background px-3 text-xs font-semibold text-foreground transition-colors hover:border-brand/40 hover:bg-muted/50"
              >
                <span className="flex items-center gap-2">
                  <ReceiptText className="h-4 w-4 text-warning" aria-hidden="true" />
                  Expenses
                </span>
                <ArrowRight className="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
              </Link>
              <Link
                to={`/material-receipts?stageId=${encodeURIComponent(stage._id)}`}
                onClick={onClose}
                className="flex min-h-11 items-center justify-between gap-2 rounded-xl border border-border bg-background px-3 text-xs font-semibold text-foreground transition-colors hover:border-brand/40 hover:bg-muted/50"
              >
                <span className="flex items-center gap-2">
                  <Truck className="h-4 w-4 text-success" aria-hidden="true" />
                  Deliveries
                </span>
                <ArrowRight className="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
              </Link>
            </div>
            {!isGuest && !stage.isDeleted && (
              <div className="flex flex-wrap gap-2 pt-1">
                <Link
                  to={`/payments?action=new&stageId=${encodeURIComponent(stage._id)}`}
                  onClick={onClose}
                  className="inline-flex min-h-9 items-center gap-1 rounded-lg bg-muted/60 px-2.5 text-xs font-medium text-foreground hover:bg-muted"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  Record payment
                </Link>
                <Link
                  to={`/expenses?action=new&stageId=${encodeURIComponent(stage._id)}`}
                  onClick={onClose}
                  className="inline-flex min-h-9 items-center gap-1 rounded-lg bg-muted/60 px-2.5 text-xs font-medium text-foreground hover:bg-muted"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  Add expense
                </Link>
                <Link
                  to={`/material-receipts?action=new&stageId=${encodeURIComponent(stage._id)}`}
                  onClick={onClose}
                  className="inline-flex min-h-9 items-center gap-1 rounded-lg bg-muted/60 px-2.5 text-xs font-medium text-foreground hover:bg-muted"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  Log delivery
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </Dialog>
  );
}
