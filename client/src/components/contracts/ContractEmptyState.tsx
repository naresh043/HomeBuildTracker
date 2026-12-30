import { FileSignature, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/states";
import { useIsGuest } from "@/features/auth/useIsGuest";

interface ContractEmptyStateProps {
  hasFilters: boolean;
  deletedOnly: boolean;
  onAdd: () => void;
  onClear: () => void;
}

export default function ContractEmptyState({
  hasFilters,
  deletedOnly,
  onAdd,
  onClear,
}: ContractEmptyStateProps) {
  const isGuest = useIsGuest();
  const title = deletedOnly
    ? "No archived contracts"
    : hasFilters
      ? "No contracts match these filters"
      : "No contracts yet";

  const description = deletedOnly
    ? "Archived contracts will appear here and can be restored at any time."
    : hasFilters
      ? "Adjust or clear your filters to see matching contracts."
      : "Add a contract to keep its scope, rate, advance, and payment progress together.";

  return (
    <EmptyState
      icon={FileSignature}
      title={title}
      description={description}
      action={
        <div className="flex flex-wrap justify-center gap-2">
          {hasFilters && (
            <Button type="button" variant="outline" onClick={onClear}>
              Clear filters
            </Button>
          )}
          {!isGuest && !deletedOnly && !hasFilters && (
            <Button type="button" onClick={onAdd}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              Add contract
            </Button>
          )}
          {deletedOnly && (
            <Button type="button" variant="outline" onClick={onClear}>
              View active contracts
            </Button>
          )}
        </div>
      }
    />
  );
}
