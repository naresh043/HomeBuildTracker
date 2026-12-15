import { Package, Plus } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { useIsGuest } from "@/features/auth/useIsGuest";

interface MaterialHeaderProps {
  totalCount?: number;
  onAdd: () => void;
}

export default function MaterialHeader({
  totalCount,
  onAdd,
}: MaterialHeaderProps) {
  const isGuest = useIsGuest();

  return (
    <PageHeader
      title="Materials"
      description="Manage construction materials, categories, and default measurement units."
      icon={Package}
      countLabel={
        typeof totalCount === "number"
          ? `${totalCount} ${totalCount === 1 ? "material" : "materials"}`
          : undefined
      }
      breadcrumbs={[{ label: "Dashboard", to: "/dashboard" }, { label: "Materials" }]}
      actions={
        isGuest ? undefined : (
          <button
            type="button"
            onClick={onAdd}
            className="inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-medium text-primary-foreground shadow-xs transition-colors hover:bg-tertiary sm:w-auto"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Add material
          </button>
        )
      }
    />
  );
}
