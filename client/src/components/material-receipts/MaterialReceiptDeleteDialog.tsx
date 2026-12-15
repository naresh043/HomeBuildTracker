import { ConfirmDialog } from "@/components/ui/dialog";
import type { MaterialReceipt } from "@/features/material-receipts/material-receipt.types";

interface Props {
  receipt: MaterialReceipt | null;
  isDeleting: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export default function MaterialReceiptDeleteDialog({
  receipt,
  isDeleting,
  onClose,
  onConfirm,
}: Props) {
  return (
    <ConfirmDialog
      open={Boolean(receipt)}
      onClose={onClose}
      onConfirm={onConfirm}
      title={receipt ? `Remove ${receipt.receiptNo}?` : "Remove receipt?"}
      titleId="material-receipt-delete-title"
      confirmLabel="Remove receipt"
      confirmLoadingLabel="Removing…"
      isConfirming={isDeleting}
      tone="danger"
      description={
        receipt ? (
          <>
            <strong className="font-semibold text-foreground">
              {receipt.receiptNo}
            </strong>{" "}
            will leave the active receipts list. You can restore it anytime from deleted receipts.
          </>
        ) : null
      }
    />
  );
}
