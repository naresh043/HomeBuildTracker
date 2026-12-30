import {
  FilterBar,
  FormField,
  SearchInput,
  fieldInputClass,
} from "@/components/ui/form-controls";
import { SUPPLIER_AGREEMENT_STATUS } from "@/features/supplier-agreements/supplier-agreement.types";
import { SUPPLIER_AGREEMENT_STATUS_LABELS } from "@/features/supplier-agreements/supplier-agreement.utils";
import type { Vendor } from "@/features/vendors/vendor.types";

export interface SupplierAgreementFilterValues {
  q: string;
  vendorId: string;
  status: string;
}

interface Props {
  values: SupplierAgreementFilterValues;
  vendors: Vendor[];
  includeDeleted: boolean;
  onChange: (key: keyof SupplierAgreementFilterValues, value: string) => void;
  onDeletedChange: (value: boolean) => void;
  onClear: () => void;
}

export default function SupplierAgreementFilters({
  values,
  vendors,
  includeDeleted,
  onChange,
  onDeletedChange,
  onClear,
}: Props) {
  const hasActiveFilters = Boolean(
    values.q || values.vendorId || values.status || includeDeleted,
  );

  return (
    <FilterBar
      title="Filter agreements"
      subtitle="Search notes or narrow supplier agreements by vendor or status."
      ariaLabel="Supplier Agreement filters"
      hasActiveFilters={hasActiveFilters}
      onClear={onClear}
    >
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <FormField label="Search notes" htmlFor="agreement-search-filter">
          <SearchInput
            id="agreement-search-filter"
            value={values.q}
            onChange={(value) => onChange("q", value)}
            placeholder="Search agreement notes..."
          />
        </FormField>

        <FormField label="Supplier" htmlFor="agreement-vendor-filter">
          <select
            id="agreement-vendor-filter"
            aria-label="Filter by vendor"
            value={values.vendorId}
            onChange={(event) => onChange("vendorId", event.target.value)}
            className={fieldInputClass}
          >
            <option value="">All vendors</option>
            {vendors.map((vendor) => (
              <option key={vendor._id} value={vendor._id}>
                {vendor.name}
              </option>
            ))}
          </select>
        </FormField>

        <FormField label="Status" htmlFor="agreement-status-filter">
          <select
            id="agreement-status-filter"
            aria-label="Filter by status"
            value={values.status}
            onChange={(event) => onChange("status", event.target.value)}
            className={fieldInputClass}
          >
            <option value="">All statuses</option>
            {Object.values(SUPPLIER_AGREEMENT_STATUS).map((status) => (
              <option key={status} value={status}>
                {SUPPLIER_AGREEMENT_STATUS_LABELS[status]}
              </option>
            ))}
          </select>
        </FormField>
      </div>

      <div className="mt-4 border-t border-border pt-3">
        <label className="inline-flex min-h-11 cursor-pointer items-center gap-2 text-sm text-foreground">
          <input
            type="checkbox"
            checked={includeDeleted}
            onChange={(event) => onDeletedChange(event.target.checked)}
            className="h-4 w-4 rounded border-border accent-primary"
          />
          Show deleted agreements only
        </label>
      </div>
    </FilterBar>
  );
}
