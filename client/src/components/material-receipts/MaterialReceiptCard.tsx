import { Check, Eye, Loader2, Pencil, RotateCcw, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useIsGuest } from "@/features/auth/useIsGuest";
import type { MaterialReceipt } from "@/features/material-receipts/material-receipt.types";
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
}: MaterialReceiptCardProps) {
  const isGuest = useIsGuest();
  const verified = receipt.verificationStatus === "VERIFIED";

  return (
    <article
      className={cn(
        "flex h-full min-w-0 flex-col rounded-2xl border border-border bg-card p-4 shadow-card transition-all duration-150 hover:-translate-y-0.5 hover:shadow-card-hover sm:p-5",
        receipt.isDeleted && "border-destructive/30 bg-muted/35 opacity-80",
      )}
    >
      <div className="flex flex-wrap items-start justify-between gap-2.5 min-[360px]:flex-nowrap min-[360px]:gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium text-muted-foreground">
            {receipt.receiptNo} · {formatReceiptDate(receipt.date)}
          </p>
          <h2 className="mt-1 truncate text-base font-semibold text-foreground">
            {materialName}
          </h2>
          <p className="mt-0.5 truncate text-sm text-muted-foreground">
            {vendorName}
          </p>
        </div>

        <div className="flex shrink-0 flex-col items-end gap-1">
          <Badge variant={verified ? "success" : "warning"}>
            {VERIFICATION_STATUS_LABELS[receipt.verificationStatus]}
          </Badge>
          {receipt.isDeleted && <Badge variant="danger">Deleted</Badge>}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border/70 bg-muted/35 px-3.5 py-2.5">
        <div className="min-w-0">
          <p className="text-xs text-muted-foreground">
            {receipt.quantity} {formatReceiptUnit(receipt.unit)} ·{" "}
            {formatReceiptCurrency(receipt.unitPrice)} / unit
          </p>
          <p className="mt-0.5 truncate text-xs font-medium text-foreground">
            {stageName}
          </p>
        </div>
        <p className="tabular-nums shrink-0 text-lg font-bold tracking-tight text-foreground">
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
