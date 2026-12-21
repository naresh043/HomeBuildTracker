import {
  Banknote,
  Check,
  CreditCard,
  Eye,
  FileText,
  Loader2,
  Pencil,
  RotateCcw,
  Smartphone,
  Trash2,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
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
}: PaymentCardProps) {
  const isGuest = useIsGuest();
  const verified = payment.verificationStatus === "VERIFIED";
  const isDeleted = payment.isDeleted;
  const hasTransaction =
    payment.method === "UPI" && Boolean(payment.transactionReference);
  const hasNotes = Boolean(payment.notes?.trim());

  return (
    <article
      className={cn(
        "flex h-full min-w-0 flex-col rounded-2xl border border-border bg-card p-4 shadow-card transition-all duration-150 hover:-translate-y-0.5 hover:shadow-card-hover sm:p-5",
        isDeleted && "border-destructive/30 bg-muted/35 opacity-80",
      )}
    >
      <div className="flex min-h-0 flex-1 flex-col">
        <div className="flex min-w-0 flex-wrap items-start justify-between gap-2.5 min-[360px]:flex-nowrap min-[360px]:gap-3">
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-medium text-muted-foreground">
              {payment.paymentNo} · {formatPaymentDate(payment.date)}
            </p>
            <p className="mt-1 truncate text-base font-semibold text-foreground">
              {getPaymentTypeLabel(payment.paymentType)}
            </p>
            <p className="mt-0.5 flex min-w-0 items-center gap-1.5 truncate text-xs text-muted-foreground sm:text-sm">
              <MethodIcon method={payment.method} />
              <span className="truncate">
                {getPaymentMethodLabel(payment.method)}
                {payment.method === "UPI" && payment.upiApp
                  ? ` · ${getUpiAppLabel(payment.upiApp)}`
                  : ""}
              </span>
            </p>
          </div>

          <div className="flex shrink-0 flex-col items-end gap-1.5">
            <p className="tabular-nums whitespace-nowrap text-lg font-bold tracking-tight text-foreground">
              {formatPaymentAmount(payment.amount)}
            </p>
            <Badge variant={verified ? "success" : "warning"}>
              {getVerificationStatusLabel(payment.verificationStatus)}
            </Badge>
            {isDeleted && <Badge variant="danger">Deleted</Badge>}
          </div>
        </div>

        <div className="mt-4 grid min-w-0 grid-cols-1 gap-x-4 gap-y-2 rounded-xl border border-border/70 bg-muted/30 p-3 text-xs sm:grid-cols-2">
          <p className="min-w-0 truncate text-muted-foreground">
            <span className="font-semibold text-foreground">Vendor:</span> {vendorName}
          </p>
          <p className="min-w-0 truncate text-muted-foreground">
            <span className="font-semibold text-foreground">Stage:</span> {stageName}
          </p>
          {hasTransaction && (
            <p className="min-w-0 truncate text-muted-foreground sm:col-span-2">
              <span className="font-semibold text-foreground">Ref:</span>{" "}
              {payment.transactionReference}
            </p>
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
