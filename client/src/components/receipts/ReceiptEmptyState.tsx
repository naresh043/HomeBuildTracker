import { FileText, Upload } from "lucide-react";
import { EmptyState } from "@/components/ui/states";
import { useIsGuest } from "@/features/auth/useIsGuest";

export default function ReceiptEmptyState({
  deletedOnly,
  hasFilters = false,
  onUpload,
  onClear,
}: {
  deletedOnly: boolean;
  hasFilters?: boolean;
  onUpload?: () => void;
  onClear?: () => void;
}) {
  const isGuest = useIsGuest();

  return (
    <EmptyState
      icon={FileText}
      title={deletedOnly ? "No deleted receipts" : "No receipts found"}
      description={
        deletedOnly
          ? "Deleted receipts will appear here."
          : hasFilters
            ? "No receipts match your current filters."
            : "Upload a supporting bill, invoice, or payment proof."
      }
      action={
        deletedOnly && onClear ? (
          <button
            type="button"
            onClick={onClear}
            className="min-h-10 rounded-xl border border-border bg-card px-4 text-sm font-medium text-foreground hover:bg-muted"
          >
            View active receipts
          </button>
        ) : hasFilters && onClear ? (
          <button
            type="button"
            onClick={onClear}
            className="min-h-10 rounded-xl border border-border bg-card px-4 text-sm font-medium text-foreground hover:bg-muted"
          >
            Clear filters
          </button>
        ) : !isGuest && onUpload ? (
          <button
            type="button"
            onClick={onUpload}
            className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-tertiary"
          >
            <Upload className="h-4 w-4" aria-hidden="true" />
            Upload receipt
          </button>
        ) : undefined
      }
    />
  );
}
