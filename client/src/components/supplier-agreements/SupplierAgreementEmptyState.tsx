import { FileSignature, Plus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/states";
import { useIsGuest } from "@/features/auth/useIsGuest";

interface Props {
  hasFilters: boolean;
  deletedOnly: boolean;
  onAdd: () => void;
  onClear: () => void;
}

export default function SupplierAgreementEmptyState({
  hasFilters,
  deletedOnly,
  onAdd,
  onClear,
}: Props) {
  const isGuest = useIsGuest();
  const title = deletedOnly
    ? "No archived supplier agreements"
    : hasFilters
      ? "No supplier agreements match these filters"
      : "No supplier agreements yet";

  const description = deletedOnly
    ? "Archived agreements will appear here and can be restored at any time."
    : hasFilters
      ? "Try changing your filters or clear them to see all agreements."
      : "Create an agreement to track material commitments, advances, and received materials.";

  const showClear = hasFilters || deletedOnly;

  return (
    <EmptyState
      icon={FileSignature}
      title={title}
      description={description}
      action={
        showClear ? (
          <Button type="button" variant="outline" onClick={onClear}>
            <X className="h-4 w-4" aria-hidden="true" />
            {deletedOnly ? "View active agreements" : "Clear filters"}
          </Button>
        ) : !isGuest ? (
          <Button type="button" onClick={onAdd}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            Add Supplier Agreement
          </Button>
        ) : undefined
      }
    />
  );
}
