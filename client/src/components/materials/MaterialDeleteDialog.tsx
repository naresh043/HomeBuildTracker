import { ConfirmDialog } from "@/components/ui/dialog";
import type { Material } from "@/features/materials/material.types";

interface MaterialDeleteDialogProps {
  material?: Material | null;
  open: boolean;
  isDeleting?: boolean;
  onConfirm: () => void | Promise<void>;
  onClose: () => void;
}

export default function MaterialDeleteDialog({
  material = null,
  open,
  isDeleting = false,
  onConfirm,
  onClose,
}: MaterialDeleteDialogProps) {
  return (
    <ConfirmDialog
      open={open && Boolean(material)}
      onClose={onClose}
      onConfirm={() => void onConfirm()}
      title="Delete material?"
      titleId="material-delete-dialog-title"
      confirmLabel="Delete material"
      confirmLoadingLabel="Deleting…"
      isConfirming={isDeleting}
      tone="danger"
      description={
        material ? (
          <>
            This will move{" "}
            <strong className="font-semibold text-foreground">{material.name}</strong>{" "}
            to deleted materials. You can restore it later.
          </>
        ) : null
      }
    />
  );
}
