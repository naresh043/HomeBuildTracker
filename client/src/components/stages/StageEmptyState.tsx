import { ClipboardList, Plus } from "lucide-react";
import { EmptyState } from "@/components/ui/states";
import { useIsGuest } from "@/features/auth/useIsGuest";

interface StageEmptyStateProps {
  title?: string;
  description?: string;
  actionLabel?: string;
  actionDisabled?: boolean;
  onAction?: () => void;
}

export default function StageEmptyState({
  title = "No construction stages",
  description = "Create your first construction stage to track progress.",
  actionLabel = "Add stage",
  actionDisabled = false,
  onAction,
}: StageEmptyStateProps) {
  const isGuest = useIsGuest();

  return (
    <EmptyState
      icon={ClipboardList}
      title={title}
      description={description}
      action={
        !isGuest && onAction ? (
          <button
            type="button"
            disabled={actionDisabled}
            onClick={onAction}
            className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-tertiary disabled:opacity-55"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            {actionLabel}
          </button>
        ) : undefined
      }
    />
  );
}
