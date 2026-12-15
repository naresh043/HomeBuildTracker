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
            className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-primary px-4 text-sm font-medium text-primary-foreground shadow-xs hover:bg-primary/90"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Add vendor
          </button>
        ) : undefined
      }
    />
  );
}
