import { FileText, Upload } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { useIsGuest } from "@/features/auth/useIsGuest";

interface Props {
  count: number;
  onUpload: () => void;
}

export default function ReceiptHeader({ count, onUpload }: Props) {
  const isGuest = useIsGuest();

  return (
    <PageHeader
      title="Receipts"
      description="Supporting documents for payments, material receipts, and expenses."
      icon={FileText}
      countLabel={`${count} ${count === 1 ? "receipt" : "receipts"}`}
      breadcrumbs={[{ label: "Dashboard", to: "/dashboard" }, { label: "Receipts" }]}
      actions={
        isGuest ? undefined : (
          <button
            type="button"
            onClick={onUpload}
            className="inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-medium text-primary-foreground shadow-xs transition-colors hover:bg-tertiary sm:w-auto"
          >
            <Upload className="h-4 w-4" aria-hidden="true" />
            Upload receipt
          </button>
        )
      }
    />
  );
}
