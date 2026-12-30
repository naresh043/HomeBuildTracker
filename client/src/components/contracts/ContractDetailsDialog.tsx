import { ArrowRight, LoaderCircle, Pencil, Plus, RotateCcw, Trash2 } from "lucide-react";
import { Link } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { useIsGuest } from "@/features/auth/useIsGuest";
import {
  useContractQuery,
  useContractSummaryQuery,
} from "@/features/contracts/contract.queries";
import type { Contract } from "@/features/contracts/contract.types";
import {
  CONTRACT_RATE_UNIT_LABELS,
  CONTRACT_STATUS_LABELS,
  CONTRACT_TYPE_LABELS,
  formatContractCurrency,
  formatContractDate,
} from "@/features/contracts/contract.utils";

interface Props {
  contract: Contract | null;
  vendorName: string;
  isRestoring: boolean;
  onClose: () => void;
  onEdit: (contract: Contract) => void;
  onDelete: (contract: Contract) => void;
  onRestore: (contract: Contract) => void;
}

function getErrorMessage(error: unknown, fallback: string) {
  if (typeof error === "object" && error !== null && "response" in error) {
    const response = (
      error as { response?: { data?: { message?: string } } }
    ).response;
    if (response?.data?.message) return response.data.message;
  }
  return fallback;
}

function InfoTile({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0 rounded-xl border border-border/70 bg-muted/35 p-3.5">
      <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
        {label}
      </p>
      <p className="mt-1 break-words text-sm font-semibold text-foreground tabular-nums">
        {value}
      </p>
    </div>
  );
}

