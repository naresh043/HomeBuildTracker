import { ConfirmDialog } from "@/components/ui/dialog";
import type { Contract } from "@/features/contracts/contract.types";

interface Props {
  contract: Contract | null;
  isDeleting: boolean;
  onConfirm: () => void;
  onClose: () => void;
}

export default function ContractDeleteDialog({
  contract,
  isDeleting,
  onConfirm,
  onClose,
}: Props) {
  return (
    <ConfirmDialog
      open={Boolean(contract)}
      onClose={onClose}
      onConfirm={onConfirm}
      title="Archive this contract?"
      description="This contract will be moved out of the active list and can be restored anytime from the archived view."
      confirmLabel="Archive contract"
      confirmLoadingLabel="Archiving…"
      isConfirming={isDeleting}
      tone="danger"
    />
  );
}
