import {
  ArrowRight,
  Check,
  Link2,
  Loader2,
  Pencil,
  RotateCcw,
  Trash2,
  Upload,
} from "lucide-react";
import { Link } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { CopyButton } from "@/components/ui/copy-button";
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

function Detail({
  label,
  value,
  to,
  onNavigate,
  copyable,
}: {
  label: string;
  value?: string | null;
  to?: string;
  onNavigate?: () => void;
  copyable?: boolean;
}) {
  if (!value) return null;
  return (
    <div className="min-w-0 rounded-xl bg-muted/40 p-3">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="mt-1 flex min-w-0 items-center gap-1.5 break-all text-sm font-medium text-foreground">
        {to ? (
          <Link
            to={to}
            onClick={onNavigate}
            className="inline-flex min-w-0 items-center gap-1 text-brand hover:underline"
          >
            <span className="break-words">{value}</span>
            <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          </Link>
        ) : (
          <span className="min-w-0 break-words">{value}</span>
        )}
        {copyable && <CopyButton value={value} label={label.toLowerCase()} />}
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
            {payment.receiptId ? (
              <Link
                to={`/receipts?open=${encodeURIComponent(payment.receiptId)}`}
                onClick={onClose}
                className="transition-opacity hover:opacity-80"
              >
                <Badge
                  variant="brand"
                  icon={<Link2 className="h-3 w-3 shrink-0" aria-hidden="true" />}
                >
                  Receipt linked
                </Badge>
              </Link>
            ) : (
              !isGuest &&
              !payment.isDeleted && (
                <Link
                  to="/receipts?action=new"
                  onClick={onClose}
                  className="inline-flex items-center gap-1 rounded-full border border-dashed border-border px-2.5 py-0.5 text-xs font-medium text-muted-foreground transition-colors hover:border-brand/50 hover:text-brand"
                >
                  <Upload className="h-3 w-3" aria-hidden="true" />
                  Upload / Link receipt
                </Link>
              )
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <p className="tabular-nums text-2xl font-bold tracking-tight text-foreground">
              {formatPaymentAmount(payment.amount)}
            </p>
            <span className="inline-flex items-center gap-1 rounded-lg bg-muted/60 px-2 py-0.5 text-xs font-medium text-muted-foreground">
              {payment.paymentNo}
              <CopyButton value={payment.paymentNo} label="payment number" />
            </span>
          </div>

          <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Detail label="Date" value={formatPaymentDate(payment.date)} />
            <Detail label="Payment type" value={getPaymentTypeLabel(payment.paymentType)} />
            <Detail label="Method" value={getPaymentMethodLabel(payment.method)} />
            <Detail label="Paid by" value={paidBy} />
            <Detail
              label="Vendor"
              value={payment.paidToVendorId ? vendorName : undefined}
              to={
                payment.paidToVendorId
                  ? `/vendors?open=${encodeURIComponent(payment.paidToVendorId)}`
                  : undefined
              }
              onNavigate={onClose}
            />
            <Detail
              label="Construction stage"
              value={payment.stageId ? stageName : undefined}
              to={
                payment.stageId
                  ? `/construction?open=${encodeURIComponent(payment.stageId)}`
                  : undefined
              }
              onNavigate={onClose}
            />
            {payment.method === "UPI" && payment.upiApp && (
              <Detail label="UPI app" value={getUpiAppLabel(payment.upiApp)} />
            )}
            {payment.method !== "CASH" && payment.transactionReference && (
              <Detail
                label="Transaction reference"
                value={payment.transactionReference}
                copyable
              />
            )}
            {payment.relatedContractId && (
              <Detail
                label="Contract"
                value={contractLabel || "Contract linked"}
                to={`/contracts?open=${encodeURIComponent(payment.relatedContractId)}`}
                onNavigate={onClose}
              />
            )}
            {payment.relatedSupplierAgreementId && (
              <Detail
                label="Supplier agreement"
                value={agreementLabel || "Supplier agreement linked"}
                to={`/supplier-agreements?open=${encodeURIComponent(payment.relatedSupplierAgreementId)}`}
                onNavigate={onClose}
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

          <dl className="grid grid-cols-1 gap-3 border-t border-border pt-3 sm:grid-cols-2">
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