function ScopeList({ title, items }: { title: string; items: string[] }) {
  return (
    <div className="rounded-xl border border-border/70 bg-card p-3.5">
      <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
        {title}
      </h3>
      {items.length ? (
        <ul className="mt-2 list-inside list-disc space-y-1 text-sm text-foreground">
          {items.map((item, index) => (
            <li key={`${item}-${index}`} className="break-words">
              {item}
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-2 text-sm text-muted-foreground">None specified</p>
      )}
    </div>
  );
}

export default function ContractDetailsDialog({
  contract,
  vendorName,
  isRestoring,
  onClose,
  onEdit,
  onDelete,
  onRestore,
}: Props) {
  const isGuest = useIsGuest();
  const detail = useContractQuery(
    contract?.id ?? "",
    contract?.isDeleted ?? false,
  );
  const summary = useContractSummaryQuery(
    contract?.id ?? "",
    Boolean(contract && !contract.isDeleted),
  );

  const item = detail.data?.data ?? contract;

  return (
    <Dialog
      open={Boolean(contract)}
      onClose={onClose}
      title={vendorName || "Contract details"}
      description={
        item
          ? `${item.isDeleted ? "Archived contract" : "Active contract"} · ${CONTRACT_TYPE_LABELS[item.contractType]}`
          : undefined
      }
      titleId="contract-details-title"
      size="2xl"
    >
      {item && (
        <div className="space-y-5">
          {detail.isLoading ? (
            <div
              role="status"
              className="flex items-center justify-center gap-2 py-12 text-sm text-muted-foreground"
            >
              <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />
              Loading contract details…
            </div>
          ) : detail.isError ? (
            <div
              role="alert"
              className="rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive"
            >
              {getErrorMessage(detail.error, "Unable to load contract details.")}{" "}
              <button
                type="button"
                onClick={() => void detail.refetch()}
                className="font-medium underline"
              >
                Retry
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                <InfoTile
                  label="Type"
                  value={CONTRACT_TYPE_LABELS[item.contractType]}
                />
                <InfoTile
                  label="Status"
                  value={
                    item.isDeleted
                      ? "Archived"
                      : CONTRACT_STATUS_LABELS[item.status]
                  }
                />
                <InfoTile
                  label="Start date"
                  value={formatContractDate(item.startDate)}
                />
                <InfoTile
                  label="Rate"
                  value={`${formatContractCurrency(item.rate)} / ${CONTRACT_RATE_UNIT_LABELS[item.rateUnit]}`}
                />
                <InfoTile
                  label="Measurement"
                  value={
                    item.measurement === null
                      ? "Fixed / Lump sum"
                      : String(item.measurement)
                  }
                />
                <InfoTile
                  label="Estimated value"
                  value={formatContractCurrency(item.estimatedAmount)}
                />
                <InfoTile
                  label="Advance"
                  value={formatContractCurrency(item.advanceAmount)}
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <ScopeList title="Included scope" items={item.scopeIncluded} />
                <ScopeList title="Excluded scope" items={item.scopeExcluded} />
              </div>

              {item.notes && (
                <div className="rounded-xl border border-border/70 bg-muted/25 p-3.5">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Notes
                  </h3>
                  <p className="mt-1.5 whitespace-pre-wrap text-sm text-foreground">
                    {item.notes}
                  </p>
                </div>
              )}

              {!item.isDeleted && (
                <section className="rounded-2xl border border-border bg-muted/20 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-sm font-semibold text-foreground">
                      Financial summary & payment history
                    </h3>
                    <div className="flex items-center gap-2">
                      {summary.isFetching && (
                        <LoaderCircle
                          className="h-4 w-4 animate-spin text-muted-foreground"
                          aria-hidden="true"
                        />
                      )}
                      {!isGuest && (
                        <Link
                          to={`/payments?action=new&paymentType=CONTRACT_PAYMENT&vendorId=${encodeURIComponent(item.vendorId)}&relatedContractId=${encodeURIComponent(item.id)}`}
                          onClick={onClose}
                          className="inline-flex min-h-8 items-center gap-1 rounded-lg bg-brand-soft px-2.5 text-xs font-semibold text-brand hover:opacity-85"
                        >
                          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                          Record payment
                        </Link>
                      )}
                    </div>
                  </div>

                  {summary.isLoading ? (
                    <div
                      role="status"
                      className="flex items-center gap-2 py-6 text-sm text-muted-foreground"
                    >
                      <LoaderCircle
                        className="h-4 w-4 animate-spin"
                        aria-hidden="true"
                      />
                      Loading financial summary…
                    </div>
                  ) : summary.isError ? (
                    <div role="alert" className="mt-3 text-sm text-destructive">
                      {getErrorMessage(
                        summary.error,
                        "Unable to load financial summary.",
                      )}{" "}
                      <button
                        type="button"
                        onClick={() => void summary.refetch()}
                        className="font-medium underline"
                      >
                        Retry
                      </button>
                    </div>
                  ) : (
                    summary.data && (
                      <>
                        <div className="mt-3 grid grid-cols-1 gap-3 min-[380px]:grid-cols-2">
                          <InfoTile
                            label="Total paid"
                            value={formatContractCurrency(
                              summary.data.data.financials.totalPaid,
                            )}
                          />
                          <InfoTile
                            label="Remaining"
                            value={formatContractCurrency(
                              summary.data.data.financials.remainingBalance,
                            )}
                          />
                          <InfoTile
                            label="Payments"
                            value={String(
                              summary.data.data.financials.paymentCount,
                            )}
                          />
                          <InfoTile
                            label="Paid"
                            value={`${summary.data.data.financials.paymentPercentage}%`}
                          />
                        </div>

                        <div className="mt-3">
                          <div
                            className="h-2 w-full overflow-hidden rounded-full bg-muted"
                            role="progressbar"
                            aria-label="Contract payment progress"
                            aria-valuemin={0}
                            aria-valuemax={100}
                            aria-valuenow={Math.round(
                              Math.min(100, Math.max(0, summary.data.data.financials.paymentPercentage)),
                            )}
                          >
                            <div
                              className="h-full rounded-full bg-brand transition-all duration-300"
                              style={{
                                width: `${Math.min(
                                  100,
                                  Math.max(
                                    0,
                                    summary.data.data.financials
                                      .paymentPercentage,
                                  ),
                                )}%`,
                              }}
                            />
                          </div>
                        </div>

                        <div className="mt-4 space-y-2">
                          {summary.data.data.payments.map((payment) => (
                            <div
                              key={payment.id}
                              className="group flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border/70 bg-card px-3 py-2.5 text-sm transition-colors hover:border-brand/40"
                            >
                              <Link
                                to={`/payments?open=${encodeURIComponent(payment.id)}`}
                                onClick={onClose}
                                className="min-w-0 flex-1"
                              >
                                <p className="font-medium text-foreground group-hover:text-brand group-hover:underline">
                                  {payment.paymentNo} ·{" "}
                                  {formatContractDate(payment.date)}
                                </p>
                                <p className="text-xs text-muted-foreground">
                                  {payment.method}
                                  {payment.notes ? ` · ${payment.notes}` : ""}
                                </p>
                              </Link>
                              <div className="flex flex-wrap items-center gap-2">
                                {payment.receiptId && (
                                  <Link
                                    to={`/receipts?open=${encodeURIComponent(payment.receiptId)}`}
                                    onClick={onClose}
                                  >
                                    <Badge variant="outline">Receipt</Badge>
                                  </Link>
                                )}
                                <Badge
                                  variant={
                                    payment.verificationStatus === "VERIFIED"
                                      ? "success"
                                      : "warning"
                                  }
                                >
                                  {payment.verificationStatus === "VERIFIED"
                                    ? "Verified"
                                    : "Pending"}
                                </Badge>
                                <span className="font-semibold text-foreground tabular-nums">
                                  {formatContractCurrency(payment.amount)}
                                </span>
                              </div>
                            </div>
                          ))}
                          {summary.data.data.payments.length === 0 && (
                            <p className="rounded-xl border border-dashed border-border px-3 py-4 text-center text-sm text-muted-foreground">
                              No payments recorded against this contract yet.
                            </p>
                          )}
                        </div>
                      </>
                    )
                  )}
                </section>
              )}

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Link
                    to={`/vendors?open=${encodeURIComponent(item.vendorId)}`}
                    onClick={onClose}
                    className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-border bg-background px-3 text-xs font-semibold text-brand hover:bg-muted"
                  >
                    View vendor profile
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                  <Link
                    to={`/payments?relatedContractId=${encodeURIComponent(item.id)}`}
                    onClick={onClose}
                    className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-border bg-background px-3 text-xs font-medium text-foreground hover:bg-muted"
                  >
                    Open in Payments
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>

                {!isGuest && (
                <div className="flex flex-col-reverse gap-2 border-t border-border pt-4 sm:flex-row sm:justify-end">
                  {item.isDeleted ? (
                    <Button
                      type="button"
                      disabled={isRestoring}
                      onClick={() => onRestore(item)}
                    >
                      <RotateCcw className="h-4 w-4" aria-hidden="true" />
                      {isRestoring ? "Restoring…" : "Restore"}
                    </Button>
                  ) : (
                    <>
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => onEdit(item)}
                      >
                        <Pencil className="h-4 w-4" aria-hidden="true" />
                        Edit
                      </Button>
                      <Button
                        type="button"
                        variant="destructive"
                        onClick={() => onDelete(item)}
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                        Archive
                      </Button>
                    </>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      )}
    </Dialog>
  );
}
