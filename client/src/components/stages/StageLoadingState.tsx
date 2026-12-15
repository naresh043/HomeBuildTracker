import { CardLoadingSkeleton } from "@/components/ui/states";

export default function StageLoadingState({ count = 4 }: { count?: number }) {
  return (
    <CardLoadingSkeleton
      count={count}
      columnsClass="grid-cols-1"
      label="Loading construction stages…"
    />
  );
}
