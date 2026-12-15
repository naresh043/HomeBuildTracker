import { ErrorState } from "@/components/ui/states";

interface StageErrorStateProps {
  message?: string;
  isRetrying?: boolean;
  onRetry?: () => void;
}

export default function StageErrorState({
  message = "We couldn't load the construction stages. Please try again.",
  isRetrying = false,
  onRetry,
}: StageErrorStateProps) {
  return (
    <ErrorState
      title="Unable to load stages"
      message={message}
      onRetry={onRetry}
      isRetrying={isRetrying}
    />
  );
}
