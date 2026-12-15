import { useMemo } from "react";
import { FilterBar, SearchInput, fieldInputClass } from "@/components/ui/form-controls";
import type { ConstructionStageStatus } from "@/features/stages/stage.types";
import { formatConstructionStageStatus } from "@/features/stages/stage.utils";

interface StageFiltersProps {
  search: string;
  status: ConstructionStageStatus | "ALL";
  showDeleted: boolean;
  onSearchChange: (value: string) => void;
  onStatusChange: (value: ConstructionStageStatus | "ALL") => void;
  onShowDeletedChange: (value: boolean) => void;
  onClear: () => void;
}

const STATUS_OPTIONS: Array<ConstructionStageStatus | "ALL"> = [
  "ALL",
  "NOT_STARTED",
  "IN_PROGRESS",
  "COMPLETED",
  "ON_HOLD",
];

export default function StageFilters({
  search,
  status,
  showDeleted,
  onSearchChange,
  onStatusChange,
  onShowDeletedChange,
  onClear,
}: StageFiltersProps) {
  const hasActiveFilters = useMemo(
    () => search.trim().length > 0 || status !== "ALL" || showDeleted,
    [search, status, showDeleted],
  );

  return (
    <FilterBar
      title="Filter stages"
      subtitle="Search by name, description, or status."
      ariaLabel="Stage filters"
      hasActiveFilters={hasActiveFilters}
      onClear={onClear}
    >
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <div className="sm:col-span-2 lg:col-span-2">
          <label htmlFor="stage-search" className="mb-1.5 block text-xs font-medium text-foreground">
            Search
          </label>
          <SearchInput
            id="stage-search"
            value={search}
            onChange={onSearchChange}
            placeholder="Search stage name, description, or notes…"
          />
        </div>

        <div>
          <label htmlFor="stage-status" className="mb-1.5 block text-xs font-medium text-foreground">
            Status
          </label>
          <select
            id="stage-status"
            value={status}
            onChange={(event) =>
              onStatusChange(event.target.value as ConstructionStageStatus | "ALL")
            }
            className={fieldInputClass}
          >
            {STATUS_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option === "ALL" ? "All statuses" : formatConstructionStageStatus(option)}
              </option>
            ))}
          </select>
        </div>

        <label className="flex min-h-11 cursor-pointer items-center justify-between gap-3 rounded-xl border border-border bg-muted/20 px-3.5 py-2 sm:col-span-2 lg:col-span-3">
          <div className="min-w-0">
            <span className="block text-sm font-medium text-foreground">
              Show deleted stages
            </span>
            <span className="block text-xs text-muted-foreground">
              Include soft-deleted stages in the list.
            </span>
          </div>
          <input
            type="checkbox"
            checked={showDeleted}
            onChange={(event) => onShowDeletedChange(event.target.checked)}
            className="h-5 w-5 shrink-0 accent-brand"
          />
        </label>
      </div>
    </FilterBar>
  );
}
