import { FileText } from "lucide-react";
import { EmptyState } from "@/components/ui/states";

export default function ReceiptEmptyState({
  deletedOnly,
}: {
  deletedOnly: boolean;
}) {
  return (
    <EmptyState
      icon={FileText}
      title={deletedOnly ? "No deleted receipts" : "No receipts found"}
      description={
        deletedOnly
          ? "Deleted receipts will appear here."
          : "Upload a supporting document or adjust your filters."
      }
    />
  );
}
