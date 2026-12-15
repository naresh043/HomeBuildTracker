import { Dialog } from "@/components/ui/dialog";
import type { CreateVendorFormValues } from "@/features/vendors/vendor.schema";
import type { Vendor } from "@/features/vendors/vendor.types";
import VendorForm from "./VendorForm";

interface VendorFormDialogProps {
  open: boolean;
  vendor?: Vendor | null;
  isSubmitting?: boolean;
  onClose: () => void;
  onSubmit: (values: CreateVendorFormValues) => void | Promise<void>;
}

export default function VendorFormDialog({
  open,
  vendor,
  isSubmitting = false,
  onClose,
  onSubmit,
}: VendorFormDialogProps) {
  const isEditMode = Boolean(vendor);

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={isEditMode ? "Edit vendor" : "Add vendor"}
      description={
        isEditMode
          ? "Update the vendor's contact information and notes."
          : "Create a vendor record for contractors, suppliers, or services."
      }
      titleId="vendor-form-dialog-title"
      size="lg"
      preventClose={isSubmitting}
    >
      <VendorForm
        vendor={vendor}
        isSubmitting={isSubmitting}
        onSubmit={onSubmit}
        onCancel={onClose}
      />
    </Dialog>
  );
}
