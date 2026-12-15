import { CardLoadingSkeleton } from "@/components/ui/states";

export default function PaymentLoadingState() {
  return (
    <CardLoadingSkeleton
      count={4}
      columnsClass="grid-cols-1 lg:grid-cols-2"
      label="Loading payments…"
    />
  );
}
