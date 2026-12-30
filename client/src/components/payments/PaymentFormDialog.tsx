import { Dialog } from "@/components/ui/dialog";
import type { Contract } from "@/features/contracts/contract.types";
import type { Payment } from "@/features/payments/payment.types";
import type { PaymentFormValues } from "@/features/payments/payment.schema";
import type { SupplierAgreement } from "@/features/supplier-agreements/supplier-agreement.types";
import PaymentForm from "./PaymentForm";

interface PaymentOption {
  id: string;
  name: string;
  status?: string;
  isDeleted?: boolean;
}

interface PaymentFormDialogProps {
  open: boolean;
  payment: Payment | null;
  vendors: PaymentOption[];
  stages: PaymentOption[];
  contracts?: Contract[];
  supplierAgreements?: SupplierAgreement[];
  vendorNames?: Map<string, string>;
  currentUserId: string;
  prefill?: Partial<PaymentFormValues>;
  optionsLoading: boolean;
  optionsError?: string;
  isSubmitting: boolean;
  onSubmit: (values: PaymentFormValues) => void | Promise<void>;
  onClose: () => void;
}

export default function PaymentFormDialog({
  open,
  payment,
  vendors,
  stages,
  contracts,
  supplierAgreements,
  vendorNames,
  currentUserId,
  prefill,
  optionsLoading,
  optionsError,
  isSubmitting,
  onSubmit,
  onClose,
}: PaymentFormDialogProps) {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={payment ? `Edit ${payment.paymentNo}` : "Record payment"}
      description="Enter payment details, payment method, and any linked contract or agreement."
      titleId="payment-form-title"
      size="xl"
      preventClose={isSubmitting}
    >
      <PaymentForm
        payment={payment}
        vendors={vendors}
        stages={stages}
        contracts={contracts}
        supplierAgreements={supplierAgreements}
        vendorNames={vendorNames}
        currentUserId={currentUserId}
        prefill={prefill}
        isSubmitting={isSubmitting}
        optionsLoading={optionsLoading}
        optionsError={optionsError}
        onCancel={onClose}
        onSubmit={onSubmit}
      />
    </Dialog>
  );
}
