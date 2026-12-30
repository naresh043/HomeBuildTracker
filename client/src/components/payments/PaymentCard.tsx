import {
  Banknote,
  Check,
  CreditCard,
  Eye,
  FileText,
  Link2,
  Loader2,
  Pencil,
  RotateCcw,
  Smartphone,
  Trash2,
  Upload,
} from "lucide-react";
import { Link } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { CopyButton } from "@/components/ui/copy-button";
import { useIsGuest } from "@/features/auth/useIsGuest";
import type {
  Payment,
  PaymentMethod,
  PaymentType,
  VerificationStatus,
} from "@/features/payments/payment.types";
import {
  formatPaymentAmount,
  formatPaymentDate,
  getPaymentMethodLabel,
  getPaymentTypeLabel,
  getUpiAppLabel,
  getVerificationStatusLabel,
} from "@/features/payments/payment.utils";
import { cn } from "@/lib/utils";

interface PaymentCardProps {
  payment: Payment;
  vendorName: string;
  stageName: string;
  isVerifying?: boolean;
  isRestoring?: boolean;
  onDetails: (payment: Payment) => void;
  onEdit: (payment: Payment) => void;
  onVerify: (payment: Payment) => void;
  onDelete: (payment: Payment) => void;
  onRestore: (payment: Payment) => void;
  onFilterType?: (type: PaymentType) => void;
  onFilterMethod?: (method: PaymentMethod) => void;
  onFilterVerification?: (status: VerificationStatus) => void;
}

function MethodIcon({ method }: { method: Payment["method"] }) {
  const className = "h-3.5 w-3.5 shrink-0 text-muted-foreground";
  switch (method) {
    case "CASH":
      return <Banknote className={className} aria-hidden="true" />;
    case "UPI":
      return <Smartphone className={className} aria-hidden="true" />;
    case "BANK":
      return <CreditCard className={className} aria-hidden="true" />;
    case "CHEQUE":
    case "OTHER":
      return <FileText className={className} aria-hidden="true" />;
    default:
      return null;
  }
}

