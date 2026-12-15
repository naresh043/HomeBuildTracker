import { ConfirmDialog } from "@/components/ui/dialog";
import type { Receipt } from "@/features/receipts/receipt.types";

export default function ReceiptDeleteDialog({
  receipt,
  isDeleting,
  onConfirm,
  onClose,
}: {
  receipt: Receipt | null;
  isDeleting: boolean;
  onConfirm: () => void;
  onClose: () => void;
}) {
  return (
    <ConfirmDialog
      open={Boolean(receipt)}
      onClose={onClose}
      onConfirm={onConfirm}
      title="Delete receipt?"
      titleId="receipt-delete-title"
      confirmLabel="Delete receipt"
      confirmLoadingLabel="Deleting…"
      isConfirming={isDeleting}
      tone="danger"
      description={
        receipt ? (
          <>
            <strong className="font-semibold text-foreground">
              {receipt.originalFileName}
            </strong>{" "}
            will move to deleted receipts. This does not delete its linked transaction.
          </>
        ) : null
      }
    />
  );
}
