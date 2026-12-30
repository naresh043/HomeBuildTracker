import { Dialog } from "@/components/ui/dialog";
import type { Material } from "@/features/materials/material.types";
import type { MaterialReceipt } from "@/features/material-receipts/material-receipt.types";
import type { MaterialReceiptFormValues } from "@/features/material-receipts/material-receipt.schema";
import type { ConstructionStage } from "@/features/stages/stage.types";
import type { SupplierAgreement } from "@/features/supplier-agreements/supplier-agreement.types";
import type { Vendor } from "@/features/vendors/vendor.types";
import MaterialReceiptForm from "./MaterialReceiptForm";

interface MaterialReceiptFormDialogProps {
  open: boolean;
  receipt?: MaterialReceipt | null;
  prefill?: Partial<MaterialReceiptFormValues>;
  vendors: Vendor[];
  materials: Material[];
  stages: ConstructionStage[];
  agreements?: SupplierAgreement[];
  optionsLoading: boolean;
  optionsError?: string;
  isSubmitting: boolean;
  onSubmit: (values: MaterialReceiptFormValues) => void | Promise<void>;
  onClose: () => void;
}

export default function MaterialReceiptFormDialog({
  open,
  receipt = null,
  prefill,
  vendors,
  materials,
  stages,
  agreements = [],
  optionsLoading,
  optionsError,
  isSubmitting,
  onSubmit,
  onClose,
}: MaterialReceiptFormDialogProps) {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={receipt ? `Edit ${receipt.receiptNo}` : "Record material receipt"}
      description="Record materials delivered to site. Payments are tracked separately."
      titleId="material-receipt-form-title"
      size="xl"
      preventClose={isSubmitting}
    >
      <MaterialReceiptForm
        receipt={receipt}
        prefill={prefill}
        vendors={vendors}
        materials={materials}
        stages={stages}
        agreements={agreements}
        optionsLoading={optionsLoading}
        optionsError={optionsError}
        isSubmitting={isSubmitting}
        onSubmit={onSubmit}
        onCancel={onClose}
      />
    </Dialog>
  );
}
