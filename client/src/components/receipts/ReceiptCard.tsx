import {
  Eye,
  FileText,
  Image as ImageIcon,
  Link2,
  RotateCcw,
  Trash2,
  Unlink,
} from "lucide-react";
import { Link } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { useIsGuest } from "@/features/auth/useIsGuest";
import type { Receipt } from "@/features/receipts/receipt.types";
import {
  formatReceiptCreatedDate,
  formatReceiptSize,
  RECEIPT_SOURCE_LABELS,
} from "@/features/receipts/receipt.utils";
import { cn } from "@/lib/utils";

interface Props {
  receipt: Receipt;
  isRestoring: boolean;
  onDetails: (receipt: Receipt) => void;
  onLink: (receipt: Receipt) => void;
  onUnlink: (receipt: Receipt) => void;
  onDelete: (receipt: Receipt) => void;
  onRestore: (receipt: Receipt) => void;
}

const getLinkedTransactionLabel = (
  type: "payment" | "materialReceipt" | "expense",
) => {
  switch (type) {
    case "payment":
      return "Payment";
    case "materialReceipt":
      return "Material Receipt";
    case "expense":
      return "Expense";
  }
};

const getLinkedTransactionPath = (
  type: "payment" | "materialReceipt" | "expense",
  id: string,
) => {
  const encoded = encodeURIComponent(id);
  switch (type) {
    case "payment":
      return `/payments?open=${encoded}`;
    case "materialReceipt":
      return `/material-receipts?open=${encoded}`;
    case "expense":
      return `/expenses?open=${encoded}`;
  }
};

export default function ReceiptCard({
  receipt,
  isRestoring,
  onDetails,
  onLink,
  onUnlink,
  onDelete,
  onRestore,
}: Props) {
  const isGuest = useIsGuest();
  const isDeleted = receipt.isDeleted;
  const isImage = receipt.fileType === "IMAGE";
  const isPdf = receipt.fileType === "PDF";
  const linkedTransaction = receipt.linkedTransaction;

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
      aria-label={`Preview ${receipt.originalFileName}`}
      onClick={handleCardClick}
      onKeyDown={handleCardKeyDown}
      className={cn(
        "flex h-full min-w-0 cursor-pointer flex-col overflow-hidden rounded-2xl border border-border bg-card p-4 shadow-card transition-all duration-150 hover:-translate-y-0.5 hover:border-primary/35 hover:shadow-card-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:p-5",
        isDeleted && "border-destructive/30 bg-muted/35 opacity-80",
      )}
    >
      <div className="flex min-w-0 gap-3">
        <div
          className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-border bg-muted/40 sm:h-16 sm:w-16"
          aria-hidden="true"
        >
          {isImage ? (
            <img
              src={receipt.fileUrl}
              alt=""
              className="h-full w-full object-cover"
              loading="lazy"
            />
          ) : isPdf ? (
            <FileText className="h-6 w-6 text-brand sm:h-7 sm:w-7" />
          ) : (
            <ImageIcon className="h-6 w-6 text-muted-foreground sm:h-7 sm:w-7" />
          )}
        </div>

        <div className="min-w-0 flex-1">
          <h2 className="line-clamp-2 break-all text-sm font-semibold leading-snug text-foreground sm:text-base">
            {receipt.originalFileName}
          </h2>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {formatReceiptCreatedDate(receipt.createdAt)}
          </p>

          <div className="mt-2.5 flex flex-wrap gap-1.5">
            <Badge variant="brand">
              {RECEIPT_SOURCE_LABELS[receipt.sourceType]}
            </Badge>
            <Badge variant="neutral">{receipt.fileType}</Badge>
            <Badge variant="outline">{formatReceiptSize(receipt.sizeBytes)}</Badge>
          </div>
        </div>
      </div>

      <div className="mt-3">
        {linkedTransaction ? (
          <Link
            to={getLinkedTransactionPath(linkedTransaction.type, linkedTransaction.id)}
            className="inline-flex max-w-full transition-opacity hover:opacity-80"
          >
            <Badge
              variant="success"
              icon={<Link2 className="h-3 w-3 shrink-0" aria-hidden="true" />}
              className="max-w-full"
            >
              <span className="truncate">
                {getLinkedTransactionLabel(linkedTransaction.type)}:{" "}
                {linkedTransaction.label}
              </span>
            </Badge>
          </Link>
        ) : (
          <Badge variant="neutral">Not linked to any transaction</Badge>
        )}
        {isDeleted && (
          <Badge variant="danger" className="ml-1.5">
            Deleted
          </Badge>
        )}
      </div>

      <div className="mt-auto pt-4">
        <div className="flex flex-wrap items-center justify-between gap-1 border-t border-border pt-3">
          <button
            type="button"
            aria-label={`View ${receipt.originalFileName}`}
            onClick={() => onDetails(receipt)}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground sm:min-h-9"
          >
            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
            Preview
          </button>

          {isGuest ? null : !isDeleted ? (
            <div className="flex items-center gap-1">
              {!linkedTransaction ? (
                <button
                  type="button"
                  aria-label={`Link ${receipt.originalFileName}`}
                  onClick={() => onLink(receipt)}
                  className="inline-flex min-h-10 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium text-brand transition-colors hover:bg-brand-soft sm:min-h-9"
                >
                  <Link2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Link
                </button>
              ) : (
                <button
                  type="button"
                  aria-label={`Unlink ${receipt.originalFileName}`}
                  onClick={() => onUnlink(receipt)}
                  className="inline-flex min-h-10 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground sm:min-h-9"
                >
                  <Unlink className="h-3.5 w-3.5" aria-hidden="true" />
                  Unlink
                </button>
              )}

              <button
                type="button"
                aria-label={`Delete ${receipt.originalFileName}`}
                title="Delete"
                onClick={() => onDelete(receipt)}
                className="flex h-10 w-10 items-center justify-center rounded-lg text-destructive transition-colors hover:bg-destructive-soft sm:h-9 sm:w-9"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              aria-label={`Restore ${receipt.originalFileName}`}
              disabled={isRestoring}
              onClick={() => onRestore(receipt)}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-lg px-3 text-xs font-semibold text-success-foreground transition-colors hover:bg-success-soft disabled:opacity-50 sm:min-h-9"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              {isRestoring ? "Restoring…" : "Restore"}
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
