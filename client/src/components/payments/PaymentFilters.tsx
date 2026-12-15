import { FilterBar, SearchInput, fieldInputClass } from "@/components/ui/form-controls";
import {
  PAYMENT_METHOD_LABELS,
  PAYMENT_TYPE_LABELS,
} from "@/features/payments/payment.utils";
import type {
  PaymentMethod,
  PaymentType,
  VerificationStatus,
} from "@/features/payments/payment.types";

interface PaymentFiltersProps {
  search: string;
  paymentType: PaymentType | "";
  method: PaymentMethod | "";
  hasReceipt: "" | "true" | "false";
  verificationStatus: VerificationStatus | "";
  includeDeleted: boolean;
  onSearchChange: (value: string) => void;
  onPaymentTypeChange: (value: PaymentType | "") => void;
  onMethodChange: (value: PaymentMethod | "") => void;
  onReceiptChange: (value: "" | "true" | "false") => void;
  onVerificationChange: (value: VerificationStatus | "") => void;
  onIncludeDeletedChange: (value: boolean) => void;
  onClear: () => void;
}

export default function PaymentFilters(props: PaymentFiltersProps) {
  const hasFilters = Boolean(
    props.search.trim() ||
      props.paymentType ||
      props.method ||
      props.hasReceipt ||
      props.verificationStatus ||
      props.includeDeleted,
  );

  return (
    <FilterBar
      title="Find payments"
      subtitle="Search by payment number, transaction reference, or notes."
      ariaLabel="Payment filters"
      hasActiveFilters={hasFilters}
      onClear={props.onClear}
    >
      <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="sm:col-span-2 lg:col-span-4">
          <label htmlFor="payment-search" className="mb-1.5 block text-xs font-medium text-foreground">
            Search payment number, reference, or notes
          </label>
          <SearchInput
            id="payment-search"
            value={props.search}
            onChange={props.onSearchChange}
            placeholder="e.g. PAY-0001 or UPI reference"
          />
        </div>

        <div>
          <label htmlFor="payment-filter-type" className="mb-1.5 block text-xs font-medium text-foreground">
            Payment type
          </label>
          <select
            id="payment-filter-type"
            value={props.paymentType}
            onChange={(event) =>
              props.onPaymentTypeChange(event.target.value as PaymentType | "")
            }
            className={fieldInputClass}
          >
            <option value="">All types</option>
            {Object.entries(PAYMENT_TYPE_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="payment-filter-method" className="mb-1.5 block text-xs font-medium text-foreground">
            Payment method
          </label>
          <select
            id="payment-filter-method"
            value={props.method}
            onChange={(event) =>
              props.onMethodChange(event.target.value as PaymentMethod | "")
            }
            className={fieldInputClass}
          >
            <option value="">All methods</option>
            {Object.entries(PAYMENT_METHOD_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="payment-filter-receipt" className="mb-1.5 block text-xs font-medium text-foreground">
            Receipt
          </label>
          <select
            id="payment-filter-receipt"
            value={props.hasReceipt}
            onChange={(event) =>
              props.onReceiptChange(event.target.value as "" | "true" | "false")
            }
            className={fieldInputClass}
          >
            <option value="">Any receipt</option>
            <option value="true">Has receipt</option>
            <option value="false">No receipt</option>
          </select>
        </div>

        <div>
          <label htmlFor="payment-filter-verification" className="mb-1.5 block text-xs font-medium text-foreground">
            Verification
          </label>
          <select
            id="payment-filter-verification"
            value={props.verificationStatus}
            onChange={(event) =>
              props.onVerificationChange(
                event.target.value as VerificationStatus | "",
              )
            }
            className={fieldInputClass}
          >
            <option value="">All statuses</option>
            <option value="NEEDS_VERIFICATION">Needs verification</option>
            <option value="VERIFIED">Verified</option>
          </select>
        </div>

        <label className="flex min-h-11 cursor-pointer items-center justify-between gap-3 rounded-xl border border-border bg-muted/20 px-3.5 py-2 sm:col-span-2 lg:col-span-4">
          <div className="min-w-0">
            <span className="block text-sm font-medium text-foreground">
              Show deleted payments only
            </span>
            <span className="block text-xs text-muted-foreground">
              Browse removed payments and restore them.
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
