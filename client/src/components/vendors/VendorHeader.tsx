import { Plus, UsersRound } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { useIsGuest } from "@/features/auth/useIsGuest";

interface VendorHeaderProps {
  vendorCount: number;
  onAddVendor: () => void;
}

export default function VendorHeader({
  vendorCount,
  onAddVendor,
}: VendorHeaderProps) {
  const isGuest = useIsGuest();

  return (
    <PageHeader
      title="Vendors"
      description="Manage contractors, material suppliers, and service providers."
      icon={UsersRound}
      countLabel={`${vendorCount} ${vendorCount === 1 ? "vendor" : "vendors"}`}
      breadcrumbs={[{ label: "Dashboard", to: "/dashboard" }, { label: "Vendors" }]}
      actions={
        isGuest ? undefined : (
          <button
            type="button"
            onClick={onAddVendor}
            className="inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-medium text-primary-foreground shadow-xs transition-colors hover:bg-tertiary sm:w-auto"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Add vendor
          </button>
        )
      }
    />
  );
}
