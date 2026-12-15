import { CardLoadingSkeleton } from "@/components/ui/states";

export default function VendorLoadingState() {
  return <CardLoadingSkeleton count={6} label="Loading vendors…" />;
}
