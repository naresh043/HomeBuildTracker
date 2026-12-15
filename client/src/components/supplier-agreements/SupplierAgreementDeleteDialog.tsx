import { ConfirmDialog } from "@/components/ui/dialog";
import type { SupplierAgreement } from "@/features/supplier-agreements/supplier-agreement.types";

interface Props {
  agreement: SupplierAgreement | null;
  vendorName: string;
  isDeleting: boolean;
  onConfirm: () => void;
  onClose: () => void;
}

export default function SupplierAgreementDeleteDialog({
  agreement,
  vendorName,
  isDeleting,
  onConfirm,
  onClose,
}: Props) {
  return (
    <ConfirmDialog
      open={Boolean(agreement)}
      onClose={onClose}
      onConfirm={onConfirm}
      title="Archive this supplier agreement?"
      description={`The agreement with ${vendorName} will leave the active list and can be restored anytime from the archived view.`}
      confirmLabel="Archive agreement"
      confirmLoadingLabel="Archiving…"
      isConfirming={isDeleting}
      tone="danger"
    />
  );
}
