import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ChevronLeft, ChevronRight, Link2, Loader2 } from "lucide-react";
import { Dialog } from "@/components/ui/dialog";
import { SearchInput, fieldInputClass } from "@/components/ui/form-controls";
import { getPayments } from "@/api/payments.api";
import { getMaterialReceipts } from "@/api/material-receipts.api";
import { getExpenses } from "@/api/expenses.api";
import type { Receipt } from "@/features/receipts/receipt.types";
import type { Payment } from "@/features/payments/payment.types";
import type { MaterialReceipt } from "@/features/material-receipts/material-receipt.types";
import type { Expense } from "@/features/expenses/expense.types";

type Kind = "payment" | "materialReceipt" | "expense";
const pageLimit = 20;

interface Props {
  receipt: Receipt | null;
  isLinking: boolean;
  onLink: (kind: Kind, id: string) => void;
  onClose: () => void;
}

export default function ReceiptLinkDialog({
  receipt,
  isLinking,
  onLink,
  onClose,
}: Props) {
  const [kind, setKind] = useState<Kind>("payment");
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState("");

  const results = useQuery({
    queryKey: ["receipts", "link-options", kind, page, search.trim()],
    enabled: Boolean(receipt),
    queryFn: async () => {
      const q = search.trim() || undefined;
      if (kind === "payment") {
        const r = await getPayments({ page, limit: pageLimit, hasReceipt: false, q });
        return {
          options: r.data.items.map((x: Payment) => ({
            id: x.id,
            label: `${x.paymentNo} · ₹${x.amount.toLocaleString("en-IN")} · ${new Date(x.date).toLocaleDateString("en-IN")}`,
          })),
          pages: r.data.pagination.totalPages,
        };
      }
      if (kind === "expense") {
        const r = await getExpenses({ page, limit: pageLimit, hasReceipt: false, q });
        return {
          options: r.data.items.map((x: Expense) => ({
            id: x.id,
            label: `${x.category.replaceAll("_", " ")} · ₹${x.amount.toLocaleString("en-IN")} · ${new Date(x.date).toLocaleDateString("en-IN")}`,
          })),
          pages: r.data.pagination.totalPages,
        };
      }
      const r = await getMaterialReceipts({ page, limit: pageLimit, hasReceipt: false, q });
      return {
        options: r.data.items.map((x: MaterialReceipt) => ({
          id: x.id,
          label: `${x.receiptNo} · ₹${x.totalAmount.toLocaleString("en-IN")} · ${new Date(x.date).toLocaleDateString("en-IN")}`,
        })),
        pages: r.data.pagination.totalPages,
      };
    },
  });

  const options = results.data?.options ?? [];

  return (
    <Dialog
      open={Boolean(receipt)}
      onClose={onClose}
      title="Link receipt"
      description={
        receipt
          ? `Choose an existing transaction for ${receipt.originalFileName}.`
          : undefined
      }
      titleId="receipt-link-title"
      size="xl"
      preventClose={isLinking}
      footer={
        <>
          <button
            type="button"
            disabled={isLinking}
            onClick={onClose}
            className="min-h-11 rounded-xl border border-border bg-card px-4 text-sm font-medium text-foreground transition-colors hover:bg-muted disabled:opacity-55"
          >
            Close
          </button>
          <button
            type="button"
            disabled={!selected || isLinking}
            onClick={() => onLink(kind, selected)}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-tertiary disabled:opacity-55"
          >
            {isLinking ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <Link2 className="h-4 w-4" aria-hidden="true" />
            )}
            Link receipt
          </button>
        </>
      }
    >
      <div className="space-y-3">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-sm font-medium" htmlFor="receipt-link-kind">
              Transaction type
            </label>
            <select
              id="receipt-link-kind"
              value={kind}
              onChange={(e) => {
                setKind(e.target.value as Kind);
                setPage(1);
                setSelected("");
              }}
              className={fieldInputClass}
            >
              <option value="payment">Payment</option>
              <option value="materialReceipt">Material Receipt</option>
              <option value="expense">Expense</option>
            </select>
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium" htmlFor="receipt-link-search">
              Search
            </label>
            <SearchInput
              id="receipt-link-search"
              value={search}
              onChange={(value) => {
                setSearch(value);
                setPage(1);
                setSelected("");
              }}
              placeholder="Number or notes..."
            />
          </div>
        </div>

        <p className="text-xs text-muted-foreground">
          Only active transactions without an attachment are listed below.
        </p>

        {results.isLoading ? (
          <div role="status" className="flex min-h-28 items-center justify-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            Loading transactions…
          </div>
        ) : results.isError ? (
          <p role="alert" className="rounded-xl bg-destructive-soft p-3 text-sm text-destructive">
            Could not load transactions. Try closing and reopening this dialog.
          </p>
        ) : options.length === 0 ? (
          <p className="rounded-xl border border-dashed border-border p-5 text-center text-sm text-muted-foreground">
            No unlinked transactions on this page.
          </p>
        ) : (
          <div className="space-y-2">
            {options.map((x) => (
              <label
                key={x.id}
                className="flex min-h-12 cursor-pointer items-center gap-3 rounded-xl border border-border px-3.5 transition-colors hover:bg-muted/40"
              >
                <input
                  type="radio"
                  name="receipt-link-target"
                  checked={selected === x.id}
                  onChange={() => setSelected(x.id)}
                  className="h-4 w-4 accent-brand"
                />
                <span className="break-words text-sm">{x.label}</span>
              </label>
            ))}
          </div>
        )}

        <div className="flex items-center justify-between gap-2 pt-1">
          <button
            type="button"
            disabled={page <= 1 || results.isLoading}
            onClick={() => {
              setPage((p) => p - 1);
              setSelected("");
            }}
            className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-border px-2.5 text-xs font-medium disabled:opacity-40"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            Previous
          </button>
          <span className="text-xs text-muted-foreground">
            Page {page} of {results.data?.pages || 1}
          </span>
          <button
            type="button"
            disabled={!results.data || page >= results.data.pages}
            onClick={() => {
              setPage((p) => p + 1);
              setSelected("");
            }}
            className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-border px-2.5 text-xs font-medium disabled:opacity-40"
          >
            Next
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </Dialog>
  );
}
