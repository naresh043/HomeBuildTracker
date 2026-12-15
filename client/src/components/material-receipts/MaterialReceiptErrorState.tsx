import { ErrorState } from "@/components/ui/states";

export default function MaterialReceiptErrorState({
  message,
  onRetry,
}: {
  message: string;
  onRetry: () => void;
}) {
  return (
    <ErrorState
      title="Could not load material receipts"
      message={message}
      onRetry={onRetry}
    />
  );
}
