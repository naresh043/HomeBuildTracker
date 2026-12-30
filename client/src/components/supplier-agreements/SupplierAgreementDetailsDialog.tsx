import { useQuery } from "@tanstack/react-query";
import { ArrowRight, LoaderCircle, Pencil, Plus, RotateCcw, Trash2 } from "lucide-react";
import { Link } from "react-router-dom";
import { getMaterialReceipts } from "@/api/material-receipts.api";
import { getPayments } from "@/api/payments.api";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { useIsGuest } from "@/features/auth/useIsGuest";
import { materialReceiptQueryKeys } from "@/features/material-receipts/material-receipt.queries";
import { paymentQueryKeys } from "@/features/payments/payment.queries";
import type { Material } from "@/features/materials/material.types";
import {
  formatReceiptCurrency,
  formatReceiptDate,
} from "@/features/material-receipts/material-receipt.utils";
import {
  formatPaymentAmount,
  formatPaymentDate,
} from "@/features/payments/payment.utils";
import {
  useSupplierAgreementQuery,
  useSupplierAgreementSummaryQuery,
} from "@/features/supplier-agreements/supplier-agreement.queries";
import type { SupplierAgreement } from "@/features/supplier-agreements/supplier-agreement.types";
import {
  SUPPLIER_AGREEMENT_BALANCE_LABELS,
  SUPPLIER_AGREEMENT_STATUS_LABELS,
  formatSupplierAgreementCurrency,
  formatSupplierAgreementDate,
} from "@/features/supplier-agreements/supplier-agreement.utils";
import type { Vendor } from "@/features/vendors/vendor.types";

interface Props {
  agreement: SupplierAgreement | null;
  vendors: Vendor[];
  materials: Material[];
  isRestoring: boolean;
  onClose: () => void;
  onEdit: (agreement: SupplierAgreement) => void;
  onDelete: (agreement: SupplierAgreement) => void;
  onRestore: (agreement: SupplierAgreement) => void;
}

