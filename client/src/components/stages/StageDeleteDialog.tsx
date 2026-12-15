import { ConfirmDialog } from "@/components/ui/dialog";
import type { ConstructionStage } from "@/features/stages/stage.types";

interface StageDeleteDialogProps {
  stage: ConstructionStage | null;
  isOpen: boolean;
  isDeleting?: boolean;
  onClose: () => void;
  onConfirm: () => Promise<void> | void;
}

export default function StageDeleteDialog({
  stage,
  isOpen,
  isDeleting = false,
  onClose,
  onConfirm,
}: StageDeleteDialogProps) {
  return (
    <ConfirmDialog
      open={isOpen && Boolean(stage)}
      onClose={onClose}
      onConfirm={() => void onConfirm()}
      title="Delete construction stage?"
      titleId="stage-delete-dialog-title"
      confirmLabel="Delete stage"
      confirmLoadingLabel="Deleting…"
      isConfirming={isDeleting}
      tone="danger"
      description={
        stage ? (
          <>
            <strong className="font-semibold text-foreground">
              Stage {stage.order} · {stage.name}
            </strong>{" "}
            will be soft deleted from the active construction schedule.
          </>
        ) : null
      }
    />
  );
}
