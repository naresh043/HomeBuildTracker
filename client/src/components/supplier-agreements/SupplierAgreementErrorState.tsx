import { ErrorState } from "@/components/ui/states";

interface Props {
  message: string;
  onRetry: () => void;
}

export default function SupplierAgreementErrorState({
  message,
  onRetry,
}: Props) {
  return (
    <ErrorState
      title="Unable to load supplier agreements"
      message={message}
      onRetry={onRetry}
    />
  );
}
