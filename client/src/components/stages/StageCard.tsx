import { CalendarDays, CheckCircle2, Circle, Clock3, PauseCircle } from "lucide-react";
import { Badge, type BadgeVariant } from "@/components/ui/badge";
import type { ConstructionStage } from "@/features/stages/stage.types";
import { formatConstructionStageDate, formatConstructionStageStatus } from "@/features/stages/stage.utils";
import { cn } from "@/lib/utils";

interface StageCardProps {
  stage: ConstructionStage;
  hasActions?: boolean;
  onClick?: (stage: ConstructionStage) => void;
}

const STATUS_META: Record<
  ConstructionStage["status"],
  { variant: BadgeVariant; icon: typeof Circle }
> = {
  IN_PROGRESS: { variant: "brand", icon: Clock3 },
  COMPLETED: { variant: "success", icon: CheckCircle2 },
  ON_HOLD: { variant: "warning", icon: PauseCircle },
  NOT_STARTED: { variant: "neutral", icon: Circle },
};

export default function StageCard({ stage, hasActions = true, onClick }: StageCardProps) {
  const { variant, icon: StatusIcon } = STATUS_META[stage.status];
  const isClickable = Boolean(onClick);

  return (
    <article
      className={cn(
        "w-full min-w-0 rounded-2xl border border-border bg-card p-4 shadow-card transition-all duration-150 sm:p-5",
        hasActions && "pr-14 sm:pr-14",
        stage.isDeleted && "border-destructive/30 bg-muted/35 opacity-80",
        isClickable && "cursor-pointer hover:-translate-y-0.5 hover:shadow-card-hover",
      )}
      onClick={isClickable ? () => onClick?.(stage) : undefined}
      onKeyDown={(event) => {
        if (isClickable && (event.key === "Enter" || event.key === " ")) {
          event.preventDefault();
          onClick?.(stage);
        }
      }}
      role={isClickable ? "button" : undefined}
      tabIndex={isClickable ? 0 : undefined}
    >
      <div className="flex min-w-0 items-start gap-3.5">
        <div
          className={cn(
            "tabular-nums flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-sm font-bold",
            stage.status === "COMPLETED"
              ? "bg-success-soft text-success-foreground"
              : stage.status === "IN_PROGRESS"
                ? "bg-brand-soft text-brand"
                : "bg-muted text-foreground",
          )}
        >
          {stage.order}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="break-words text-sm font-semibold text-foreground sm:text-base">
              {stage.name}
            </h3>
            {stage.isDeleted && <Badge variant="danger">Deleted</Badge>}
          </div>

          {stage.description && (
            <p className="mt-1 line-clamp-2 text-xs leading-5 text-muted-foreground sm:text-sm">
              {stage.description}
            </p>
          )}

          <div className="mt-3 flex flex-wrap items-center gap-2.5">
            <Badge
              variant={variant}
              icon={<StatusIcon className="h-3.5 w-3.5" aria-hidden="true" />}
            >
              {formatConstructionStageStatus(stage.status)}
            </Badge>

            {stage.startDate && (
              <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
                Started {formatConstructionStageDate(stage.startDate)}
              </span>
            )}
            {stage.completionDate && (
              <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                {stage.startDate ? "· " : ""}Completed {formatConstructionStageDate(stage.completionDate)}
              </span>
            )}
          </div>

          {stage.notes && (
            <div className="mt-3 rounded-xl bg-muted/45 px-3 py-2">
              <p className="line-clamp-2 text-xs leading-5 text-muted-foreground">
                {stage.notes}
              </p>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
