import { ClipboardList } from "lucide-react";
import StageActions from "@/components/stages/StageActions";
import StageCard from "@/components/stages/StageCard";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/states";
import { useIsGuest } from "@/features/auth/useIsGuest";
import type { ConstructionStage } from "@/features/stages/stage.types";
import { MotionCardItem, MotionGrid } from "@/lib/motion";

interface StageListProps {
  stages: ConstructionStage[];
  deletingStageId?: string | null;
  restoringStageId?: string | null;
  onStageClick?: (stage: ConstructionStage) => void;
  onEditStage: (stage: ConstructionStage) => void;
  onDeleteStage: (stage: ConstructionStage) => void;
  onRestoreStage: (stage: ConstructionStage) => void;
}

export default function StageList({
  stages,
  deletingStageId = null,
  restoringStageId = null,
  onStageClick,
  onEditStage,
  onDeleteStage,
  onRestoreStage,
}: StageListProps) {
  const isGuest = useIsGuest();

  if (stages.length === 0) {
    return (
      <EmptyState
        icon={ClipboardList}
        title="No construction stages"
        description="There are currently no stages available for this house."
      />
    );
  }

  return (
    <section aria-label="Construction stages" className="w-full space-y-3">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-base font-semibold text-foreground">
            Construction timeline
          </h2>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Track status, dates, and notes for each stage.
          </p>
        </div>
        <Badge variant="neutral">{stages.length}</Badge>
      </div>

      <MotionGrid className="space-y-3">
        {stages.map((stage) => (
          <MotionCardItem key={stage._id} className="relative">
            <StageCard stage={stage} onClick={isGuest ? undefined : onStageClick} />
            {!isGuest && (
              <div className="absolute right-3 top-3">
                <StageActions
                  stage={stage}
                  isDeleting={deletingStageId === stage._id}
                  isRestoring={restoringStageId === stage._id}
                  onEdit={onEditStage}
                  onDelete={onDeleteStage}
                  onRestore={onRestoreStage}
                />
              </div>
            )}
          </MotionCardItem>
        ))}
      </MotionGrid>
    </section>
  );
}
