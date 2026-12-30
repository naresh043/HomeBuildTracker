import { DatePicker } from "@/components/ui/date-picker";
import {
  FilterBar,
  FormField,
  SearchInput,
  fieldInputClass,
} from "@/components/ui/form-controls";
import {
  CONTRACT_RATE_UNIT,
  CONTRACT_STATUS,
  CONTRACT_TYPE,
} from "@/features/contracts/contract.types";
import {
  CONTRACT_RATE_UNIT_LABELS,
  CONTRACT_STATUS_LABELS,
  CONTRACT_TYPE_LABELS,
} from "@/features/contracts/contract.utils";
import type { Vendor } from "@/features/vendors/vendor.types";

export interface ContractFilterValues {
  q: string;
  vendorId: string;
  contractType: string;
  rateUnit: string;
  status: string;
  fromDate: string;
  toDate: string;
}

interface Props {
  values: ContractFilterValues;
  vendors: Vendor[];
  includeDeleted: boolean;
  onChange: (key: keyof ContractFilterValues, value: string) => void;
  onDeletedChange: (value: boolean) => void;
  onClear: () => void;
}

function dateValue(value: string) {
  if (!value) return undefined;
  const [year, month, day] = value.split("-").map(Number);
  const parsed = new Date(year, month - 1, day);
  return parsed.getFullYear() === year &&
    parsed.getMonth() === month - 1 &&
    parsed.getDate() === day
    ? parsed
    : undefined;
}

export default function ContractFilters({
  values,
  vendors,
  includeDeleted,
  onChange,
  onDeletedChange,
  onClear,
}: Props) {
  const hasActiveFilters = Boolean(
    Object.values(values).some(Boolean) || includeDeleted,
  );
  const from = dateValue(values.fromDate);
  const to = dateValue(values.toDate);

  return (
    <FilterBar
      title="Find contracts"
      subtitle="Search and narrow by vendor, contract type, rate unit, status, or start date."
      ariaLabel="Contract filters"
      hasActiveFilters={hasActiveFilters}
      onClear={onClear}
    >
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="sm:col-span-2">
          <FormField label="Search notes and scope" htmlFor="contract-search">
            <SearchInput
              id="contract-search"
              value={values.q}
              onChange={(v) => onChange("q", v)}
              placeholder="Search contract notes and scope..."
            />
          </FormField>
        </div>

        <FormField label="Vendor" htmlFor="contract-vendor-filter">
          <select
            id="contract-vendor-filter"
            aria-label="Filter by vendor"
            value={values.vendorId}
            onChange={(e) => onChange("vendorId", e.target.value)}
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

        <FormField label="Status" htmlFor="contract-status-filter">
          <select
            id="contract-status-filter"
            aria-label="Filter by status"
            value={values.status}
            onChange={(e) => onChange("status", e.target.value)}
            className={fieldInputClass}
          >
            <option value="">All statuses</option>
            {Object.values(CONTRACT_STATUS).map((value) => (
              <option key={value} value={value}>
                {CONTRACT_STATUS_LABELS[value]}
              </option>
            ))}
          </select>
        </FormField>

        <FormField label="Contract type" htmlFor="contract-type-filter">
          <select
            id="contract-type-filter"
            aria-label="Filter by contract type"
            value={values.contractType}
            onChange={(e) => onChange("contractType", e.target.value)}
            className={fieldInputClass}
          >
            <option value="">All types</option>
            {Object.values(CONTRACT_TYPE).map((value) => (
              <option key={value} value={value}>
                {CONTRACT_TYPE_LABELS[value]}
              </option>
            ))}
          </select>
        </FormField>

        <FormField label="Rate unit" htmlFor="contract-rate-unit-filter">
          <select
            id="contract-rate-unit-filter"
            aria-label="Filter by rate unit"
            value={values.rateUnit}
            onChange={(e) => onChange("rateUnit", e.target.value)}
            className={fieldInputClass}
          >
            <option value="">All rate units</option>
            {Object.values(CONTRACT_RATE_UNIT).map((value) => (
              <option key={value} value={value}>
                {CONTRACT_RATE_UNIT_LABELS[value]}
              </option>
            ))}
          </select>
        </FormField>

        <FormField label="Start date from" labelId="contract-from-date-label">
          <DatePicker
            value={values.fromDate}
            onChange={(v) => onChange("fromDate", v)}
            maxDate={to}
            clearable
            ariaLabelledBy="contract-from-date-label"
            placeholder="Select start date"
          />
        </FormField>

        <FormField label="Start date to" labelId="contract-to-date-label">
          <DatePicker
            value={values.toDate}
            onChange={(v) => onChange("toDate", v)}
            minDate={from}
            clearable
            align="right"
            ariaLabelledBy="contract-to-date-label"
            placeholder="Select end date"
          />
        </FormField>
      </div>

      <div className="mt-4 border-t border-border pt-3">
        <label className="inline-flex min-h-11 cursor-pointer items-center gap-2 text-sm text-foreground">
          <input
            type="checkbox"
            checked={includeDeleted}
            onChange={(e) => onDeletedChange(e.target.checked)}
            className="h-4 w-4 rounded border-border accent-primary"
          />
          Show deleted contracts only
        </label>
      </div>
    </FilterBar>
  );
}