function errorMessage(error: unknown, fallback: string) {
  if (typeof error === "object" && error !== null && "response" in error) {
    const response = (
      error as { response?: { data?: { message?: string } } }
    ).response;
    if (response?.data?.message) return response.data.message;
  }
  return error instanceof Error ? error.message : fallback;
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

export default function SupplierAgreementDetailsDialog({
  agreement,
  vendors,
  materials,
  isRestoring,
  onClose,
  onEdit,
  onDelete,
  onRestore,
}: Props) {
  const isGuest = useIsGuest();
  const detail = useSupplierAgreementQuery(
    agreement?.id ?? "",
    agreement?.isDeleted ?? false,
  );
  const summary = useSupplierAgreementSummaryQuery(
    agreement?.id ?? "",
    Boolean(agreement && !agreement.isDeleted),
  );

  const item = detail.data?.data ?? agreement;

  const paymentsQuery = useQuery({
    queryKey: paymentQueryKeys.list({
      page: 1,
      limit: 100,
      relatedSupplierAgreementId: item?.id,
    }),
    queryFn: () =>
      getPayments({
        page: 1,
        limit: 100,
        relatedSupplierAgreementId: item!.id,
      }),
    enabled: Boolean(item && !item.isDeleted),
  });

  const receiptsQuery = useQuery({
    queryKey: materialReceiptQueryKeys.list({
      page: 1,
      limit: 100,
      agreementId: item?.id,
    }),
    queryFn: () =>
      getMaterialReceipts({
        page: 1,
        limit: 100,
        agreementId: item!.id,
      }),
    enabled: Boolean(item && !item.isDeleted),
  });

  const vendorName = item
    ? vendors.find((vendor) => vendor._id === item.vendorId)?.name ??
      "Vendor no longer active"
    : "";

  const linkedPayments = paymentsQuery.data?.data.items ?? [];
  const linkedReceipts = receiptsQuery.data?.data.items ?? [];

  return (
    <Dialog
      open={Boolean(agreement)}
      onClose={onClose}
      title={vendorName || "Supplier Agreement details"}
      description={
        item?.isDeleted
          ? "Archived Supplier Agreement"
          : "Supplier agreement terms, financial summary, and linked activity"
      }
      titleId="supplier-agreement-details-title"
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
              Loading agreement details…
            </div>
          ) : detail.isError ? (
            <div
              role="alert"
              className="rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive"
            >
              {errorMessage(detail.error, "Unable to load agreement details.")}{" "}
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
                <InfoTile label="Supplier" value={vendorName} />
                <InfoTile
                  label="Advance commitment"
                  value={formatSupplierAgreementCurrency(item.advanceAmount)}
                />
                <InfoTile
                  label="Start date"
                  value={formatSupplierAgreementDate(item.startDate)}
                />
                <InfoTile
                  label="Status"
                  value={
                    item.isDeleted
                      ? "Archived"
                      : SUPPLIER_AGREEMENT_STATUS_LABELS[item.status]
                  }
                />
                <InfoTile
                  label="Created"
                  value={formatSupplierAgreementDate(item.createdAt)}
                />
                <InfoTile
                  label="Last updated"
                  value={formatSupplierAgreementDate(item.updatedAt)}
                />
              </div>

              <div className="rounded-xl border border-border/70 bg-card p-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Covered materials ({item.materialIds.length})
                  </h3>
                  <Link
                    to={`/vendors?open=${encodeURIComponent(item.vendorId)}`}
                    onClick={onClose}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-brand hover:underline"
                  >
                    View supplier
                    <ArrowRight className="h-3 w-3" aria-hidden="true" />
                  </Link>
                </div>
                {item.materialIds.length > 0 ? (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {item.materialIds.map((materialId) => {
                      const matName =
                        materials.find((material) => material._id === materialId)?.name ??
                        "Material no longer active";
                      return (
                        <Link
                          key={materialId}
                          to={`/materials?open=${encodeURIComponent(materialId)}`}
                          onClick={onClose}
                        >
                          <Badge variant="outline">{matName}</Badge>
                        </Link>
                      );
                    })}
                  </div>
                ) : (
                  <p className="mt-1.5 text-sm text-muted-foreground">None</p>
                )}
              </div>

              {item.notes && (
                <div className="rounded-xl border border-border/70 bg-muted/25 p-3.5">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Notes
                  </h3>
                  <p className="mt-1.5 whitespace-pre-wrap break-words text-sm text-foreground">
                    {item.notes}
                  </p>
                </div>
              )}

              {!item.isDeleted && (
                <>
                  <section className="rounded-2xl border border-border bg-muted/20 p-4">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <h3 className="text-sm font-semibold text-foreground">
                          Financial summary
                        </h3>
                        <p className="text-xs text-muted-foreground">
                          Calculated from linked payments and material receipts.
                        </p>
                      </div>
                      {summary.isFetching && (
                        <LoaderCircle
                          className="h-4 w-4 animate-spin text-muted-foreground"
                          aria-hidden="true"
                        />
                      )}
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
                      <div
                        role="alert"
                        className="mt-3 text-sm text-destructive"
                      >
                        {errorMessage(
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
                        <div className="mt-3 grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 sm:grid-cols-3">
                          <InfoTile
                            label="Agreement advance"
                            value={formatSupplierAgreementCurrency(
                              summary.data.data.financials.agreementAdvanceAmount,
                            )}
                          />
                          <InfoTile
                            label="Total paid"
                            value={formatSupplierAgreementCurrency(
                              summary.data.data.financials.totalPaid,
                            )}
                          />
                          <InfoTile
                            label="Material received"
                            value={formatSupplierAgreementCurrency(
                              summary.data.data.financials.totalMaterialReceived,
                            )}
                          />
                          <InfoTile
                            label="Balance"
                            value={formatSupplierAgreementCurrency(
                              summary.data.data.financials.balance,
                            )}
                          />
                          <InfoTile
                            label="Balance status"
                            value={
                              SUPPLIER_AGREEMENT_BALANCE_LABELS[
                                summary.data.data.financials.balanceType
                              ]
                            }
                          />
                          <InfoTile
                            label="Linked records"
                            value={`${summary.data.data.counts.paymentCount} payments · ${summary.data.data.counts.materialReceiptCount} receipts`}
                          />
                        </div>
                      )
                    )}
                  </section>

                  <div className="grid grid-cols-1 gap-4">
                    <section className="rounded-2xl border border-border bg-card p-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="text-sm font-semibold text-foreground">
                          Payment history ({linkedPayments.length})
                        </h3>
                        <div className="flex items-center gap-2">
                          {paymentsQuery.isFetching && (
                            <LoaderCircle
                              className="h-3.5 w-3.5 animate-spin text-muted-foreground"
                              aria-hidden="true"
                            />
                          )}
                          {!isGuest && (
                            <Link
                              to={`/payments?action=new&paymentType=ADVANCE&vendorId=${encodeURIComponent(item.vendorId)}&relatedSupplierAgreementId=${encodeURIComponent(item.id)}`}
                              onClick={onClose}
                              className="inline-flex min-h-7 items-center gap-1 rounded-lg bg-brand-soft px-2 text-xs font-semibold text-brand hover:opacity-85"
                            >
                              <Plus className="h-3 w-3" aria-hidden="true" />
                              Add
                            </Link>
                          )}
                        </div>
                      </div>
                      <div className="mt-3 max-h-52 space-y-2 overflow-y-auto pr-0.5">
                        {linkedPayments.map((payment) => (
                          <Link
                            key={payment.id}
                            to={`/payments?open=${encodeURIComponent(payment.id)}`}
                            onClick={onClose}
                            className="group flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border/70 bg-muted/25 px-3 py-2 text-xs transition-colors hover:border-brand/40 sm:text-sm"
                          >
                            <div className="min-w-0 flex-1">
                              <p className="break-words font-medium text-foreground group-hover:text-brand group-hover:underline">
                                {payment.paymentNo} ·{" "}
                                {formatPaymentDate(payment.date)}
                              </p>
                              <p className="text-xs text-muted-foreground">
                                {payment.method}
                              </p>
                            </div>
                            <div className="flex shrink-0 items-center gap-2">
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
                                {formatPaymentAmount(payment.amount)}
                              </span>
                            </div>
                          </Link>
                        ))}
                        {!paymentsQuery.isLoading &&
                          linkedPayments.length === 0 && (
                            <p className="rounded-xl border border-dashed border-border px-3 py-4 text-center text-xs text-muted-foreground">
                              No payments linked to this agreement yet.
                            </p>
                          )}
                      </div>
                    </section>

                    <section className="rounded-2xl border border-border bg-card p-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="text-sm font-semibold text-foreground">
                          Material receipt history ({linkedReceipts.length})
                        </h3>
                        <div className="flex items-center gap-2">
                          {receiptsQuery.isFetching && (
                            <LoaderCircle
                              className="h-3.5 w-3.5 animate-spin text-muted-foreground"
                              aria-hidden="true"
                            />
                          )}
                          {!isGuest && (
                            <Link
                              to={`/material-receipts?action=new&vendorId=${encodeURIComponent(item.vendorId)}&agreementId=${encodeURIComponent(item.id)}`}
                              onClick={onClose}
                              className="inline-flex min-h-7 items-center gap-1 rounded-lg bg-brand-soft px-2 text-xs font-semibold text-brand hover:opacity-85"
                            >
                              <Plus className="h-3 w-3" aria-hidden="true" />
                              Add
                            </Link>
                          )}
                        </div>
                      </div>
                      <div className="mt-3 max-h-52 space-y-2 overflow-y-auto pr-0.5">
                        {linkedReceipts.map((receipt) => {
                          const matName =
                            materials.find((m) => m._id === receipt.materialId)
                              ?.name ?? "Material";
                          return (
                            <Link
                              key={receipt.id}
                              to={`/material-receipts?open=${encodeURIComponent(receipt.id)}`}
                              onClick={onClose}
                              className="group flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border/70 bg-muted/25 px-3 py-2 text-xs transition-colors hover:border-brand/40 sm:text-sm"
                            >
                              <div className="min-w-0 flex-1">
                                <p className="break-words font-medium text-foreground group-hover:text-brand group-hover:underline">
                                  {receipt.receiptNo} · {matName}
                                </p>
                                <p className="text-xs text-muted-foreground">
                                  {formatReceiptDate(receipt.date)}
                                </p>
                              </div>
                              <div className="flex shrink-0 items-center gap-2">
                                <Badge
                                  variant={
                                    receipt.verificationStatus === "VERIFIED"
                                      ? "success"
                                      : "warning"
                                  }
                                >
                                  {receipt.verificationStatus === "VERIFIED"
                                    ? "Verified"
                                    : "Pending"}
                                </Badge>
                                <span className="font-semibold text-foreground tabular-nums">
                                  {formatReceiptCurrency(receipt.totalAmount)}
                                </span>
                              </div>
                            </Link>
                          );
                        })}
                        {!receiptsQuery.isLoading &&
                          linkedReceipts.length === 0 && (
                            <p className="rounded-xl border border-dashed border-border px-3 py-4 text-center text-xs text-muted-foreground">
                              No material receipts linked to this agreement yet.
                            </p>
                          )}
                      </div>
                    </section>
                  </div>
                </>
              )}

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
