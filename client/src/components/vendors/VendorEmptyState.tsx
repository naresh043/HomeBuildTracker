import { Plus, UsersRound } from "lucide-react";
import { EmptyState } from "@/components/ui/states";

interface VendorEmptyStateProps {
  showDeleted?: boolean;
  onAddVendor?: () => void;
}

export default function VendorEmptyState({
  showDeleted = false,
  onAddVendor,
}: VendorEmptyStateProps) {
  return (
    <EmptyState
      icon={UsersRound}
      title={showDeleted ? "No deleted vendors" : "No vendors found"}
      description={
        showDeleted
          ? "There are no soft-deleted vendors to display."
          : "Add contractors, material suppliers, or service providers to manage your project."
      }
      action={
        !showDeleted && onAddVendor ? (
          <button
            type="button"
            onClick={onAddVendor}
            className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-tertiary"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Add vendor
          </button>
        ) : undefined
      }
    />
  );
}
