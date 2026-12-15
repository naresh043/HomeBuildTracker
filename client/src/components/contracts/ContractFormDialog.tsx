import { Dialog } from "@/components/ui/dialog";
import type { ContractFormValues } from "@/features/contracts/contract.schema";
import type { Contract } from "@/features/contracts/contract.types";
import type { Vendor } from "@/features/vendors/vendor.types";
import ContractForm from "./ContractForm";

interface Props {
  open: boolean;
  contract: Contract | null;
  vendors: Vendor[];
  submitting: boolean;
  onClose: () => void;
  onSubmit: (values: ContractFormValues) => void;
}

export default function ContractFormDialog({
  open,
  contract,
  vendors,
  submitting,
  onClose,
  onSubmit,
}: Props) {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={contract ? "Edit contract" : "Add contract"}
      description="Set the terms, rates, advance, and scope for this contractor."
      titleId="contract-form-title"
      size="xl"
      preventClose={submitting}
    >
      <ContractForm
        key={contract?.id ?? "new"}
        contract={contract}
        vendors={vendors}
        submitting={submitting}
        onSubmit={onSubmit}
        onCancel={onClose}
      />
    </Dialog>
  );
}
