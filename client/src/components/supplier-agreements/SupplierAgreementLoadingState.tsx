import { CardLoadingSkeleton } from "@/components/ui/states";

export default function SupplierAgreementLoadingState() {
  return (
    <CardLoadingSkeleton count={6} label="Loading supplier agreements" />
  );
}
