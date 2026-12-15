import type { Contract } from "@/features/contracts/contract.types";
import { MotionCardItem, MotionGrid } from "@/lib/motion";
import ContractCard from "./ContractCard";

interface Props {
  contracts: Contract[];
  vendorNames: Map<string, string>;
  restoringId?: string;
  onDetails: (contract: Contract) => void;
  onEdit: (contract: Contract) => void;
  onDelete: (contract: Contract) => void;
  onRestore: (contract: Contract) => void;
}

export default function ContractList({
  contracts,
  vendorNames,
  restoringId,
  ...actions
}: Props) {
  if (!contracts.length) return null;

  return (
    <MotionGrid className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
      {contracts.map((contract) => (
        <MotionCardItem key={contract.id} className="h-full">
          <ContractCard
            contract={contract}
            vendorName={vendorNames.get(contract.vendorId) ?? "Vendor no longer active"}
            isRestoring={restoringId === contract.id}
            {...actions}
          />
        </MotionCardItem>
      ))}
    </MotionGrid>
  );
}
