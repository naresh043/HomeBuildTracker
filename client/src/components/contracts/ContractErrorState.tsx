import { ErrorState } from "@/components/ui/states";

interface Props {
  message: string;
  onRetry: () => void;
}

export default function ContractErrorState({ message, onRetry }: Props) {
  return (
    <ErrorState
      title="Unable to load contracts"
      message={message}
      onRetry={onRetry}
    />
  );
}
