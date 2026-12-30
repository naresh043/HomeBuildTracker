import {
  Check,
  Eye,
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
import { useIsGuest } from "@/features/auth/useIsGuest";
import type {
  MaterialReceipt,
  MaterialReceiptVerificationStatus,
} from "@/features/material-receipts/material-receipt.types";
import {
  formatReceiptCurrency,
  formatReceiptDate,
  formatReceiptUnit,
  VERIFICATION_STATUS_LABELS,
} from "@/features/material-receipts/material-receipt.utils";
import { cn } from "@/lib/utils";

interface MaterialReceiptCardProps {
  receipt: MaterialReceipt;
  vendorName: string;
  materialName: string;
  stageName: string;
  isVerifying?: boolean;
  isRestoring?: boolean;
  onDetails: (receipt: MaterialReceipt) => void;
  onEdit: (receipt: MaterialReceipt) => void;
  onVerify: (receipt: MaterialReceipt) => void;
  onDelete: (receipt: MaterialReceipt) => void;
  onRestore: (receipt: MaterialReceipt) => void;
  onFilterVerification?: (status: MaterialReceiptVerificationStatus) => void;
}

export default function MaterialReceiptCard({
  receipt,
  vendorName,
  materialName,
  stageName,
  isVerifying = false,
  isRestoring = false,
  onDetails,
  onEdit,
  onVerify,
  onDelete,
  onRestore,
  onFilterVerification,
}: MaterialReceiptCardProps) {
  const isGuest = useIsGuest();
  const verified = receipt.verificationStatus === "VERIFIED";

  const handleCardClick = (event: React.MouseEvent<HTMLElement>) => {
    if ((event.target as HTMLElement).closest("button, a")) return;
    onDetails(receipt);
  };

  const handleCardKeyDown = (event: React.KeyboardEvent<HTMLElement>) => {
    if (event.target !== event.currentTarget) return;
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onDetails(receipt);
    }
  };

  return (
    <article
      role="button"
      tabIndex={0}
      aria-label={`Open details for ${receipt.receiptNo}`}
      onClick={handleCardClick}
      onKeyDown={handleCardKeyDown}
      className={cn(
        "flex h-full min-w-0 cursor-pointer flex-col rounded-2xl border border-border bg-card p-4 shadow-card transition-all duration-150 hover:-translate-y-0.5 hover:border-primary/35 hover:shadow-card-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:p-5",
        receipt.isDeleted && "border-destructive/30 bg-muted/35 opacity-80",
      )}
    >
      <div className="flex min-w-0 flex-wrap items-start justify-between gap-2.5 min-[460px]:flex-nowrap sm:gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex min-w-0 items-center gap-1">
            <p className="min-w-0 break-words text-xs font-medium text-muted-foreground sm:truncate">
              {receipt.receiptNo} · {formatReceiptDate(receipt.date)}
            </p>
            <CopyButton value={receipt.receiptNo} label="receipt number" />
          </div>
          <h2 className="mt-1 line-clamp-2 break-words text-base font-semibold leading-snug text-foreground">
            <Link
              to={`/materials?open=${encodeURIComponent(receipt.materialId)}`}
              className="hover:text-brand hover:underline"
            >
              {materialName}
            </Link>
          </h2>
          <p className="mt-0.5 break-words text-sm text-muted-foreground">
            <Link
              to={`/vendors?open=${encodeURIComponent(receipt.vendorId)}`}
              className="hover:text-brand hover:underline"
            >
              {vendorName}
            </Link>
          </p>
        </div>

        <div className="flex shrink-0 flex-row flex-wrap items-center gap-1.5 min-[460px]:flex-col min-[460px]:items-end">
          {onFilterVerification ? (
            <button
              type="button"
              onClick={() => onFilterVerification(receipt.verificationStatus)}
              title={`Filter by ${VERIFICATION_STATUS_LABELS[receipt.verificationStatus]}`}
              className="rounded-full transition-opacity hover:opacity-80"
            >
              <Badge variant={verified ? "success" : "warning"}>
                {VERIFICATION_STATUS_LABELS[receipt.verificationStatus]}
              </Badge>
            </button>
          ) : (
            <Badge variant={verified ? "success" : "warning"}>
              {VERIFICATION_STATUS_LABELS[receipt.verificationStatus]}
            </Badge>
          )}
          {receipt.receiptId ? (
            <Link
              to={`/receipts?open=${encodeURIComponent(receipt.receiptId)}`}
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
            !receipt.isDeleted && (
              <Link
                to="/receipts?action=new"
                className="inline-flex items-center gap-1 rounded-full border border-dashed border-border px-2 py-0.5 text-[11px] font-medium text-muted-foreground transition-colors hover:border-brand/50 hover:text-brand"
              >
                <Upload className="h-2.5 w-2.5" aria-hidden="true" />
                Add bill
              </Link>
            )
          )}
          {receipt.isDeleted && <Badge variant="danger">Deleted</Badge>}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border/70 bg-muted/35 px-3 py-2.5 sm:px-3.5">
        <div className="min-w-0 flex-1">
          <p className="break-words text-xs text-muted-foreground">
            {receipt.quantity} {formatReceiptUnit(receipt.unit)} ·{" "}
            {formatReceiptCurrency(receipt.unitPrice)} / unit
          </p>
          <p className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 break-words text-xs font-medium text-foreground">
            <Link
              to={`/construction?open=${encodeURIComponent(receipt.stageId)}`}
              className="text-brand hover:underline"
            >
              {stageName}
            </Link>
            {receipt.agreementId && (
              <Link
                to={`/supplier-agreements?open=${encodeURIComponent(receipt.agreementId)}`}
                className="text-xs font-medium text-muted-foreground hover:text-brand hover:underline"
              >
                · Agreement
              </Link>
            )}
          </p>
        </div>
        <p className="tabular-nums shrink-0 text-base font-bold tracking-tight text-foreground min-[360px]:text-lg">
          {formatReceiptCurrency(receipt.totalAmount)}
        </p>
      </div>

      <div className="mt-auto pt-4">
        <div className="flex items-center justify-between gap-2 border-t border-border pt-3">
          <button
            type="button"
            aria-label={`View ${receipt.receiptNo}`}
            onClick={() => onDetails(receipt)}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground sm:min-h-9"
          >
            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
            Details
          </button>

          {isGuest ? null : receipt.isDeleted ? (
            <button
              type="button"
              aria-label={`Restore ${receipt.receiptNo}`}
              disabled={isRestoring}
              onClick={() => onRestore(receipt)}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-lg px-3 text-xs font-semibold text-success-foreground transition-colors hover:bg-success-soft disabled:opacity-50 sm:min-h-9"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              {isRestoring ? "Restoring…" : "Restore"}
            </button>
          ) : (
            <div className="flex items-center gap-1">
              <button
                type="button"
                aria-label={`Edit ${receipt.receiptNo}`}
                title="Edit"
                onClick={() => onEdit(receipt)}
                className="flex h-10 w-10 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground sm:h-9 sm:w-9"
              >
                <Pencil className="h-4 w-4" aria-hidden="true" />
              </button>
              {!verified && (
                <button
                  type="button"
                  aria-label={`Verify ${receipt.receiptNo}`}
                  title="Verify receipt"
                  disabled={isVerifying}
                  onClick={() => onVerify(receipt)}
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
                aria-label={`Delete ${receipt.receiptNo}`}
                title="Delete"
                onClick={() => onDelete(receipt)}
                className="flex h-10 w-10 items-center justify-center rounded-lg text-destructive transition-colors hover:bg-destructive-soft sm:h-9 sm:w-9"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
