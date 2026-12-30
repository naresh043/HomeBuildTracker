import { ArrowRight, Check, Link2, Loader2, Pencil, RotateCcw, Trash2, Upload } from "lucide-react";
import { Link } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { CopyButton } from "@/components/ui/copy-button";
import { Dialog } from "@/components/ui/dialog";
import { ErrorState } from "@/components/ui/states";
import { useIsGuest } from "@/features/auth/useIsGuest";
import { useMaterialReceiptQuery } from "@/features/material-receipts/material-receipt.queries";
import type { MaterialReceipt } from "@/features/material-receipts/material-receipt.types";
import {
  formatReceiptCurrency,
  formatReceiptDate,
  formatReceiptUnit,
  VERIFICATION_STATUS_LABELS,
} from "@/features/material-receipts/material-receipt.utils";

interface Props {
  receipt: MaterialReceipt | null;
  vendorNames: Map<string, string>;
  materialNames: Map<string, string>;
  stageNames: Map<string, string>;
  agreementLabels: Map<string, string>;
  isVerifying: boolean;
  isRestoring: boolean;
  onClose: () => void;
  onEdit: (receipt: MaterialReceipt) => void;
  onVerify: (receipt: MaterialReceipt) => void;
  onDelete: (receipt: MaterialReceipt) => void;
  onRestore: (receipt: MaterialReceipt) => void;
}

