import { useMemo } from "react";
import { FilterBar, SearchInput, fieldInputClass } from "@/components/ui/form-controls";
import {
  VENDOR_STATUS,
  type VendorStatus,
  type VendorType,
} from "@/features/vendors/vendor.types";
import { getVendorTypeOptions } from "@/features/vendors/vendor.utils";

interface VendorFiltersProps {
  search: string;
  type?: VendorType;
  status?: VendorStatus;
  showDeleted: boolean;
  onSearchChange: (value: string) => void;
  onTypeChange: (value?: VendorType) => void;
  onStatusChange: (value?: VendorStatus) => void;
  onShowDeletedChange: (value: boolean) => void;
  onClear: () => void;
}

export default function VendorFilters({
  search,
  type,
  status,
  showDeleted,
  onSearchChange,
  onTypeChange,
  onStatusChange,
  onShowDeletedChange,
  onClear,
}: VendorFiltersProps) {
  const vendorTypeOptions = getVendorTypeOptions();
  const hasActiveFilters = useMemo(
    () =>
      search.trim().length > 0 ||
      type !== undefined ||
      status !== undefined ||
      showDeleted,
    [search, type, status, showDeleted],
  );

  return (
    <FilterBar
      title="Filter vendors"
      subtitle="Search by name, phone, email, or narrow by type and status."
      ariaLabel="Vendor filters"
      hasActiveFilters={hasActiveFilters}
      onClear={onClear}
    >
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="sm:col-span-2">
          <label htmlFor="vendor-search" className="mb-1.5 block text-xs font-medium text-foreground">
            Search
          </label>
          <SearchInput
            id="vendor-search"
            value={search}
            onChange={onSearchChange}
            placeholder="Search vendor name, phone, email…"
          />
        </div>

        <div>
          <label htmlFor="vendor-filter-type" className="mb-1.5 block text-xs font-medium text-foreground">
            Type
          </label>
          <select
            id="vendor-filter-type"
            value={type ?? ""}
            onChange={(event) => {
              const value = event.target.value;
              onTypeChange(value ? (value as VendorType) : undefined);
            }}
            className={fieldInputClass}
          >
            <option value="">All types</option>
            {vendorTypeOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="vendor-filter-status" className="mb-1.5 block text-xs font-medium text-foreground">
            Status
          </label>
          <select
            id="vendor-filter-status"
            value={status ?? ""}
            onChange={(event) => {
              const value = event.target.value;
              onStatusChange(value ? (value as VendorStatus) : undefined);
            }}
            className={fieldInputClass}
          >
            <option value="">All statuses</option>
            <option value={VENDOR_STATUS.ACTIVE}>Active</option>
            <option value={VENDOR_STATUS.INACTIVE}>Inactive</option>
          </select>
        </div>

        <label className="flex min-h-11 cursor-pointer items-center justify-between gap-3 rounded-xl border border-border bg-muted/20 px-3.5 py-2 sm:col-span-2 lg:col-span-4">
          <div className="min-w-0">
            <span className="block text-sm font-medium text-foreground">
              Show deleted vendors
            </span>
            <span className="block text-xs text-muted-foreground">
              Include soft-deleted vendors so you can inspect or restore them.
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