export default function PaymentCard({
  payment,
  vendorName,
  stageName,
  isVerifying = false,
  isRestoring = false,
  onDetails,
  onEdit,
  onVerify,
  onDelete,
  onRestore,
  onFilterType,
  onFilterMethod,
  onFilterVerification,
}: PaymentCardProps) {
  const isGuest = useIsGuest();
  const verified = payment.verificationStatus === "VERIFIED";
  const isDeleted = payment.isDeleted;
  const hasTransaction =
    payment.method !== "CASH" && Boolean(payment.transactionReference?.trim());
  const hasNotes = Boolean(payment.notes?.trim());

  const handleCardClick = (event: React.MouseEvent<HTMLElement>) => {
    if ((event.target as HTMLElement).closest("button, a")) return;
    onDetails(payment);
  };

  const handleCardKeyDown = (event: React.KeyboardEvent<HTMLElement>) => {
    if (event.target !== event.currentTarget) return;
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onDetails(payment);
    }
  };

  return (
    <article
      role="button"
      tabIndex={0}
      aria-label={`Open details for ${payment.paymentNo}`}
      onClick={handleCardClick}
      onKeyDown={handleCardKeyDown}
      className={cn(
        "flex h-full min-w-0 cursor-pointer flex-col rounded-2xl border border-border bg-card p-4 shadow-card transition-all duration-150 hover:-translate-y-0.5 hover:border-primary/35 hover:shadow-card-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:p-5",
        isDeleted && "border-destructive/30 bg-muted/35 opacity-80",
      )}
    >
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex min-w-0 flex-wrap items-start justify-between gap-2.5 min-[460px]:flex-nowrap sm:gap-3">
          <div className="min-w-0 flex-1">
            <div className="flex min-w-0 items-center gap-1">
              <p className="min-w-0 break-words text-xs font-medium text-muted-foreground sm:truncate">
                {payment.paymentNo} · {formatPaymentDate(payment.date)}
              </p>
              <CopyButton value={payment.paymentNo} label="payment number" />
            </div>
            {onFilterType ? (
              <button
                type="button"
                onClick={() => onFilterType(payment.paymentType)}
                className="mt-1 max-w-full break-words text-left text-base font-semibold leading-snug text-foreground transition-colors hover:text-brand hover:underline"
                title={`Filter by ${getPaymentTypeLabel(payment.paymentType)}`}
              >
                {getPaymentTypeLabel(payment.paymentType)}
              </button>
            ) : (
              <p className="mt-1 break-words text-base font-semibold leading-snug text-foreground">
                {getPaymentTypeLabel(payment.paymentType)}
              </p>
            )}
            <p className="mt-0.5 flex min-w-0 items-center gap-1.5 text-xs text-muted-foreground sm:text-sm">
              <MethodIcon method={payment.method} />
              {onFilterMethod ? (
                <button
                  type="button"
                  onClick={() => onFilterMethod(payment.method)}
                  className="min-w-0 break-words text-left transition-colors hover:text-foreground hover:underline"
                  title={`Filter by ${getPaymentMethodLabel(payment.method)}`}
                >
                  {getPaymentMethodLabel(payment.method)}
                  {payment.method === "UPI" && payment.upiApp
                    ? ` · ${getUpiAppLabel(payment.upiApp)}`
                    : ""}
                </button>
              ) : (
                <span className="min-w-0 break-words">
                  {getPaymentMethodLabel(payment.method)}
                  {payment.method === "UPI" && payment.upiApp
                    ? ` · ${getUpiAppLabel(payment.upiApp)}`
                    : ""}
                </span>
              )}
            </p>
          </div>

          <div className="flex w-full shrink-0 flex-row flex-wrap items-center justify-between gap-2 border-t border-border/60 pt-2.5 min-[460px]:w-auto min-[460px]:flex-col min-[460px]:items-end min-[460px]:gap-1.5 min-[460px]:border-t-0 min-[460px]:pt-0">
            <p className="tabular-nums text-base font-bold tracking-tight text-foreground min-[360px]:text-lg">
              {formatPaymentAmount(payment.amount)}
            </p>
            <div className="flex flex-wrap items-center justify-end gap-1.5 min-[460px]:flex-col min-[460px]:items-end">
              {onFilterVerification ? (
                <button
                  type="button"
                  onClick={() => onFilterVerification(payment.verificationStatus)}
                  title={`Filter by ${getVerificationStatusLabel(payment.verificationStatus)}`}
                  className="rounded-full transition-opacity hover:opacity-80"
                >
                  <Badge variant={verified ? "success" : "warning"}>
                    {getVerificationStatusLabel(payment.verificationStatus)}
                  </Badge>
                </button>
              ) : (
                <Badge variant={verified ? "success" : "warning"}>
                  {getVerificationStatusLabel(payment.verificationStatus)}
                </Badge>
              )}
              {payment.receiptId ? (
                <Link
                  to={`/receipts?open=${encodeURIComponent(payment.receiptId)}`}
                  className="transition-opacity hover:opacity-80"
                >
                  <Badge
                    variant="brand"
                    icon={<Link2 className="h-3 w-3 shrink-0" aria-hidden="true" />}
                  >
                    Receipt
                  </Badge>
                </Link>
              ) : (
                !isGuest &&
                !isDeleted && (
                  <Link
                    to="/receipts?action=new"
                    className="inline-flex items-center gap-1 rounded-full border border-dashed border-border px-2 py-0.5 text-[11px] font-medium text-muted-foreground transition-colors hover:border-brand/50 hover:text-brand"
                  >
                    <Upload className="h-2.5 w-2.5" aria-hidden="true" />
                    Add receipt
                  </Link>
                )
              )}
              {isDeleted && <Badge variant="danger">Deleted</Badge>}
            </div>
          </div>
        </div>

        <div className="mt-4 grid min-w-0 grid-cols-1 gap-x-4 gap-y-2 rounded-xl border border-border/70 bg-muted/30 p-3 text-xs sm:grid-cols-2">
          <p className="min-w-0 break-words text-muted-foreground">
            <span className="font-semibold text-foreground">Vendor:</span>{" "}
            {payment.paidToVendorId ? (
              <Link
                to={`/vendors?open=${encodeURIComponent(payment.paidToVendorId)}`}
                className="text-brand hover:underline"
              >
                {vendorName}
              </Link>
            ) : (
              vendorName
            )}
          </p>
          <p className="min-w-0 break-words text-muted-foreground">
            <span className="font-semibold text-foreground">Stage:</span>{" "}
            {payment.stageId ? (
              <Link
                to={`/construction?open=${encodeURIComponent(payment.stageId)}`}
                className="text-brand hover:underline"
              >
                {stageName}
              </Link>
            ) : (
              stageName
            )}
          </p>
          {hasTransaction && (
            <div className="flex min-w-0 items-center gap-1 text-muted-foreground sm:col-span-2">
              <p className="min-w-0 break-all sm:truncate">
                <span className="font-semibold text-foreground">Ref:</span>{" "}
                {payment.transactionReference}
              </p>
              <CopyButton
                value={payment.transactionReference ?? ""}
                label="transaction reference"
              />
            </div>
          )}
        </div>

        <div className="mt-3 min-h-[38px] text-xs text-muted-foreground">
          {hasNotes && <p className="line-clamp-2">{payment.notes}</p>}
        </div>
      </div>

      <div className="mt-auto flex items-center justify-between gap-2 border-t border-border pt-3">
        <button
          type="button"
          aria-label={`View ${payment.paymentNo}`}
          onClick={() => onDetails(payment)}
          className="inline-flex min-h-10 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground sm:min-h-9"
        >
          <Eye className="h-3.5 w-3.5" aria-hidden="true" />
          Details
        </button>

        {isGuest ? null : isDeleted ? (
          <button
            type="button"
            aria-label={`Restore ${payment.paymentNo}`}
            disabled={isRestoring}
            onClick={() => onRestore(payment)}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-lg px-3 text-xs font-semibold text-success-foreground transition-colors hover:bg-success-soft disabled:opacity-50 sm:min-h-9"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            {isRestoring ? "Restoring…" : "Restore"}
          </button>
        ) : (
          <div className="flex items-center gap-1">
            <button
              type="button"
              aria-label={`Edit ${payment.paymentNo}`}
              title="Edit"
              onClick={() => onEdit(payment)}
              className="flex h-10 w-10 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground sm:h-9 sm:w-9"
            >
              <Pencil className="h-4 w-4" aria-hidden="true" />
            </button>
            {!verified && (
              <button
                type="button"
                aria-label={`Verify ${payment.paymentNo}`}
                title="Verify payment"
                disabled={isVerifying}
                onClick={() => onVerify(payment)}
                className="flex h-10 w-10 items-center justify-center rounded-lg text-success transition-colors hover:bg-success-soft disabled:opacity-50 sm:h-9 sm:w-9"
              >
                {isVerifying ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                ) : (
                  <Check className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            )}
            <button
              type="button"
              aria-label={`Delete ${payment.paymentNo}`}
              title="Delete"
              onClick={() => onDelete(payment)}
              className="flex h-10 w-10 items-center justify-center rounded-lg text-destructive transition-colors hover:bg-destructive-soft sm:h-9 sm:w-9"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    </article>
  );
}