export default function MaterialReceiptDetailsDialog({
  receipt,
  vendorNames,
  materialNames,
  stageNames,
  agreementLabels,
  isVerifying,
  isRestoring,
  onClose,
  onEdit,
  onVerify,
  onDelete,
  onRestore,
}: Props) {
  const isGuest = useIsGuest();
  const detailQuery = useMaterialReceiptQuery(
    receipt?.id ?? "",
    Boolean(receipt),
    receipt?.isDeleted ?? false,
  );
  const detail = detailQuery.data?.data ?? receipt;

  return (
    <Dialog
      open={Boolean(receipt)}
      onClose={onClose}
      title={detail?.receiptNo ?? "Receipt details"}
      description={
        detail?.isDeleted ? "Deleted material receipt" : "Material receipt details"
      }
      titleId="material-receipt-detail-title"
      size="lg"
      footer={
        detail ? (
          <>
            <button
              type="button"
              onClick={onClose}
              className="min-h-10 rounded-xl border border-border bg-card px-4 text-sm font-medium hover:bg-muted"
            >
              Close
            </button>
            {isGuest ? null : detail.isDeleted ? (
              <button
                type="button"
                disabled={isRestoring}
                onClick={() => onRestore(detail)}
                className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-medium text-primary-foreground disabled:opacity-50"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                {isRestoring ? "Restoring…" : "Restore"}
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onEdit(detail);
                  }}
                  className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-border bg-card px-4 text-sm font-medium hover:bg-muted"
                >
                  <Pencil className="h-4 w-4" aria-hidden="true" />
                  Edit
                </button>
                {detail.verificationStatus !== "VERIFIED" && (
                  <button
                    type="button"
                    disabled={isVerifying}
                    onClick={() => onVerify(detail)}
                    className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-success-soft px-4 text-sm font-medium text-success-foreground disabled:opacity-50"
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
                  onClick={() => {
                    onClose();
                    onDelete(detail);
                  }}
                  className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-destructive/25 bg-destructive-soft px-4 text-sm font-medium text-destructive hover:bg-destructive/15"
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
      {detailQuery.isLoading && !detailQuery.data && (
        <p className="mb-3 inline-flex items-center gap-2 text-xs text-muted-foreground">
          <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
          Refreshing receipt details…
        </p>
      )}
      {detailQuery.isError && (
        <ErrorState
          title="Could not refresh receipt"
          message="Unable to fetch latest receipt data."
          onRetry={() => void detailQuery.refetch()}
          className="mb-4"
        />
      )}
      {detail && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant={detail.verificationStatus === "VERIFIED" ? "success" : "warning"}>
              {VERIFICATION_STATUS_LABELS[detail.verificationStatus]}
            </Badge>
            {detail.isDeleted && <Badge variant="danger">Deleted</Badge>}
            {detail.agreementId && (
              <Link
                to={`/supplier-agreements?open=${encodeURIComponent(detail.agreementId)}`}
                onClick={onClose}
                className="transition-opacity hover:opacity-80"
              >
                <Badge variant="info">
                  Agreement: {agreementLabels.get(detail.agreementId) ?? "Linked"}
                </Badge>
              </Link>
            )}
            {detail.receiptId ? (
              <Link
                to={`/receipts?open=${encodeURIComponent(detail.receiptId)}`}
                onClick={onClose}
                className="transition-opacity hover:opacity-80"
              >
                <Badge
                  variant="brand"
                  icon={<Link2 className="h-3 w-3 shrink-0" aria-hidden="true" />}
                >
                  Bill linked
                </Badge>
              </Link>
            ) : (
              !isGuest &&
              !detail.isDeleted && (
                <Link
                  to="/receipts?action=new"
                  onClick={onClose}
                  className="inline-flex items-center gap-1 rounded-full border border-dashed border-border px-2.5 py-0.5 text-xs font-medium text-muted-foreground transition-colors hover:border-brand/50 hover:text-brand"
                >
                  <Upload className="h-3 w-3" aria-hidden="true" />
                  Upload / Link bill
                </Link>
              )
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <p className="tabular-nums text-2xl font-bold text-foreground">
              {formatReceiptCurrency(detail.totalAmount)}
            </p>
            <span className="inline-flex items-center gap-1 rounded-lg bg-muted/60 px-2 py-0.5 text-xs font-medium text-muted-foreground">
              {detail.receiptNo}
              <CopyButton value={detail.receiptNo} label="receipt number" />
            </span>
          </div>

          <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-xl bg-muted/40 p-3">
              <dt className="text-xs text-muted-foreground">Date</dt>
              <dd className="mt-1 text-sm font-medium">{formatReceiptDate(detail.date)}</dd>
            </div>
            <div className="rounded-xl bg-muted/40 p-3">
              <dt className="text-xs text-muted-foreground">Material</dt>
              <dd className="mt-1 text-sm font-medium">
                <Link
                  to={`/materials?open=${encodeURIComponent(detail.materialId)}`}
                  onClick={onClose}
                  className="inline-flex items-center gap-1 text-brand hover:underline"
                >
                  {materialNames.get(detail.materialId) ?? "Material unavailable"}
                  <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                </Link>
              </dd>
            </div>
            <div className="rounded-xl bg-muted/40 p-3">
              <dt className="text-xs text-muted-foreground">Vendor</dt>
              <dd className="mt-1 text-sm font-medium">
                <Link
                  to={`/vendors?open=${encodeURIComponent(detail.vendorId)}`}
                  onClick={onClose}
                  className="inline-flex items-center gap-1 text-brand hover:underline"
                >
                  {vendorNames.get(detail.vendorId) ?? "Vendor unavailable"}
                  <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                </Link>
              </dd>
            </div>
            <div className="rounded-xl bg-muted/40 p-3">
              <dt className="text-xs text-muted-foreground">Construction stage</dt>
              <dd className="mt-1 text-sm font-medium">
                <Link
                  to={`/construction?open=${encodeURIComponent(detail.stageId)}`}
                  onClick={onClose}
                  className="inline-flex items-center gap-1 text-brand hover:underline"
                >
                  {stageNames.get(detail.stageId) ?? "Stage unavailable"}
                  <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                </Link>
              </dd>
            </div>
            <div className="rounded-xl bg-muted/40 p-3">
              <dt className="text-xs text-muted-foreground">Quantity &amp; unit</dt>
              <dd className="tabular-nums mt-1 text-sm font-medium">
                {detail.quantity} {formatReceiptUnit(detail.unit)}
              </dd>
            </div>
            <div className="rounded-xl bg-muted/40 p-3">
              <dt className="text-xs text-muted-foreground">Unit price</dt>
              <dd className="tabular-nums mt-1 text-sm font-medium">
                {formatReceiptCurrency(detail.unitPrice)}
              </dd>
            </div>
          </dl>

          {detail.notes && (
            <div>
              <h3 className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                Notes
              </h3>
              <p className="mt-1.5 whitespace-pre-wrap rounded-xl bg-muted/40 p-3 text-sm text-foreground">
                {detail.notes}
              </p>
            </div>
          )}
        </div>
      )}
    </Dialog>
  );
}
