import { Check, Loader2, Pencil, RotateCcw, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Dialog } from "@/components/ui/dialog";
import { useIsGuest } from "@/features/auth/useIsGuest";
import type { Payment } from "@/features/payments/payment.types";
import {
  formatPaymentAmount,
  formatPaymentDate,
  getPaymentMethodLabel,
  getPaymentTypeLabel,
  getUpiAppLabel,
  getVerificationStatusLabel,
} from "@/features/payments/payment.utils";

interface Props {
  payment: Payment | null;
  currentUserId: string;
  currentUserName: string;
  vendorName: string;
  stageName: string;
  contractLabel?: string;
  agreementLabel?: string;
  isVerifying: boolean;
  isRestoring: boolean;
  onClose: () => void;
  onEdit: (payment: Payment) => void;
  onVerify: (payment: Payment) => void;
  onDelete: (payment: Payment) => void;
  onRestore: (payment: Payment) => void;
}

function Detail({ label, value }: { label: string; value?: string | null }) {
  if (!value) return null;
  return (
    <div className="min-w-0 rounded-xl bg-muted/40 p-3">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="mt-1 break-words text-sm font-medium text-foreground">
        {value}
      </dd>
    </div>
  );
}

export default function PaymentDetailsDialog({
  payment,
  currentUserId,
  currentUserName,
  vendorName,
  stageName,
  contractLabel,
  agreementLabel,
  isVerifying,
  isRestoring,
  onClose,
  onEdit,
  onVerify,
  onDelete,
  onRestore,
}: Props) {
  const isGuest = useIsGuest();
  const paidBy = payment
    ? payment.paidByUserId === currentUserId
      ? currentUserName
      : payment.paidByUserId
        ? "Household member"
        : undefined
    : undefined;
  const createdBy = payment
    ? payment.createdBy === currentUserId
      ? "You"
      : payment.createdBy
        ? "Household member"
        : undefined
    : undefined;

  return (
    <Dialog
      open={Boolean(payment)}
      onClose={onClose}
      title={payment?.paymentNo ?? "Payment details"}
      description={payment?.isDeleted ? "Deleted payment record" : "Payment record"}
      titleId="payment-detail-title"
      size="lg"
      footer={
        payment ? (
          <>
            <button
              type="button"
              onClick={onClose}
              className="min-h-11 rounded-xl border border-border bg-card px-4 text-sm font-medium hover:bg-muted sm:min-h-10"
            >
              Close
            </button>
            {isGuest ? null : payment.isDeleted ? (
              <button
                type="button"
                disabled={isRestoring}
                onClick={() => onRestore(payment)}
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-medium text-primary-foreground disabled:opacity-50 sm:min-h-10"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                {isRestoring ? "Restoring…" : "Restore"}
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => onEdit(payment)}
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-border bg-card px-4 text-sm font-medium hover:bg-muted sm:min-h-10"
                >
                  <Pencil className="h-4 w-4" aria-hidden="true" />
                  Edit
                </button>
                {payment.verificationStatus !== "VERIFIED" && (
                  <button
                    type="button"
                    disabled={isVerifying}
                    onClick={() => onVerify(payment)}
                    className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-success-soft px-4 text-sm font-medium text-success-foreground disabled:opacity-50 sm:min-h-10"
                  >
                    {isVerifying ? (
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    ) : (
                      <Check className="h-4 w-4" aria-hidden="true" />
                    )}
                    Verify
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => onDelete(payment)}
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-destructive/25 bg-destructive-soft px-4 text-sm font-medium text-destructive hover:bg-destructive/15 sm:min-h-10"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                  Delete
                </button>
              </>
            )}
          </>
        ) : undefined
      }
    >
      {payment && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center gap-2">
            <Badge
              variant={
                payment.verificationStatus === "VERIFIED" ? "success" : "warning"
              }
            >
              {getVerificationStatusLabel(payment.verificationStatus)}
            </Badge>
            {payment.isDeleted && <Badge variant="danger">Deleted</Badge>}
            {payment.receiptId && <Badge variant="brand">Receipt linked</Badge>}
          </div>

          <p className="tabular-nums text-2xl font-bold tracking-tight text-foreground">
            {formatPaymentAmount(payment.amount)}
          </p>

          <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Detail label="Date" value={formatPaymentDate(payment.date)} />
            <Detail label="Payment type" value={getPaymentTypeLabel(payment.paymentType)} />
            <Detail label="Method" value={getPaymentMethodLabel(payment.method)} />
            <Detail label="Paid by" value={paidBy} />
            <Detail label="Vendor" value={payment.paidToVendorId ? vendorName : undefined} />
            <Detail label="Construction stage" value={payment.stageId ? stageName : undefined} />
            {payment.method === "UPI" && payment.upiApp && (
              <Detail label="UPI app" value={getUpiAppLabel(payment.upiApp)} />
            )}
            {payment.method === "UPI" && (
              <Detail label="Transaction reference" value={payment.transactionReference} />
            )}
            {payment.relatedContractId && (
              <Detail label="Contract" value={contractLabel || "Contract linked"} />
            )}
            {payment.relatedSupplierAgreementId && (
              <Detail
                label="Supplier agreement"
                value={agreementLabel || "Supplier agreement linked"}
              />
            )}
          </dl>

          {payment.notes && (
            <div>
              <h3 className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                Notes
              </h3>
              <p className="mt-1.5 whitespace-pre-wrap break-words rounded-xl bg-muted/40 p-3 text-sm text-foreground">
                {payment.notes}
              </p>
            </div>
          )}

          <dl className="grid grid-cols-1 gap-3 border-t border-border pt-3 sm:grid-cols-3">
            <Detail label="Created by" value={createdBy} />
            <Detail
              label="Created"
              value={
                payment.createdAt
                  ? new Date(payment.createdAt).toLocaleString()
                  : undefined
              }
            />
            <Detail
              label="Last updated"
              value={
                payment.updatedAt
                  ? new Date(payment.updatedAt).toLocaleString()
                  : undefined
              }
            />
          </dl>
        </div>
      )}
    </Dialog>
  );
}
