import { CardLoadingSkeleton } from "@/components/ui/states";

export default function MaterialLoadingState() {
  return <CardLoadingSkeleton count={6} label="Loading materials…" />;
}
