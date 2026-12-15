import { Dialog } from "@/components/ui/dialog";
import type { Material } from "@/features/materials/material.types";
import type { SupplierAgreementFormValues } from "@/features/supplier-agreements/supplier-agreement.schema";
import type { SupplierAgreement } from "@/features/supplier-agreements/supplier-agreement.types";
import type { Vendor } from "@/features/vendors/vendor.types";
import SupplierAgreementForm from "./SupplierAgreementForm";

interface Props {
  open: boolean;
  agreement: SupplierAgreement | null;
  vendors: Vendor[];
  materials: Material[];
  submitting: boolean;
  onClose: () => void;
  onSubmit: (values: SupplierAgreementFormValues) => void;
}

export default function SupplierAgreementFormDialog({
  open,
  agreement,
  vendors,
  materials,
  submitting,
  onClose,
  onSubmit,
}: Props) {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={agreement ? "Edit Supplier Agreement" : "Add Supplier Agreement"}
      description="Set the supplier, covered materials, advance amount, and agreement terms."
      titleId="supplier-agreement-form-title"
      size="xl"
      preventClose={submitting}
    >
      <SupplierAgreementForm
        key={agreement?.id ?? "new"}
        agreement={agreement}
        vendors={vendors}
        materials={materials}
        submitting={submitting}
        onSubmit={onSubmit}
        onCancel={onClose}
      />
    </Dialog>
  );
}
