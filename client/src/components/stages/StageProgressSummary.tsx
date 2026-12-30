import { CheckCircle2, Circle, Clock3, PauseCircle, TrendingUp } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import type { ConstructionStage, ConstructionStageStatus } from "@/features/stages/stage.types";
import { getActiveConstructionStages, getConstructionStageProgress } from "@/features/stages/stage.utils";
import { cn } from "@/lib/utils";

interface StageProgressSummaryProps {
  stages: ConstructionStage[];
  activeStatus?: ConstructionStageStatus | "ALL";
  onStatusSelect?: (status: ConstructionStageStatus | "ALL") => void;
}

const STATUS_SUMMARY: ReadonlyArray<{
  status: ConstructionStageStatus;
  label: string;
  icon: typeof Circle;
  toneClass: string;
}> = [
  { status: "COMPLETED", label: "Completed", icon: CheckCircle2, toneClass: "bg-success-soft/70 text-success-foreground border-emerald-200/70" },
  { status: "IN_PROGRESS", label: "In Progress", icon: Clock3, toneClass: "bg-brand-soft/80 text-brand border-primary/25" },
  { status: "NOT_STARTED", label: "Not Started", icon: Circle, toneClass: "bg-muted/60 text-muted-foreground border-border" },
  { status: "ON_HOLD", label: "On Hold", icon: PauseCircle, toneClass: "bg-warning-soft/70 text-warning-foreground border-amber-200/70" },
];

export default function StageProgressSummary({
  stages,
  activeStatus = "ALL",
  onStatusSelect,
}: StageProgressSummaryProps) {
  const activeStages = getActiveConstructionStages(stages);
  const progress = getConstructionStageProgress(stages);
  const totalStages = activeStages.length;

  return (
    <Card aria-labelledby="construction-progress-title">
      <CardHeader className="flex flex-row flex-wrap items-start justify-between gap-3 space-y-0">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand">
            <TrendingUp className="h-5 w-5" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <CardTitle id="construction-progress-title">Construction progress</CardTitle>
            <CardDescription>
              {totalStages === 0
                ? "No active stages"
                : `${totalStages} active ${totalStages === 1 ? "stage" : "stages"}`}
            </CardDescription>
          </div>
        </div>

        <div className="shrink-0 text-right">
          <p className="tabular-nums text-2xl font-bold leading-none text-foreground">
            {progress}%
          </p>
          <p className="mt-1 text-xs text-muted-foreground">Complete</p>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        <div>
          <div
            role="progressbar"
            aria-label={`Construction progress ${progress}%`}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={progress}
            className="h-2.5 w-full overflow-hidden rounded-full bg-muted"
          >
            <div
              className="h-full rounded-full bg-brand transition-[width] duration-500 ease-out"
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className="mt-1.5 flex items-center justify-between text-xs font-medium text-muted-foreground">
            <span>0%</span>
            <span>100%</span>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-2.5 min-[380px]:grid-cols-2 sm:grid-cols-4">
          {STATUS_SUMMARY.map(({ status, label, icon: Icon, toneClass }) => {
            const count = activeStages.filter((s) => s.status === status).length;
            const isSelected = activeStatus === status;
            if (!onStatusSelect) {
              return (
                <div key={status} className={cn("rounded-xl border p-3", toneClass)}>
                  <div className="flex items-center gap-1.5">
                    <Icon aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate text-xs font-medium">{label}</span>
                  </div>
                  <p className="tabular-nums mt-2 text-xl font-bold leading-none text-foreground">
                    {count}
                  </p>
                </div>
              );
            }
            return (
              <button
                key={status}
                type="button"
                aria-pressed={isSelected}
                onClick={() => onStatusSelect(isSelected ? "ALL" : status)}
                className={cn(
                  "rounded-xl border p-3 text-left transition-all hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  toneClass,
                  isSelected && "ring-2 ring-brand ring-offset-1",
                )}
              >
                <div className="flex items-center gap-1.5">
                  <Icon aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate text-xs font-medium">{label}</span>
                </div>
                <p className="tabular-nums mt-2 text-xl font-bold leading-none text-foreground">
                  {count}
                </p>
              </button>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
