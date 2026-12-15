import { ConfirmDialog } from "@/components/ui/dialog";
import type { Vendor } from "@/features/vendors/vendor.types";

interface VendorDeleteDialogProps {
  open: boolean;
  vendor?: Vendor | null;
  isDeleting?: boolean;
  onClose: () => void;
  onConfirm: () => void | Promise<void>;
}

export default function VendorDeleteDialog({
  open,
  vendor,
  isDeleting = false,
  onClose,
  onConfirm,
}: VendorDeleteDialogProps) {
  return (
    <ConfirmDialog
      open={open && Boolean(vendor)}
      onClose={onClose}
      onConfirm={() => void onConfirm()}
      title="Delete vendor?"
      titleId="vendor-delete-dialog-title"
      confirmLabel="Delete vendor"
      confirmLoadingLabel="Deleting…"
      isConfirming={isDeleting}
      tone="danger"
      description={
        vendor ? (
          <>
            <strong className="font-semibold text-foreground">{vendor.name}</strong>{" "}
            will be marked inactive and hidden from the active directory. You can restore it anytime.
          </>
        ) : null
      }
    />
  );
}
