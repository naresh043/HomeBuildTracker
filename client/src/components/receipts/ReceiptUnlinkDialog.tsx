import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ChevronLeft, ChevronRight, Link2Off, Loader2 } from "lucide-react";
import { Dialog } from "@/components/ui/dialog";
import { fieldInputClass } from "@/components/ui/form-controls";
import { getPayments } from "@/api/payments.api";
import { getMaterialReceipts } from "@/api/material-receipts.api";
import { getExpenses } from "@/api/expenses.api";
import type { Receipt } from "@/features/receipts/receipt.types";
import type { Payment } from "@/features/payments/payment.types";
import type { MaterialReceipt } from "@/features/material-receipts/material-receipt.types";
import type { Expense } from "@/features/expenses/expense.types";

type Kind = "payment" | "materialReceipt" | "expense";
const pageLimit = 100;

interface Props {
  receipt: Receipt | null;
  isUnlinking: boolean;
  onUnlink: (kind: Kind, id: string) => void;
  onClose: () => void;
}

const KIND_LABELS: Record<Kind, string> = {
  payment: "Payment",
  materialReceipt: "Material Receipt",
  expense: "Expense",
};

export default function ReceiptUnlinkDialog({
  receipt,
  isUnlinking,
  onUnlink,
  onClose,
}: Props) {
  const knownLink = receipt?.linkedTransaction ?? null;
  const [kind, setKind] = useState<Kind>(knownLink?.type ?? "payment");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState(knownLink?.id ?? "");

  const result = useQuery({
    queryKey: ["receipts", "linked-options", receipt?._id, kind, page],
    enabled: Boolean(receipt) && !knownLink,
    queryFn: async () => {
      if (kind === "payment") {
        const r = await getPayments({ page, limit: pageLimit, hasReceipt: true });
        return {
          options: r.data.items
            .filter((x: Payment) => x.receiptId === receipt?._id)
            .map((x) => ({
              id: x.id,
              label: `${x.paymentNo} · ₹${x.amount.toLocaleString("en-IN")}`,
            })),
          pages: r.data.pagination.totalPages,
        };
      }
      if (kind === "expense") {
        const r = await getExpenses({ page, limit: pageLimit, hasReceipt: true });
        return {
          options: r.data.items
            .filter((x: Expense) => x.receiptId === receipt?._id)
            .map((x) => ({
              id: x.id,
              label: `${x.category.replaceAll("_", " ")} · ₹${x.amount.toLocaleString("en-IN")}`,
            })),
          pages: r.data.pagination.totalPages,
        };
      }
      const r = await getMaterialReceipts({ page, limit: pageLimit, hasReceipt: true });
      return {
        options: r.data.items
          .filter((x: MaterialReceipt) => x.receiptId === receipt?._id)
          .map((x) => ({
            id: x.id,
            label: `${x.receiptNo} · ₹${x.totalAmount.toLocaleString("en-IN")}`,
          })),
        pages: r.data.pagination.totalPages,
      };
    },
  });

  const options = knownLink
    ? [
        {
          id: knownLink.id,
          label: `${KIND_LABELS[knownLink.type]} · ${knownLink.label.replaceAll("_", " ")}`,
        },
      ]
    : (result.data?.options ?? []);

  return (
    <Dialog
      open={Boolean(receipt)}
      onClose={onClose}
      title="Unlink a transaction"
      description="Detach this receipt from its linked payment, material receipt, or expense."
      titleId="receipt-unlink-title"
      role="alertdialog"
      size="xl"
      preventClose={isUnlinking}
      footer={
        <>
          <button
            type="button"
            disabled={isUnlinking}
            onClick={onClose}
            className="min-h-10 rounded-xl border border-border bg-card px-4 text-sm font-medium hover:bg-muted disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={!selected || isUnlinking}
            onClick={() => onUnlink(kind, selected)}
            className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-destructive px-4 text-sm font-medium text-destructive-foreground hover:opacity-90 disabled:opacity-50"
          >
            {isUnlinking ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <Link2Off className="h-4 w-4" aria-hidden="true" />
            )}
            Unlink selected
          </button>
        </>
      }
    >
      <div className="space-y-3">
        {knownLink ? (
          <div className="rounded-xl border border-border bg-muted/25 p-4 text-sm">
            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Currently linked transaction
            </p>
            <p className="mt-1 font-semibold text-foreground">
              {KIND_LABELS[knownLink.type]} · {knownLink.label.replaceAll("_", " ")}
            </p>
            <p className="mt-2 text-xs text-muted-foreground">
              Confirming will detach this receipt. Both the receipt and transaction will remain saved.
            </p>
          </div>
        ) : (
          <>
            <div>
              <label htmlFor="receipt-unlink-kind" className="mb-1.5 block text-sm font-medium">
                Transaction type
              </label>
              <select
                id="receipt-unlink-kind"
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

            {result.isLoading ? (
              <div role="status" className="flex min-h-28 items-center justify-center gap-2 text-sm text-muted-foreground">
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                Checking linked transactions…
              </div>
            ) : result.isError ? (
              <p role="alert" className="rounded-xl bg-destructive-soft p-3 text-sm text-destructive">
                Could not verify linked transactions. Retry by reopening this dialog.
              </p>
            ) : options.length === 0 ? (
              <p className="rounded-xl border border-dashed border-border p-5 text-center text-sm text-muted-foreground">
                No matching linked transaction found on this page.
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
                      name="receipt-unlink-target"
                      checked={selected === x.id}
                      onChange={() => setSelected(x.id)}
                      className="h-4 w-4 accent-brand"
                    />
                    <span className="text-sm">{x.label}</span>
                  </label>
                ))}
              </div>
            )}

            <div className="flex items-center justify-between pt-1">
              <button
                type="button"
                disabled={page <= 1 || result.isLoading}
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
                Page {page} of {result.data?.pages || 1}
              </span>
              <button
                type="button"
                disabled={!result.data || page >= result.data.pages}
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
          </>
        )}
      </div>
    </Dialog>
  );
}
