import { ConfirmDialog } from "@/components/ui/dialog";
import type { Payment } from "@/features/payments/payment.types";

interface PaymentDeleteDialogProps {
  payment: Payment | null;
  isDeleting: boolean;
  onClose: () => void;
  onConfirm: () => void | Promise<void>;
}

export default function PaymentDeleteDialog({
  payment,
  isDeleting,
  onClose,
  onConfirm,
}: PaymentDeleteDialogProps) {
  return (
    <ConfirmDialog
      open={Boolean(payment)}
      onClose={onClose}
      onConfirm={() => void onConfirm()}
      title={payment ? `Remove ${payment.paymentNo}?` : "Remove payment?"}
      titleId="payment-delete-title"
      confirmLabel="Remove payment"
      confirmLoadingLabel="Removing…"
      isConfirming={isDeleting}
      tone="danger"
      description={
        payment ? (
          <>
            <strong className="font-semibold text-foreground">
              {payment.paymentNo}
            </strong>{" "}
            will leave the active payments list. You can restore it anytime from deleted payments.
          </>
        ) : null
      }
    />
  );
}
