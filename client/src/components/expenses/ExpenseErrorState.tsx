import { ErrorState } from "@/components/ui/states";

export default function ExpenseErrorState({
  message,
  onRetry,
}: {
  message: string;
  onRetry: () => void;
}) {
  return (
    <ErrorState
      title="Expenses could not be loaded"
      message={message}
      onRetry={onRetry}
    />
  );
}
