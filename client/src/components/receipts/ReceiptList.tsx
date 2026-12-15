import ReceiptCard from "./ReceiptCard";
import type { Receipt } from "@/features/receipts/receipt.types";
import { MotionCardItem, MotionGrid } from "@/lib/motion";

export default function ReceiptList({
  receipts,
  isRestoring,
  onDetails,
  onLink,
  onUnlink,
  onDelete,
  onRestore,
}: {
  receipts: Receipt[];
  isRestoring: boolean;
  onDetails: (receipt: Receipt) => void;
  onLink: (receipt: Receipt) => void;
  onUnlink: (receipt: Receipt) => void;
  onDelete: (receipt: Receipt) => void;
  onRestore: (receipt: Receipt) => void;
}) {
  return (
    <MotionGrid className="grid grid-cols-1 gap-3 md:grid-cols-2 2xl:grid-cols-3">
      {receipts.map((receipt) => (
        <MotionCardItem key={receipt._id}>
          <ReceiptCard
            receipt={receipt}
            isRestoring={isRestoring}
            onDetails={onDetails}
            onLink={onLink}
            onUnlink={onUnlink}
            onDelete={onDelete}
            onRestore={onRestore}
          />
        </MotionCardItem>
      ))}
    </MotionGrid>
  );
}
