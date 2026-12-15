import { ErrorState } from "@/components/ui/states";

interface MaterialErrorStateProps {
  message?: string;
  onRetry?: () => void;
}

export default function MaterialErrorState({
  message = "We couldn't load the materials. Please try again.",
  onRetry,
}: MaterialErrorStateProps) {
  return (
    <ErrorState
      title="Unable to load materials"
      message={message}
      onRetry={onRetry}
    />
  );
}
