import { DatePicker } from "@/components/ui/date-picker";
import { FilterBar, SearchInput, fieldInputClass } from "@/components/ui/form-controls";
import { RECEIPT_SOURCE_TYPES } from "@/features/receipts/receipt.types";
import { RECEIPT_SOURCE_LABELS } from "@/features/receipts/receipt.utils";

interface Props {
  search: string;
  sourceType: string;
  fileType: string;
  fromDate: string;
  toDate: string;
  deletedOnly: boolean;
  onChange: (
    key: "search" | "sourceType" | "fileType" | "fromDate" | "toDate" | "deletedOnly",
    value: string | boolean,
  ) => void;
  onClear: () => void;
}

const parseDate = (value: string) => {
  if (!value) return undefined;
  const [y, m, d] = value.split("-").map(Number);
  if (!y || !m || !d) return undefined;
  const date = new Date(y, m - 1, d);
  return date.getFullYear() === y &&
    date.getMonth() === m - 1 &&
    date.getDate() === d
    ? date
    : undefined;
};

export default function ReceiptFilters(p: Props) {
  const active = Boolean(
    p.search.trim() ||
      p.sourceType ||
      p.fileType ||
      p.fromDate ||
      p.toDate ||
      p.deletedOnly,
  );

  return (
    <FilterBar
      title="Filter receipts"
      subtitle="Search by file name or narrow by source, file type, or upload date."
      ariaLabel="Receipt filters"
      hasActiveFilters={active}
      onClear={p.onClear}
    >
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <div className="sm:col-span-2 xl:col-span-4">
          <label htmlFor="receipt-search" className="mb-1.5 block text-xs font-medium text-foreground">
            Search file name
          </label>
          <SearchInput
            id="receipt-search"
            value={p.search}
            onChange={(value) => p.onChange("search", value)}
            placeholder="e.g. cement-bill.pdf"
          />
        </div>

        <div>
          <label htmlFor="receipt-filter-source" className="mb-1.5 block text-xs font-medium text-foreground">
            Source type
          </label>
          <select
            id="receipt-filter-source"
            className={fieldInputClass}
            value={p.sourceType}
            onChange={(e) => p.onChange("sourceType", e.target.value)}
          >
            <option value="">All sources</option>
            {RECEIPT_SOURCE_TYPES.map((x) => (
              <option key={x} value={x}>
                {RECEIPT_SOURCE_LABELS[x]}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="receipt-filter-filetype" className="mb-1.5 block text-xs font-medium text-foreground">
            File type
          </label>
          <select
            id="receipt-filter-filetype"
            className={fieldInputClass}
            value={p.fileType}
            onChange={(e) => p.onChange("fileType", e.target.value)}
          >
            <option value="">All file types</option>
            <option value="IMAGE">Image</option>
            <option value="PDF">PDF</option>
          </select>
        </div>

        <div>
          <span id="receipt-from-label" className="mb-1.5 block text-xs font-medium text-foreground">
            From date
          </span>
          <DatePicker
            ariaLabelledBy="receipt-from-label"
            value={p.fromDate}
            maxDate={parseDate(p.toDate)}
            clearable
            onChange={(value) => p.onChange("fromDate", value)}
            placeholder="Any date"
          />
        </div>

        <div>
          <span id="receipt-to-label" className="mb-1.5 block text-xs font-medium text-foreground">
            To date
          </span>
          <DatePicker
            ariaLabelledBy="receipt-to-label"
            value={p.toDate}
            minDate={parseDate(p.fromDate)}
            clearable
            align="right"
            onChange={(value) => p.onChange("toDate", value)}
            placeholder="Any date"
          />
        </div>

        <label className="flex min-h-11 cursor-pointer items-center justify-between gap-3 rounded-xl border border-border bg-muted/20 px-3.5 py-2 sm:col-span-2 xl:col-span-4">
          <div className="min-w-0">
            <span className="block text-sm font-medium text-foreground">
              Show deleted receipts only
            </span>
            <span className="block text-xs text-muted-foreground">
              Browse deleted files and restore them.
            </span>
          </div>
          <input
            aria-label="Show deleted receipts only"
            type="checkbox"
            checked={p.deletedOnly}
            onChange={(e) => p.onChange("deletedOnly", e.target.checked)}
            className="h-5 w-5 shrink-0 accent-brand"
          />
        </label>
      </div>
    </FilterBar>
  );
}
