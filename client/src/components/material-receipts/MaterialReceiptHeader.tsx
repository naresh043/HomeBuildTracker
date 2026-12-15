import { Plus, Truck } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { useIsGuest } from "@/features/auth/useIsGuest";

interface MaterialReceiptHeaderProps {
  count: number;
  onAdd: () => void;
}

export default function MaterialReceiptHeader({
  count,
  onAdd,
}: MaterialReceiptHeaderProps) {
  const isGuest = useIsGuest();

  return (
    <PageHeader
      title="Material Receipts"
      description="Track site material deliveries, quantities, supplier agreements, and verification."
      icon={Truck}
      countLabel={`${count} ${count === 1 ? "receipt" : "receipts"}`}
      breadcrumbs={[{ label: "Dashboard", to: "/dashboard" }, { label: "Material Receipts" }]}
      actions={
        isGuest ? undefined : (
          <button
            type="button"
            onClick={onAdd}
            className="inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-medium text-primary-foreground shadow-xs transition-colors hover:bg-tertiary sm:w-auto"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Add receipt
          </button>
        )
      }
    />
  );
}
