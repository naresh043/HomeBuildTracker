import { DatePicker } from "@/components/ui/date-picker";
import { FilterBar, SearchInput, fieldInputClass } from "@/components/ui/form-controls";
import type { Material } from "@/features/materials/material.types";
import type { ConstructionStage } from "@/features/stages/stage.types";
import type { Vendor } from "@/features/vendors/vendor.types";
import {
  MATERIAL_RECEIPT_VERIFICATION_STATUS,
  type MaterialReceiptVerificationStatus,
} from "@/features/material-receipts/material-receipt.types";

interface MaterialReceiptFiltersProps {
  search: string;
  vendorId: string;
  materialId: string;
  stageId: string;
  verificationStatus: MaterialReceiptVerificationStatus | "";
  fromDate: string;
  toDate: string;
  includeDeleted: boolean;
  vendors: Vendor[];
  materials: Material[];
  stages: ConstructionStage[];
  onSearchChange: (value: string) => void;
  onVendorChange: (value: string) => void;
  onMaterialChange: (value: string) => void;
  onStageChange: (value: string) => void;
  onStatusChange: (value: MaterialReceiptVerificationStatus | "") => void;
  onFromDateChange: (value: string) => void;
  onToDateChange: (value: string) => void;
  onIncludeDeletedChange: (value: boolean) => void;
  onClear: () => void;
}

function parseDate(value: string): Date | undefined {
  if (!value) return undefined;
  const [year, month, day] = value.split("-").map(Number);
  if (!year || !month || !day) return undefined;
  const date = new Date(year, month - 1, day);
  return date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day
    ? date
    : undefined;
}

export default function MaterialReceiptFilters(props: MaterialReceiptFiltersProps) {
  const hasFilters = Boolean(
    props.search.trim() ||
      props.vendorId ||
      props.materialId ||
      props.stageId ||
      props.verificationStatus ||
      props.fromDate ||
      props.toDate ||
      props.includeDeleted,
  );

  const fromDate = parseDate(props.fromDate);
  const toDate = parseDate(props.toDate);

  return (
    <FilterBar
      title="Find material receipts"
      subtitle="Search by receipt number or narrow by supplier, material, stage, or date."
      ariaLabel="Material receipt filters"
      hasActiveFilters={hasFilters}
      onClear={props.onClear}
    >
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <div className="sm:col-span-2 lg:col-span-3">
          <label htmlFor="receipt-search" className="mb-1.5 block text-xs font-medium text-foreground">
            Search receipt number
          </label>
          <SearchInput
            id="receipt-search"
            value={props.search}
            onChange={props.onSearchChange}
            placeholder="e.g. MR-0001"
          />
        </div>

        <div>
          <label htmlFor="receipt-vendor" className="mb-1.5 block text-xs font-medium text-foreground">
            Vendor
          </label>
          <select
            id="receipt-vendor"
            value={props.vendorId}
            onChange={(e) => props.onVendorChange(e.target.value)}
            className={fieldInputClass}
          >
            <option value="">All vendors</option>
            {props.vendors.map((vendor) => (
              <option key={vendor._id} value={vendor._id}>
                {vendor.name}
                {vendor.isDeleted
                  ? " (deleted)"
                  : vendor.status === "INACTIVE"
                    ? " (inactive)"
                    : ""}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="receipt-material" className="mb-1.5 block text-xs font-medium text-foreground">
            Material
          </label>
          <select
            id="receipt-material"
            value={props.materialId}
            onChange={(e) => props.onMaterialChange(e.target.value)}
            className={fieldInputClass}
          >
            <option value="">All materials</option>
            {props.materials.map((material) => (
              <option key={material._id} value={material._id}>
                {material.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="receipt-stage" className="mb-1.5 block text-xs font-medium text-foreground">
            Construction stage
          </label>
          <select
            id="receipt-stage"
            value={props.stageId}
            onChange={(e) => props.onStageChange(e.target.value)}
            className={fieldInputClass}
          >
            <option value="">All stages</option>
            {props.stages.map((stage) => (
              <option key={stage._id} value={stage._id}>
                {stage.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="receipt-status" className="mb-1.5 block text-xs font-medium text-foreground">
            Verification
          </label>
          <select
            id="receipt-status"
            value={props.verificationStatus}
            onChange={(e) =>
              props.onStatusChange(
                e.target.value as MaterialReceiptVerificationStatus | "",
              )
            }
            className={fieldInputClass}
          >
            <option value="">All statuses</option>
            <option value={MATERIAL_RECEIPT_VERIFICATION_STATUS.NEEDS_VERIFICATION}>
              Needs verification
            </option>
            <option value={MATERIAL_RECEIPT_VERIFICATION_STATUS.VERIFIED}>
              Verified
            </option>
          </select>
        </div>

        <div>
          <span id="mr-from-date-label" className="mb-1.5 block text-xs font-medium text-foreground">
            From date
          </span>
          <DatePicker
            value={props.fromDate}
            onChange={props.onFromDateChange}
            maxDate={toDate}
            clearable
            ariaLabelledBy="mr-from-date-label"
            placeholder="Select start date"
          />
        </div>

        <div>
          <span id="mr-to-date-label" className="mb-1.5 block text-xs font-medium text-foreground">
            To date
          </span>
          <DatePicker
            value={props.toDate}
            onChange={props.onToDateChange}
            minDate={fromDate}
            clearable
            align="right"
            ariaLabelledBy="mr-to-date-label"
            placeholder="Select end date"
          />
        </div>

        <label className="flex min-h-11 cursor-pointer items-center justify-between gap-3 rounded-xl border border-border bg-muted/20 px-3.5 py-2 sm:col-span-2 lg:col-span-3">
          <div className="min-w-0">
            <span className="block text-sm font-medium text-foreground">
              Show deleted receipts only
            </span>
            <span className="block text-xs text-muted-foreground">
              Browse soft-deleted material receipts and restore them.
            </span>
          </div>
          <input
            type="checkbox"
            checked={props.includeDeleted}
            onChange={(e) => props.onIncludeDeletedChange(e.target.checked)}
            className="h-5 w-5 shrink-0 accent-brand"
          />
        </label>
      </div>
    </FilterBar>
  );
}
