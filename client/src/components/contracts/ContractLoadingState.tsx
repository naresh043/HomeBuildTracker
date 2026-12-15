import { CardLoadingSkeleton } from "@/components/ui/states";

export default function ContractLoadingState() {
  return <CardLoadingSkeleton count={6} label="Loading contracts" />;
}
