import { ClipboardList, Plus } from "lucide-react";
import { EmptyState } from "@/components/ui/states";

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
  return (
    <EmptyState
      icon={ClipboardList}
      title={title}
      description={description}
      action={
        onAction ? (
          <button
            type="button"
            disabled={actionDisabled}
            onClick={onAction}
            className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-primary px-4 text-sm font-medium text-primary-foreground shadow-xs transition-colors hover:bg-primary/90 disabled:opacity-50"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            {actionLabel}
          </button>
        ) : undefined
      }
    />
  );
}
