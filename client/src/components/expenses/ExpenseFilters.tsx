import { DatePicker } from "@/components/ui/date-picker";
import { FilterBar, SearchInput, fieldInputClass } from "@/components/ui/form-controls";
import {
  EXPENSE_CATEGORY_LABELS,
  EXPENSE_METHOD_LABELS,
} from "@/features/expenses/expense.utils";
import type {
  ExpenseCategory,
  ExpenseMethod,
} from "@/features/expenses/expense.types";
import type { ConstructionStage } from "@/features/stages/stage.types";

interface Props {
  search: string;
  category: ExpenseCategory | "";
  method: ExpenseMethod | "";
  stageId: string;
  fromDate: string;
  toDate: string;
  minAmount: string;
  maxAmount: string;
  hasReceipt: "" | "true" | "false";
  includeDeleted: boolean;
  stages: ConstructionStage[];
  onChange: (key: string, value: string | boolean) => void;
  onClear: () => void;
}

export default function ExpenseFilters(props: Props) {
  const active = Boolean(
    props.search.trim() ||
      props.category ||
      props.method ||
      props.stageId ||
      props.fromDate ||
      props.toDate ||
      props.minAmount ||
      props.maxAmount ||
      props.hasReceipt ||
      props.includeDeleted,
  );
  const from = props.fromDate ? new Date(`${props.fromDate}T00:00:00`) : undefined;
  const to = props.toDate ? new Date(`${props.toDate}T00:00:00`) : undefined;

  return (
    <FilterBar
      title="Find expenses"
      subtitle="Search notes or narrow by category, method, stage, date, or amount range."
      ariaLabel="Expense filters"
      hasActiveFilters={active}
      onClear={props.onClear}
    >
      <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="sm:col-span-2 lg:col-span-4">
          <label htmlFor="expense-search" className="mb-1.5 block text-xs font-medium text-foreground">
            Search notes
          </label>
          <SearchInput
            id="expense-search"
            value={props.search}
            maxLength={100}
            onChange={(value) => props.onChange("search", value)}
            placeholder="e.g. Sand transportation, electricity bill…"
          />
        </div>

        <div>
          <label htmlFor="expense-category-filter" className="mb-1.5 block text-xs font-medium text-foreground">
            Category
          </label>
          <select
            id="expense-category-filter"
            value={props.category}
            onChange={(e) => props.onChange("category", e.target.value)}
            className={fieldInputClass}
          >
            <option value="">All categories</option>
            {Object.entries(EXPENSE_CATEGORY_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="expense-method-filter" className="mb-1.5 block text-xs font-medium text-foreground">
            Payment method
          </label>
          <select
            id="expense-method-filter"
            value={props.method}
            onChange={(e) => props.onChange("method", e.target.value)}
            className={fieldInputClass}
          >
            <option value="">All methods</option>
            {Object.entries(EXPENSE_METHOD_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="expense-stage-filter" className="mb-1.5 block text-xs font-medium text-foreground">
            Construction stage
          </label>
          <select
            id="expense-stage-filter"
            value={props.stageId}
            onChange={(e) => props.onChange("stageId", e.target.value)}
            className={fieldInputClass}
          >
            <option value="">All stages</option>
            {props.stages
              .filter((stage) => !stage.isDeleted)
              .map((stage) => (
                <option key={stage._id} value={stage._id}>
                  {stage.name}
                </option>
              ))}
          </select>
        </div>

        <div>
          <label htmlFor="expense-receipt-filter" className="mb-1.5 block text-xs font-medium text-foreground">
            Receipt
          </label>
          <select
            id="expense-receipt-filter"
            value={props.hasReceipt}
            onChange={(e) => props.onChange("hasReceipt", e.target.value)}
            className={fieldInputClass}
          >
            <option value="">Any receipt</option>
            <option value="true">Has receipt</option>
            <option value="false">No receipt</option>
          </select>
        </div>

        <div>
          <span id="expense-from-label" className="mb-1.5 block text-xs font-medium text-foreground">
            From date
          </span>
          <DatePicker
            value={props.fromDate}
            onChange={(value) => props.onChange("fromDate", value)}
            maxDate={to}
            clearable
            ariaLabelledBy="expense-from-label"
            placeholder="Start date"
          />
        </div>

        <div>
          <span id="expense-to-label" className="mb-1.5 block text-xs font-medium text-foreground">
            To date
          </span>
          <DatePicker
            value={props.toDate}
            onChange={(value) => props.onChange("toDate", value)}
            minDate={from}
            clearable
            align="right"
            ariaLabelledBy="expense-to-label"
            placeholder="End date"
          />
        </div>

        <div>
          <label htmlFor="expense-min-amount" className="mb-1.5 block text-xs font-medium text-foreground">
            Min amount (₹)
          </label>
          <input
            id="expense-min-amount"
            type="number"
            min="0"
            step="0.01"
            inputMode="decimal"
            value={props.minAmount}
            onChange={(e) => props.onChange("minAmount", e.target.value)}
            className={fieldInputClass}
            placeholder="Any"
          />
        </div>

        <div>
          <label htmlFor="expense-max-amount" className="mb-1.5 block text-xs font-medium text-foreground">
            Max amount (₹)
          </label>
          <input
            id="expense-max-amount"
            type="number"
            min="0"
            step="0.01"
            inputMode="decimal"
            value={props.maxAmount}
            onChange={(e) => props.onChange("maxAmount", e.target.value)}
            className={fieldInputClass}
            placeholder="Any"
          />
        </div>

        <label className="flex min-h-11 cursor-pointer items-center justify-between gap-3 rounded-xl border border-border bg-muted/20 px-3.5 py-2 sm:col-span-2 lg:col-span-4">
          <div className="min-w-0">
            <span className="block text-sm font-medium text-foreground">
              Show deleted expenses only
            </span>
            <span className="block text-xs text-muted-foreground">
              Browse removed expenses and restore them.
            </span>
          </div>
          <input
            type="checkbox"
            checked={props.includeDeleted}
            onChange={(e) => props.onChange("includeDeleted", e.target.checked)}
            className="h-5 w-5 shrink-0 accent-brand"
          />
        </label>
      </div>
    </FilterBar>
  );
}
