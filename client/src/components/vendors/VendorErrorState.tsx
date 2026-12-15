import { ErrorState } from "@/components/ui/states";

interface VendorErrorStateProps {
  message?: string;
  onRetry?: () => void;
}

export default function VendorErrorState({
  message = "We could not load vendors right now. Please try again.",
  onRetry,
}: VendorErrorStateProps) {
  return (
    <ErrorState
      title="Unable to load vendors"
      message={message}
      onRetry={onRetry}
    />
  );
}
