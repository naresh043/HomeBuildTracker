import { FileSignature, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/page-header";
import { useIsGuest } from "@/features/auth/useIsGuest";

interface Props {
  count: number;
  onAdd: () => void;
}

export default function ContractHeader({ count, onAdd }: Props) {
  const isGuest = useIsGuest();

  return (
    <PageHeader
      title="Contracts"
      description={`Manage construction contracts, rates, scope, advances, and financial progress (${count} ${count === 1 ? "contract" : "contracts"} on this page).`}
      icon={FileSignature}
      actions={
        isGuest ? undefined : (
          <Button type="button" onClick={onAdd} className="w-full sm:w-auto">
            <Plus className="h-4 w-4" aria-hidden="true" />
            Add contract
          </Button>
        )
      }
    />
  );
}
