import { ErrorState } from "@/components/ui/states";

export default function PaymentErrorState({
  message,
  onRetry,
}: {
  message: string;
  onRetry: () => void;
}) {
  return (
    <ErrorState
      title="Could not load payments"
      message={message}
      onRetry={onRetry}
    />
  );
}
