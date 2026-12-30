import PaymentCard from "./PaymentCard";
import type {
  Payment,
  PaymentMethod,
  PaymentType,
  VerificationStatus,
} from "@/features/payments/payment.types";
import { MotionCardItem, MotionGrid } from "@/lib/motion";

interface PaymentListProps {
  payments: Payment[];
  vendorNames: Map<string, string>;
  stageNames: Map<string, string>;
  verifyingId?: string;
  restoringId?: string;
  onDetails: (payment: Payment) => void;
  onEdit: (payment: Payment) => void;
  onVerify: (payment: Payment) => void;
  onDelete: (payment: Payment) => void;
  onRestore: (payment: Payment) => void;
  onFilterType?: (type: PaymentType) => void;
  onFilterMethod?: (method: PaymentMethod) => void;
  onFilterVerification?: (status: VerificationStatus) => void;
}

export default function PaymentList({
  payments,
  vendorNames,
  stageNames,
  verifyingId,
  restoringId,
  onDetails,
  onEdit,
  onVerify,
  onDelete,
  onRestore,
  onFilterType,
  onFilterMethod,
  onFilterVerification,
}: PaymentListProps) {
  if (!payments.length) return null;

  return (
    <MotionGrid className="grid grid-cols-1 gap-3 lg:grid-cols-2">
      {payments.map((payment) => (
        <MotionCardItem key={payment.id}>
          <PaymentCard
            payment={payment}
            vendorName={
              payment.paidToVendorId
                ? (vendorNames.get(payment.paidToVendorId) ?? "Vendor unavailable")
                : "No vendor"
            }
            stageName={
              payment.stageId
                ? (stageNames.get(payment.stageId) ?? "Stage unavailable")
                : "No stage"
            }
            isVerifying={verifyingId === payment.id}
            isRestoring={restoringId === payment.id}
            onDetails={onDetails}
            onEdit={onEdit}
            onVerify={onVerify}
            onDelete={onDelete}
            onRestore={onRestore}
            onFilterType={onFilterType}
            onFilterMethod={onFilterMethod}
            onFilterVerification={onFilterVerification}
          />
        </MotionCardItem>
      ))}
    </MotionGrid>
  );
}
