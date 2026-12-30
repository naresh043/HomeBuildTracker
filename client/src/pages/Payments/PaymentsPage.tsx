import axios from "axios";
import { X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { toast } from "sonner";

import PaymentDeleteDialog from "@/components/payments/PaymentDeleteDialog";
import PaymentDetailsDialog from "@/components/payments/PaymentDetailsDialog";
import PaymentEmptyState from "@/components/payments/PaymentEmptyState";
import PaymentErrorState from "@/components/payments/PaymentErrorState";
import PaymentFilters from "@/components/payments/PaymentFilters";
import PaymentFormDialog from "@/components/payments/PaymentFormDialog";
import PaymentHeader from "@/components/payments/PaymentHeader";
import PaymentList from "@/components/payments/PaymentList";
import PaymentLoadingState from "@/components/payments/PaymentLoadingState";
import { PaginationBar, UpdatingBanner } from "@/components/ui/states";
import { useIsGuest } from "@/features/auth/useIsGuest";
import { useContractsQuery } from "@/features/contracts/contract.queries";
import {
  useCreatePaymentMutation,
  useDeletePaymentMutation,
  useRestorePaymentMutation,
  useUpdatePaymentMutation,
  useVerifyPaymentMutation,
} from "@/features/payments/payment.mutations";
import {
  usePaymentQuery,
  usePaymentsQuery,
} from "@/features/payments/payment.queries";
import type { PaymentFormValues } from "@/features/payments/payment.schema";
import type {
  Payment,
  PaymentMethod,
  PaymentQueryParams,
  PaymentType,
  VerificationStatus,
} from "@/features/payments/payment.types";
import {
  formatPaymentAmount,
  formatPaymentDate,
} from "@/features/payments/payment.utils";
import { useStagesQuery } from "@/features/stages/stage.queries";
import { useSupplierAgreementsQuery } from "@/features/supplier-agreements/supplier-agreement.queries";
import {
  useActiveVendorsQuery,
  useVendorsQuery,
} from "@/features/vendors/vendor.queries";
import { MotionPage } from "@/lib/motion";
import { useAppSelector } from "@/store/hooks";

const PAGE_SIZE = 10;

const VALID_PAYMENT_TYPES = new Set<PaymentType>([
  "ADVANCE",
  "CONTRACT_PAYMENT",
  "MATERIAL_PAYMENT",
  "SERVICE_PAYMENT",
  "OTHER",
]);
const VALID_METHODS = new Set<PaymentMethod>([
  "CASH",
  "UPI",
  "BANK",
  "CHEQUE",
  "OTHER",
]);
const VALID_VERIFICATION = new Set<VerificationStatus>([
  "NEEDS_VERIFICATION",
  "VERIFIED",
]);

const getMutationErrorMessage = (error: unknown, fallback: string): string => {
  if (axios.isAxiosError<{ message?: string }>(error)) {
    return error.response?.data?.message ?? fallback;
  }
  return error instanceof Error ? error.message : fallback;
};

export default function PaymentsPage() {
  const user = useAppSelector((state) => state.auth.user);
  const isGuest = useIsGuest();
  const [searchParams, setSearchParams] = useSearchParams();
  const [page, setPage] = useState(1);
  const [editingPayment, setEditingPayment] = useState<Payment | null>(null);
  const [deletingPayment, setDeletingPayment] = useState<Payment | null>(null);

  const search = searchParams.get("q") ?? "";
  const rawPaymentType = searchParams.get("paymentType") ?? "";
  const paymentType: PaymentType | "" = VALID_PAYMENT_TYPES.has(
    rawPaymentType as PaymentType,
  )
    ? (rawPaymentType as PaymentType)
    : "";
  const rawMethod = searchParams.get("method") ?? "";
  const method: PaymentMethod | "" = VALID_METHODS.has(
    rawMethod as PaymentMethod,
  )
    ? (rawMethod as PaymentMethod)
    : "";
  const rawHasReceipt = searchParams.get("hasReceipt") ?? "";
  const hasReceipt: "" | "true" | "false" =
    rawHasReceipt === "true" || rawHasReceipt === "false" ? rawHasReceipt : "";
  const rawVerification = searchParams.get("verificationStatus") ?? "";
  const verificationStatus: VerificationStatus | "" = VALID_VERIFICATION.has(
    rawVerification as VerificationStatus,
  )
    ? (rawVerification as VerificationStatus)
    : "";
  const vendorId = searchParams.get("vendorId") ?? "";
  const paidByUserId = searchParams.get("paidByUserId") ?? "";
  const stageId = searchParams.get("stageId") ?? "";
  const relatedContractId = searchParams.get("relatedContractId") ?? "";
  const relatedSupplierAgreementId =
    searchParams.get("relatedSupplierAgreementId") ?? "";
  const fromDate = searchParams.get("fromDate") ?? "";
  const toDate = searchParams.get("toDate") ?? "";
  const includeDeleted = searchParams.get("deletedOnly") === "true";
  const openId = searchParams.get("open") ?? "";
  const actionNew = !isGuest && searchParams.get("action") === "new";
  const formOpen = Boolean(editingPayment) || actionNew;

  const updateParams = (
    updates: Record<string, string | null | undefined>,
    resetPageFlag = true,
  ) => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        for (const [key, value] of Object.entries(updates)) {
          if (value === undefined || value === null || value === "") {
            next.delete(key);
          } else {
            next.set(key, value);
          }
        }
        return next;
      },
      { replace: true },
    );
    if (resetPageFlag) setPage(1);
  };

  const prefill = useMemo<Partial<PaymentFormValues> | undefined>(() => {
    if (!actionNew) return undefined;
    const values: Partial<PaymentFormValues> = {};
    if (vendorId) values.paidToVendorId = vendorId;
    if (stageId) values.stageId = stageId;
    if (paymentType) values.paymentType = paymentType;
    if (relatedContractId) values.relatedContractId = relatedContractId;
    if (relatedSupplierAgreementId) {
      values.relatedSupplierAgreementId = relatedSupplierAgreementId;
    }
    return Object.keys(values).length ? values : undefined;
  }, [
    actionNew,
    paymentType,
    relatedContractId,
    relatedSupplierAgreementId,
    stageId,
    vendorId,
  ]);

  const params: PaymentQueryParams = {
    page,
    limit: PAGE_SIZE,
    q: search.trim() || undefined,
    paymentType: paymentType || undefined,
    method: method || undefined,
    hasReceipt: hasReceipt ? hasReceipt === "true" : undefined,
    verificationStatus: verificationStatus || undefined,
    vendorId: vendorId || undefined,
    paidByUserId: paidByUserId || undefined,
    stageId: stageId || undefined,
    relatedContractId: relatedContractId || undefined,
    relatedSupplierAgreementId: relatedSupplierAgreementId || undefined,
    fromDate: fromDate || undefined,
    toDate: toDate || undefined,
    includeDeleted: includeDeleted || undefined,
    deletedOnly: includeDeleted || undefined,
  };

  const paymentsQuery = usePaymentsQuery(params);
  const vendorsQuery = useActiveVendorsQuery();
  const vendorDirectoryQuery = useVendorsQuery({
    page: 1,
    limit: 100,
    includeDeleted: true,
  });
  const stagesQuery = useStagesQuery(true);
  const contractsQuery = useContractsQuery({
    page: 1,
    limit: 100,
    includeDeleted: true,
  });
  const supplierAgreementsQuery = useSupplierAgreementsQuery({
    page: 1,
    limit: 100,
    includeDeleted: true,
  });

  const createMutation = useCreatePaymentMutation();
  const updateMutation = useUpdatePaymentMutation();
  const verifyMutation = useVerifyPaymentMutation();
  const deleteMutation = useDeletePaymentMutation();
  const restoreMutation = useRestorePaymentMutation();

  const payments = useMemo(
    () => paymentsQuery.data?.data.items ?? [],
    [paymentsQuery.data?.data.items],
  );

  const matchedDetailPayment = useMemo(
    () => (openId ? payments.find((item) => item.id === openId) : undefined),
    [openId, payments],
  );
  const singlePaymentQuery = usePaymentQuery(
    openId,
    Boolean(openId && !matchedDetailPayment),
  );
  const detailPayment = openId
    ? (matchedDetailPayment ?? singlePaymentQuery.data?.data ?? null)
    : null;

  const pagination = paymentsQuery.data?.data.pagination;
  const activeVendors = (vendorsQuery.data?.data ?? []).filter(
    (vendor) => !vendor.isDeleted && vendor.status === "ACTIVE",
  );
  const allVendors = useMemo(() => {
    const directory = vendorDirectoryQuery.data?.data.vendors ?? [];
    const byId = new Map(directory.map((vendor) => [vendor._id, vendor]));
    for (const vendor of activeVendors) byId.set(vendor._id, vendor);
    return [...byId.values()];
  }, [activeVendors, vendorDirectoryQuery.data?.data.vendors]);

  const formVendors = useMemo(() => {
    const byId = new Map(activeVendors.map((vendor) => [vendor._id, vendor]));
    if (editingPayment?.paidToVendorId) {
      const existingVendor = allVendors.find(
        (vendor) => vendor._id === editingPayment.paidToVendorId,
      );
      if (existingVendor) byId.set(existingVendor._id, existingVendor);
    }
    return [...byId.values()];
  }, [activeVendors, allVendors, editingPayment]);

  const stages = (stagesQuery.data?.data ?? []).filter((stage) => !stage.isDeleted);
  const formStages = useMemo(() => {
    const byId = new Map(stages.map((stage) => [stage._id, stage]));
    if (editingPayment?.stageId) {
      const oldStage = stagesQuery.data?.data.find(
        (stage) => stage._id === editingPayment.stageId,
      );
      if (oldStage) byId.set(oldStage._id, oldStage);
    }
    return [...byId.values()];
  }, [editingPayment, stages, stagesQuery.data?.data]);

  const vendorNames = useMemo(
    () =>
      new Map(
        allVendors.map((vendor) => [
          vendor._id,
          `${vendor.name}${vendor.isDeleted ? " (deleted)" : vendor.status === "INACTIVE" ? " (inactive)" : ""}`,
        ]),
      ),
    [allVendors],
  );
  const stageNames = useMemo(
    () =>
      new Map(
        (stagesQuery.data?.data ?? []).map((stage) => [
          stage._id,
          `${stage.name}${stage.isDeleted ? " (deleted)" : ""}`,
        ]),
      ),
    [stagesQuery.data?.data],
  );

  const contracts = useMemo(
    () => contractsQuery.data?.data.items ?? [],
    [contractsQuery.data?.data.items],
  );
  const supplierAgreements = useMemo(
    () => supplierAgreementsQuery.data?.data.items ?? [],
    [supplierAgreementsQuery.data?.data.items],
  );

  const contractLabels = useMemo(
    () =>
      new Map(
        contracts.map((c) => [
          c.id,
          `${vendorNames.get(c.vendorId) ?? "Vendor"} · ${c.contractType} (${formatPaymentAmount(c.estimatedAmount)})`,
        ]),
      ),
    [contracts, vendorNames],
  );

  const agreementLabels = useMemo(
    () =>
      new Map(
        supplierAgreements.map((a) => [
          a.id,
          `${vendorNames.get(a.vendorId) ?? "Supplier"} · ${formatPaymentDate(a.startDate)}`,
        ]),
      ),
    [supplierAgreements, vendorNames],
  );

  const extraFilterChips: Array<{ key: string; label: string }> = [];
  if (vendorId) {
    extraFilterChips.push({
      key: "vendorId",
      label: `Vendor: ${vendorNames.get(vendorId) ?? vendorId.slice(-6)}`,
    });
  }
  if (stageId) {
    extraFilterChips.push({
      key: "stageId",
      label: `Stage: ${stageNames.get(stageId) ?? stageId.slice(-6)}`,
    });
  }
  if (paidByUserId) {
    extraFilterChips.push({
      key: "paidByUserId",
      label:
        paidByUserId === user?.id
          ? `Paid by: ${user.name}`
          : `Paid by: Member (${paidByUserId.slice(-6)})`,
    });
  }
  if (relatedContractId) {
    extraFilterChips.push({
      key: "relatedContractId",
      label: `Contract: ${contractLabels.get(relatedContractId) ?? relatedContractId.slice(-6)}`,
    });
  }
  if (relatedSupplierAgreementId) {
    extraFilterChips.push({
      key: "relatedSupplierAgreementId",
      label: `Agreement: ${agreementLabels.get(relatedSupplierAgreementId) ?? relatedSupplierAgreementId.slice(-6)}`,
    });
  }
  if (fromDate) {
    extraFilterChips.push({
      key: "fromDate",
      label: `From: ${formatPaymentDate(fromDate)}`,
    });
  }
  if (toDate) {
    extraFilterChips.push({
      key: "toDate",
      label: `To: ${formatPaymentDate(toDate)}`,
    });
  }

  const hasFilters = Boolean(
    search.trim() ||
      paymentType ||
      method ||
      hasReceipt ||
      verificationStatus ||
      vendorId ||
      paidByUserId ||
      stageId ||
      relatedContractId ||
      relatedSupplierAgreementId ||
      fromDate ||
      toDate ||
      includeDeleted,
  );
  const optionsLoading =
    vendorsQuery.isLoading || vendorDirectoryQuery.isLoading || stagesQuery.isLoading;
  const optionsError =
    vendorsQuery.isError || vendorDirectoryQuery.isError || stagesQuery.isError
      ? "Could not load vendors or construction stages. Retry before saving."
      : undefined;
  const isSubmitting = createMutation.isPending || updateMutation.isPending;

  useEffect(() => {
    if (!paymentsQuery.isSuccess || !pagination) return;
    const lastValidPage = Math.max(1, pagination.totalPages);
    if (page <= lastValidPage) return;
    const timeoutId = window.setTimeout(() => setPage(lastValidPage), 0);
    return () => window.clearTimeout(timeoutId);
  }, [page, pagination, paymentsQuery.isSuccess]);

  const resetPage = () => setPage(1);
  const clearFilters = () => {
    updateParams({
      q: null,
      paymentType: null,
      method: null,
      hasReceipt: null,
      verificationStatus: null,
      vendorId: null,
      paidByUserId: null,
      stageId: null,
      relatedContractId: null,
      relatedSupplierAgreementId: null,
      fromDate: null,
      toDate: null,
      deletedOnly: null,
    });
  };

  const openCreate = () => {
    setEditingPayment(null);
    updateParams({ action: "new" }, false);
  };

  const openDetails = (payment: Payment) => {
    updateParams({ open: payment.id }, false);
  };

  const closeDetails = () => {
    updateParams({ open: null }, false);
  };

  const closeForm = () => {
    if (!isSubmitting) {
      setEditingPayment(null);
      if (actionNew) updateParams({ action: null }, false);
    }
  };

  const handleSubmit = async (values: PaymentFormValues) => {
    if (!user?.id) {
      toast.error("Your session could not be identified. Sign in again.");
      return;
    }

    const trimmedRef = values.transactionReference?.trim();
    const commonPayload = {
      date: values.date,
      amount: values.amount,
      paidByUserId: values.paidByUserId || user.id,
      paidToVendorId: values.paidToVendorId || undefined,
      stageId: values.stageId || undefined,
      paymentType: values.paymentType,
      method: values.method,
      ...(values.method === "UPI"
        ? {
            upiApp: values.upiApp,
            transactionReference: trimmedRef,
          }
        : values.method !== "CASH" && trimmedRef
          ? { transactionReference: trimmedRef }
          : {}),
      ...(values.relatedContractId?.trim()
        ? { relatedContractId: values.relatedContractId.trim() }
        : {}),
      ...(values.relatedSupplierAgreementId?.trim()
        ? {
            relatedSupplierAgreementId: values.relatedSupplierAgreementId.trim(),
          }
        : {}),
    };

    try {
      if (editingPayment) {
        const payload = {
          ...commonPayload,
          paidToVendorId: values.paidToVendorId || null,
          stageId: values.stageId || null,
          upiApp: values.method === "UPI" ? values.upiApp : null,
          transactionReference:
            values.method === "CASH" ? null : trimmedRef || null,
          notes: values.notes?.trim() || null,
          ...(values.relatedContractId?.trim()
            ? { relatedContractId: values.relatedContractId.trim() }
            : { relatedContractId: null }),
          ...(values.relatedSupplierAgreementId?.trim()
            ? {
                relatedSupplierAgreementId:
                  values.relatedSupplierAgreementId.trim(),
              }
            : { relatedSupplierAgreementId: null }),
        };
        const response = await updateMutation.mutateAsync({
          paymentId: editingPayment.id,
          payload,
        });
        toast.success(`${response.data.paymentNo} updated`);
      } else {
        const notes = values.notes?.trim();
        const response = await createMutation.mutateAsync({
          ...commonPayload,
          ...(notes ? { notes } : {}),
        });
        toast.success(`${response.data.paymentNo} recorded`);
        resetPage();
      }
      setEditingPayment(null);
      if (actionNew) updateParams({ action: null }, false);
    } catch (error) {
      toast.error(getMutationErrorMessage(error, "Unable to save payment"));
    }
  };

  const handleVerify = async (payment: Payment) => {
    try {
      const response = await verifyMutation.mutateAsync(payment.id);
      toast.success(`${response.data.paymentNo} verified`);
    } catch (error) {
      toast.error(getMutationErrorMessage(error, "Unable to verify payment"));
    }
  };

  const handleRestore = async (payment: Payment) => {
    try {
      const response = await restoreMutation.mutateAsync(payment.id);
      if (openId === payment.id) closeDetails();
      toast.success(`${response.data.paymentNo} restored`);
    } catch (error) {
      toast.error(getMutationErrorMessage(error, "Unable to restore payment"));
    }
  };

  const handleDelete = async () => {
    if (!deletingPayment) return;
    try {
      const response = await deleteMutation.mutateAsync(deletingPayment.id);
      setDeletingPayment(null);
      if (openId === deletingPayment.id) closeDetails();
      toast(`${response.data.paymentNo} removed from the active list`, {
        action: {
          label: "Restore",
          onClick: () => {
            void handleRestore(response.data);
          },
        },
        duration: 10000,
      });
    } catch (error) {
      toast.error(getMutationErrorMessage(error, "Unable to remove payment"));
    }
  };

  return (
    <MotionPage className="mx-auto w-full max-w-7xl space-y-4 px-3 py-4 sm:space-y-5 sm:px-6 sm:py-6 lg:px-8">
      <PaymentHeader count={pagination?.total ?? payments.length} onAdd={openCreate} />

      <PaymentFilters
        search={search}
        paymentType={paymentType}
        method={method}
        hasReceipt={hasReceipt}
        verificationStatus={verificationStatus}
        includeDeleted={includeDeleted}
        onSearchChange={(value) => updateParams({ q: value })}
        onPaymentTypeChange={(value) => updateParams({ paymentType: value })}
        onMethodChange={(value) => updateParams({ method: value })}
        onReceiptChange={(value) => updateParams({ hasReceipt: value })}
        onVerificationChange={(value) =>
          updateParams({ verificationStatus: value })
        }
        onIncludeDeletedChange={(value) =>
          updateParams({ deletedOnly: value ? "true" : null })
        }
        onClear={clearFilters}
      />

      {extraFilterChips.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          {extraFilterChips.map((chip) => (
            <button
              key={chip.key}
              type="button"
              onClick={() => updateParams({ [chip.key]: null })}
              className="inline-flex min-h-8 items-center gap-1.5 rounded-full border border-brand/30 bg-brand-soft px-3 py-1 text-xs font-medium text-brand transition-opacity hover:opacity-85"
              title="Remove filter"
            >
              <span>{chip.label}</span>
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          ))}
        </div>
      )}

      {paymentsQuery.isFetching && !paymentsQuery.isLoading && (
        <UpdatingBanner message="Updating payment results…" />
      )}

      {paymentsQuery.isLoading && <PaymentLoadingState />}

      {paymentsQuery.isError && (
        <PaymentErrorState
          message="Unable to load payments. Check your connection and try again."
          onRetry={() => void paymentsQuery.refetch()}
        />
      )}

      {paymentsQuery.isSuccess && payments.length === 0 && (
        <PaymentEmptyState
          hasFilters={hasFilters}
          onAdd={openCreate}
          onClear={clearFilters}
        />
      )}

      {paymentsQuery.isSuccess && payments.length > 0 && (
        <>
          <PaymentList
            payments={payments}
            vendorNames={vendorNames}
            stageNames={stageNames}
            verifyingId={verifyMutation.isPending ? verifyMutation.variables : undefined}
            restoringId={restoreMutation.isPending ? restoreMutation.variables : undefined}
            onDetails={openDetails}
            onEdit={(payment) => {
              setEditingPayment(payment);
            }}
            onVerify={(payment) => void handleVerify(payment)}
            onDelete={setDeletingPayment}
            onRestore={(payment) => void handleRestore(payment)}
            onFilterType={(value) => updateParams({ paymentType: value })}
            onFilterMethod={(value) => updateParams({ method: value })}
            onFilterVerification={(value) =>
              updateParams({ verificationStatus: value })
            }
          />

          {pagination && (
            <PaginationBar
              page={pagination.page}
              totalPages={pagination.totalPages}
              totalItems={pagination.total}
              itemLabel="payments"
              hasPreviousPage={pagination.hasPreviousPage}
              hasNextPage={pagination.hasNextPage}
              onPageChange={setPage}
              ariaLabel="Payment pages"
            />
          )}
        </>
      )}

      <PaymentFormDialog
        open={formOpen}
        payment={editingPayment}
        prefill={prefill}
        vendors={formVendors.map((vendor) => ({
          id: vendor._id,
          name: vendor.name,
          status: vendor.status,
          isDeleted: vendor.isDeleted,
        }))}
        stages={formStages.map((stage) => ({
          id: stage._id,
          name: stage.name,
          isDeleted: stage.isDeleted,
        }))}
        contracts={contracts}
        supplierAgreements={supplierAgreements}
        vendorNames={vendorNames}
        currentUserId={user?.id ?? ""}
        optionsLoading={optionsLoading}
        optionsError={optionsError}
        isSubmitting={isSubmitting}
        onSubmit={handleSubmit}
        onClose={closeForm}
      />

      <PaymentDeleteDialog
        payment={deletingPayment}
        isDeleting={deleteMutation.isPending}
        onClose={() => {
          if (!deleteMutation.isPending) setDeletingPayment(null);
        }}
        onConfirm={() => void handleDelete()}
      />

      <PaymentDetailsDialog
        payment={detailPayment}
        currentUserId={user?.id ?? ""}
        currentUserName={user?.name ?? "You"}
        vendorName={
          detailPayment?.paidToVendorId
            ? (vendorNames.get(detailPayment.paidToVendorId) ?? "Vendor unavailable")
            : ""
        }
        stageName={
          detailPayment?.stageId
            ? (stageNames.get(detailPayment.stageId) ?? "Stage unavailable")
            : ""
        }
        contractLabel={
          detailPayment?.relatedContractId
            ? contractLabels.get(detailPayment.relatedContractId)
            : undefined
        }
        agreementLabel={
          detailPayment?.relatedSupplierAgreementId
            ? agreementLabels.get(detailPayment.relatedSupplierAgreementId)
            : undefined
        }
        isVerifying={
          verifyMutation.isPending &&
          verifyMutation.variables === detailPayment?.id
        }
        isRestoring={
          restoreMutation.isPending &&
          restoreMutation.variables === detailPayment?.id
        }
        onClose={closeDetails}
        onEdit={(payment) => {
          closeDetails();
          setEditingPayment(payment);
        }}
        onVerify={(payment) => void handleVerify(payment)}
        onDelete={setDeletingPayment}
        onRestore={(payment) => void handleRestore(payment)}
      />
    </MotionPage>
  );
}
