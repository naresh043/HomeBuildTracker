import { ArrowUpDown, Hammer, Plus } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { useIsGuest } from "@/features/auth/useIsGuest";

interface StageHeaderProps {
  totalStages: number;
  canReorder?: boolean;
  isReordering?: boolean;
  onAddStage: () => void;
  onReorder?: () => void;
}

export default function StageHeader({
  totalStages,
  canReorder = false,
  isReordering = false,
  onAddStage,
  onReorder,
}: StageHeaderProps) {
  const isGuest = useIsGuest();

  return (
    <PageHeader
      title="Construction Stages"
      description="Track progress, dates, and sequence across your home build."
      icon={Hammer}
      countLabel={`${totalStages} active ${totalStages === 1 ? "stage" : "stages"}`}
      breadcrumbs={[{ label: "Dashboard", to: "/dashboard" }, { label: "Construction Stages" }]}
      actions={
        isGuest ? undefined : (
          <>
            {onReorder && (
              <button
                type="button"
                onClick={onReorder}
                disabled={!canReorder || isReordering}
                className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-primary/40 bg-card px-3.5 text-sm font-medium text-primary shadow-xs transition-colors hover:bg-primary-soft disabled:pointer-events-none disabled:opacity-50"
              >
                <ArrowUpDown className="h-4 w-4" aria-hidden="true" />
                Reorder
              </button>
            )}
            <button
              type="button"
              onClick={onAddStage}
              className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-medium text-primary-foreground shadow-xs transition-colors hover:bg-tertiary"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              Add stage
            </button>
          </>
        )
      }
    />
  );
}
