import { CardLoadingSkeleton } from "@/components/ui/states";

export default function ReceiptLoadingState() {
  return (
    <CardLoadingSkeleton
      count={4}
      columnsClass="grid-cols-1 md:grid-cols-2"
      label="Loading receipts…"
    />
  );
}
