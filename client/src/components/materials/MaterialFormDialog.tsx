import { Dialog } from "@/components/ui/dialog";
import type { CreateMaterialFormValues } from "@/features/materials/material.schema";
import type { Material } from "@/features/materials/material.types";
import MaterialForm from "./MaterialForm";

interface MaterialFormDialogProps {
  open: boolean;
  material?: Material | null;
  categories?: string[];
  isSubmitting?: boolean;
  onSubmit: (values: CreateMaterialFormValues) => void | Promise<void>;
  onClose: () => void;
}

export default function MaterialFormDialog({
  open,
  material = null,
  categories = [],
  isSubmitting = false,
  onSubmit,
  onClose,
}: MaterialFormDialogProps) {
  const isEditMode = Boolean(material);

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={isEditMode ? "Edit material" : "Add material"}
      description={
        isEditMode
          ? "Update the material name, category, or default measurement unit."
          : "Add a construction material to your catalog."
      }
      titleId="material-form-dialog-title"
      size="lg"
      preventClose={isSubmitting}
    >
      <MaterialForm
        material={material}
        categories={categories}
        isSubmitting={isSubmitting}
        onSubmit={onSubmit}
        onCancel={onClose}
      />
    </Dialog>
  );
}
