import { ArrowDown, ArrowUp, GripVertical, Loader2 } from "lucide-react";
import { useState } from "react";
import { Dialog } from "@/components/ui/dialog";
import type { ConstructionStage } from "@/features/stages/stage.types";
import { sortConstructionStages } from "@/features/stages/stage.utils";
import { cn } from "@/lib/utils";

interface StageReorderProps {
  stages: ConstructionStage[];
  isSaving?: boolean;
  onSave: (stageIds: string[]) => Promise<void> | void;
  onClose: () => void;
}

export default function StageReorder({
  stages,
  isSaving = false,
  onSave,
  onClose,
}: StageReorderProps) {
  const [orderedStages, setOrderedStages] = useState<ConstructionStage[]>(() =>
    sortConstructionStages(stages),
  );
  const [draggedStageId, setDraggedStageId] = useState<string | null>(null);

  const handleDragStart = (stageId: string) => {
    if (!isSaving) setDraggedStageId(stageId);
  };

  const handleDragOver = (
    event: React.DragEvent<HTMLDivElement>,
    targetStageId: string,
  ) => {
    event.preventDefault();
    if (isSaving || !draggedStageId || draggedStageId === targetStageId) return;

    setOrderedStages((currentStages) => {
      const draggedIndex = currentStages.findIndex((s) => s._id === draggedStageId);
      const targetIndex = currentStages.findIndex((s) => s._id === targetStageId);
      if (draggedIndex === -1 || targetIndex === -1) return currentStages;
      const nextStages = [...currentStages];
      const [draggedStage] = nextStages.splice(draggedIndex, 1);
      nextStages.splice(targetIndex, 0, draggedStage);
      return nextStages;
    });
  };

  const handleMoveUp = (index: number) => {
    if (isSaving || index === 0) return;
    setOrderedStages((current) => {
      const next = [...current];
      [next[index - 1], next[index]] = [next[index], next[index - 1]];
      return next;
    });
  };

  const handleMoveDown = (index: number) => {
    if (isSaving || index === orderedStages.length - 1) return;
    setOrderedStages((current) => {
      const next = [...current];
      [next[index], next[index + 1]] = [next[index + 1], next[index]];
      return next;
    });
  };

  const handleSave = async () => {
    const stageIds = orderedStages.map((stage) => stage._id);
    const expectedIds = new Set(
      stages.filter((stage) => !stage.isDeleted).map((stage) => stage._id),
    );
    if (
      isSaving ||
      stageIds.length === 0 ||
      new Set(stageIds).size !== stageIds.length ||
      stageIds.length !== expectedIds.size ||
      stageIds.some((id) => !expectedIds.has(id))
    ) {
      return;
    }
    await onSave(stageIds);
  };

  return (
    <Dialog
      open
      onClose={onClose}
      title="Reorder construction stages"
      description="Drag rows or use the arrow buttons to set the exact build sequence."
      titleId="stage-reorder-title"
      size="xl"
      preventClose={isSaving}
      zIndexClass="z-[110]"
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            disabled={isSaving}
            className="min-h-11 rounded-xl border border-border bg-card px-4 text-sm font-medium text-foreground transition-colors hover:bg-muted disabled:opacity-55"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => void handleSave()}
            disabled={isSaving || orderedStages.length === 0}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-tertiary disabled:opacity-55"
          >
            {isSaving && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
            {isSaving ? "Saving…" : "Save order"}
          </button>
        </>
      }
    >
      <div className="space-y-2">
        {orderedStages.map((stage, index) => {
          const isDragging = draggedStageId === stage._id;
          return (
            <div
              key={stage._id}
              draggable={!isSaving}
              onDragStart={() => handleDragStart(stage._id)}
              onDragOver={(event) => handleDragOver(event, stage._id)}
              onDragEnd={() => setDraggedStageId(null)}
              className={cn(
                "flex min-h-14 items-center gap-3 rounded-xl border border-border bg-background px-3 py-2 transition-all",
                isDragging ? "scale-[0.985] border-brand/50 opacity-60" : "hover:bg-muted/35",
              )}
            >
              <div
                className="flex h-9 w-9 shrink-0 cursor-grab items-center justify-center rounded-lg bg-muted text-muted-foreground active:cursor-grabbing"
                aria-hidden="true"
              >
                <GripVertical className="h-4 w-4" />
              </div>

              <div className="min-w-0 flex-1">
                <p className="break-words text-sm font-medium text-foreground">{stage.name}</p>
                <p className="text-xs text-muted-foreground">Position {index + 1}</p>
              </div>

              <div className="flex shrink-0 items-center gap-1">
                <button
                  type="button"
                  aria-label={`Move ${stage.name} up`}
                  disabled={isSaving || index === 0}
                  onClick={() => handleMoveUp(index)}
                  className="flex h-11 w-11 items-center justify-center rounded-lg border border-border bg-card text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:pointer-events-none disabled:opacity-30 sm:h-9 sm:w-9"
                >
                  <ArrowUp className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  aria-label={`Move ${stage.name} down`}
                  disabled={isSaving || index === orderedStages.length - 1}
                  onClick={() => handleMoveDown(index)}
                  className="flex h-11 w-11 items-center justify-center rounded-lg border border-border bg-card text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:pointer-events-none disabled:opacity-30 sm:h-9 sm:w-9"
                >
                  <ArrowDown className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </Dialog>
  );
}
