import { useMemo } from "react";
import { FilterBar, SearchInput, fieldInputClass } from "@/components/ui/form-controls";

interface MaterialFiltersProps {
  search: string;
  category: string;
  categories: string[];
  showDeleted: boolean;
  onSearchChange: (value: string) => void;
  onCategoryChange: (value: string) => void;
  onShowDeletedChange: (value: boolean) => void;
  onClear: () => void;
}

export default function MaterialFilters({
  search,
  category,
  categories,
  showDeleted,
  onSearchChange,
  onCategoryChange,
  onShowDeletedChange,
  onClear,
}: MaterialFiltersProps) {
  const hasActiveFilters = useMemo(
    () => search.trim().length > 0 || category !== "" || showDeleted,
    [search, category, showDeleted],
  );

  return (
    <FilterBar
      title="Filter materials"
      subtitle="Search by name or filter by material category."
      ariaLabel="Material filters"
      hasActiveFilters={hasActiveFilters}
      onClear={onClear}
    >
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <div className="sm:col-span-2 lg:col-span-2">
          <label htmlFor="material-search" className="mb-1.5 block text-xs font-medium text-foreground">
            Search
          </label>
          <SearchInput
            id="material-search"
            value={search}
            onChange={onSearchChange}
            placeholder="Search material name…"
          />
        </div>

        <div>
          <label htmlFor="material-filter-category" className="mb-1.5 block text-xs font-medium text-foreground">
            Category
          </label>
          <select
            id="material-filter-category"
            value={category}
            onChange={(event) => onCategoryChange(event.target.value)}
            className={fieldInputClass}
          >
            <option value="">All categories</option>
            {categories.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>

        <label className="flex min-h-11 cursor-pointer items-center justify-between gap-3 rounded-xl border border-border bg-muted/20 px-3.5 py-2 sm:col-span-2 lg:col-span-3">
          <div className="min-w-0">
            <span className="block text-sm font-medium text-foreground">
              Show deleted materials
            </span>
            <span className="block text-xs text-muted-foreground">
              Include soft-deleted materials so they can be restored.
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
