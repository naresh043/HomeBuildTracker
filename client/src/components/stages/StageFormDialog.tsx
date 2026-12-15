import StageForm from "@/components/stages/StageForm";
import { Dialog } from "@/components/ui/dialog";
import type { ConstructionStage } from "@/features/stages/stage.types";
import type {
  CreateStageFormValues,
  UpdateStageFormValues,
} from "@/features/stages/stage.schema";

interface StageFormDialogProps {
  isOpen: boolean;
  stage?: ConstructionStage | null;
  isSubmitting?: boolean;
  onClose: () => void;
  onSubmit: (
    values: CreateStageFormValues | UpdateStageFormValues,
  ) => Promise<void> | void;
}

export default function StageFormDialog({
  isOpen,
  stage = null,
  isSubmitting = false,
  onClose,
  onSubmit,
}: StageFormDialogProps) {
  const isEditing = Boolean(stage);

  return (
    <Dialog
      open={isOpen}
      onClose={onClose}
      title={isEditing ? "Edit construction stage" : "Add construction stage"}
      description={
        isEditing
          ? "Update the stage details, dates, and current status."
          : "Add a new stage to your construction plan."
      }
      titleId="stage-form-dialog-title"
      size="xl"
      preventClose={isSubmitting}
    >
      <StageForm
        stage={stage}
        isSubmitting={isSubmitting}
        onSubmit={onSubmit}
        onClose={onClose}
      />
    </Dialog>
  );
}
