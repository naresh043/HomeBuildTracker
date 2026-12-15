import { ErrorState } from "@/components/ui/states";

export default function ReceiptErrorState({
  message,
  onRetry,
}: {
  message: string;
  onRetry: () => void;
}) {
  return (
    <ErrorState
      title="Could not load receipts"
      message={message}
      onRetry={onRetry}
    />
  );
}
