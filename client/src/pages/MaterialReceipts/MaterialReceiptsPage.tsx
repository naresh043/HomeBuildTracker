import axios from "axios";
import { X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { toast } from "sonner";

import MaterialReceiptDeleteDialog from "@/components/material-receipts/MaterialReceiptDeleteDialog";
import MaterialReceiptDetailsDialog from "@/components/material-receipts/MaterialReceiptDetailsDialog";
import MaterialReceiptEmptyState from "@/components/material-receipts/MaterialReceiptEmptyState";
import MaterialReceiptErrorState from "@/components/material-receipts/MaterialReceiptErrorState";
import MaterialReceiptFilters from "@/components/material-receipts/MaterialReceiptFilters";
import MaterialReceiptFormDialog from "@/components/material-receipts/MaterialReceiptFormDialog";
import MaterialReceiptHeader from "@/components/material-receipts/MaterialReceiptHeader";
import MaterialReceiptList from "@/components/material-receipts/MaterialReceiptList";
import MaterialReceiptLoadingState from "@/components/material-receipts/MaterialReceiptLoadingState";
import { PaginationBar, UpdatingBanner } from "@/components/ui/states";
import { useIsGuest } from "@/features/auth/useIsGuest";
import {
  useActiveVendorsQuery,
  useVendorsQuery,
} from "@/features/vendors/vendor.queries";
import { useMaterialsQuery } from "@/features/materials/material.queries";
import { useStagesQuery } from "@/features/stages/stage.queries";
import { useSupplierAgreementsQuery } from "@/features/supplier-agreements/supplier-agreement.queries";
import {
  useCreateMaterialReceiptMutation,
  useDeleteMaterialReceiptMutation,
  useRestoreMaterialReceiptMutation,
  useUpdateMaterialReceiptMutation,
  useVerifyMaterialReceiptMutation,
} from "@/features/material-receipts/material-receipt.mutations";
import {
  useMaterialReceiptQuery,
  useMaterialReceiptsQuery,
} from "@/features/material-receipts/material-receipt.queries";
import type { MaterialReceiptFormValues } from "@/features/material-receipts/material-receipt.schema";
import type {
  MaterialReceipt,
  MaterialReceiptListParams,
  MaterialReceiptVerificationStatus,
  UpdateMaterialReceiptRequest,
} from "@/features/material-receipts/material-receipt.types";
import {
  formatReceiptCurrency,
  formatReceiptDate,
} from "@/features/material-receipts/material-receipt.utils";
import { MotionPage } from "@/lib/motion";

const PAGE_SIZE = 20;

const VALID_VERIFICATION = new Set<MaterialReceiptVerificationStatus>([
  "NEEDS_VERIFICATION",
  "VERIFIED",
]);

const getMutationErrorMessage = (error: unknown, fallback: string): string => {
  if (axios.isAxiosError<{ message?: string }>(error)) {
    return error.response?.data?.message ?? fallback;
  }
  return error instanceof Error ? error.message : fallback;
};

export default function MaterialReceiptsPage() {
  const isGuest = useIsGuest();
  const [searchParams, setSearchParams] = useSearchParams();
  const [page, setPage] = useState(1);
  const [editingReceipt, setEditingReceipt] = useState<MaterialReceipt | null>(null);
  const [deletingReceipt, setDeletingReceipt] = useState<MaterialReceipt | null>(null);

  const search = searchParams.get("q") ?? "";
  const vendorId = searchParams.get("vendorId") ?? "";
  const materialId = searchParams.get("materialId") ?? "";
  const stageId = searchParams.get("stageId") ?? "";
  const agreementId = searchParams.get("agreementId") ?? "";
  const rawVerification = searchParams.get("verificationStatus") ?? "";
  const verificationStatus: MaterialReceiptVerificationStatus | "" =
    VALID_VERIFICATION.has(rawVerification as MaterialReceiptVerificationStatus)
      ? (rawVerification as MaterialReceiptVerificationStatus)
      : "";
  const fromDate = searchParams.get("fromDate") ?? "";
  const toDate = searchParams.get("toDate") ?? "";
  const includeDeleted = searchParams.get("deletedOnly") === "true";
  const openId = searchParams.get("open") ?? "";
  const actionNew = !isGuest && searchParams.get("action") === "new";
  const formOpen = Boolean(editingReceipt) || actionNew;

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

  const prefill = useMemo<Partial<MaterialReceiptFormValues> | undefined>(() => {
    if (!actionNew) return undefined;
    const values: Partial<MaterialReceiptFormValues> = {};
    if (vendorId) values.vendorId = vendorId;
    if (materialId) values.materialId = materialId;
    if (stageId) values.stageId = stageId;
    if (agreementId) values.agreementId = agreementId;
    return Object.keys(values).length ? values : undefined;
  }, [actionNew, agreementId, materialId, stageId, vendorId]);

  const params: MaterialReceiptListParams = {
    page,
    limit: PAGE_SIZE,
    q: search.trim() || undefined,
    vendorId: vendorId || undefined,
    materialId: materialId || undefined,
    stageId: stageId || undefined,
    agreementId: agreementId || undefined,
    verificationStatus: verificationStatus || undefined,
    fromDate: fromDate || undefined,
    toDate: toDate || undefined,
    includeDeleted: includeDeleted || undefined,
    deletedOnly: includeDeleted || undefined,
  };

  const receiptsQuery = useMaterialReceiptsQuery(params);
  const vendorsQuery = useActiveVendorsQuery();
  const vendorDirectoryQuery = useVendorsQuery({
    page: 1,
    limit: 100,
    includeDeleted: true,
  });
  const materialsQuery = useMaterialsQuery({
    page: 1,
    limit: 100,
    includeDeleted: true,
  });
  const stagesQuery = useStagesQuery(true);
  const agreementsQuery = useSupplierAgreementsQuery({
    page: 1,
    limit: 100,
    includeDeleted: true,
  });

  const createMutation = useCreateMaterialReceiptMutation();
  const updateMutation = useUpdateMaterialReceiptMutation();
  const verifyMutation = useVerifyMaterialReceiptMutation();
  const deleteMutation = useDeleteMaterialReceiptMutation();
  const restoreMutation = useRestoreMaterialReceiptMutation();

  const receipts = useMemo(
    () => receiptsQuery.data?.data.items ?? [],
    [receiptsQuery.data?.data.items],
  );

  const matchedDetailReceipt = useMemo(
    () => (openId ? receipts.find((item) => item.id === openId) : undefined),
    [openId, receipts],
  );
  const singleReceiptQuery = useMaterialReceiptQuery(
    openId,
    Boolean(openId && !matchedDetailReceipt),
    includeDeleted,
  );
  const detailReceipt = openId
    ? (matchedDetailReceipt ?? singleReceiptQuery.data?.data ?? null)
    : null;

  const vendors = (vendorsQuery.data?.data ?? []).filter(
    (vendor) => !vendor.isDeleted && vendor.status === "ACTIVE",
  );
  const allVendors = useMemo(() => {
    const directory = vendorDirectoryQuery.data?.data.vendors ?? [];
    const byId = new Map(directory.map((vendor) => [vendor._id, vendor]));
    for (const vendor of vendors) byId.set(vendor._id, vendor);
    return [...byId.values()];
  }, [vendorDirectoryQuery.data?.data.vendors, vendors]);

  const formVendors = useMemo(() => {
    const byId = new Map(vendors.map((vendor) => [vendor._id, vendor]));
    const existingVendor =
      editingReceipt &&
      allVendors.find((vendor) => vendor._id === editingReceipt.vendorId);
    if (existingVendor) byId.set(existingVendor._id, existingVendor);
    return [...byId.values()];
  }, [allVendors, editingReceipt, vendors]);

  const allMaterials = useMemo(
    () => materialsQuery.data?.data.materials ?? [],
    [materialsQuery.data?.data.materials],
  );
  const materials = useMemo(
    () => allMaterials.filter((material) => !material.isDeleted),
    [allMaterials],
  );
  const formMaterials = useMemo(() => {
    const byId = new Map(materials.map((material) => [material._id, material]));
    if (editingReceipt?.materialId) {
      const existing = allMaterials.find(
        (m) => m._id === editingReceipt.materialId,
      );
      if (existing) byId.set(existing._id, existing);
    }
    return [...byId.values()];
  }, [allMaterials, editingReceipt, materials]);

  const allStages = useMemo(
    () => stagesQuery.data?.data ?? [],
    [stagesQuery.data?.data],
  );
  const stages = useMemo(
    () => allStages.filter((stage) => !stage.isDeleted),
    [allStages],
  );
  const formStages = useMemo(() => {
    const byId = new Map(stages.map((stage) => [stage._id, stage]));
    if (editingReceipt?.stageId) {
      const existing = allStages.find((s) => s._id === editingReceipt.stageId);
      if (existing) byId.set(existing._id, existing);
    }
    return [...byId.values()];
  }, [allStages, editingReceipt, stages]);

  const agreements = useMemo(
    () => agreementsQuery.data?.data.items ?? [],
    [agreementsQuery.data?.data.items],
  );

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
  const materialNames = useMemo(
    () =>
      new Map(
        allMaterials.map((material) => [
          material._id,
          `${material.name}${material.isDeleted ? " (deleted)" : ""}`,
        ]),
      ),
    [allMaterials],
  );
  const stageNames = useMemo(
    () =>
      new Map(
        allStages.map((stage) => [
          stage._id,
          `${stage.name}${stage.isDeleted ? " (deleted)" : ""}`,
        ]),
      ),
    [allStages],
  );
  const agreementLabels = useMemo(
    () =>
      new Map(
        agreements.map((agreement) => [
          agreement.id,
          `${vendorNames.get(agreement.vendorId) ?? "Supplier"} (${formatReceiptDate(agreement.startDate)})`,
        ]),
      ),
    [agreements, vendorNames],
  );

  const hasFilters = Boolean(
    search.trim() ||
      vendorId ||
      materialId ||
      stageId ||
      agreementId ||
      verificationStatus ||
      fromDate ||
      toDate ||
      includeDeleted,
  );
  const optionsLoading =
    vendorsQuery.isLoading || materialsQuery.isLoading || stagesQuery.isLoading;
  const optionsError =
    vendorsQuery.isError || materialsQuery.isError || stagesQuery.isError
      ? "Could not load vendors, materials, or stages. Please retry before saving a receipt."
      : undefined;
  const isSubmitting = createMutation.isPending || updateMutation.isPending;

  useEffect(() => {
    const pagination = receiptsQuery.data?.data.pagination;
    if (!receiptsQuery.isSuccess || !pagination) return;
    const lastValidPage = Math.max(1, pagination.totalPages);
    if (page <= lastValidPage) return;
    const timeoutId = window.setTimeout(() => setPage(lastValidPage), 0);
    return () => window.clearTimeout(timeoutId);
  }, [page, receiptsQuery.data?.data.pagination, receiptsQuery.isSuccess]);

  const clearFilters = () => {
    updateParams({
      q: null,
      vendorId: null,
      materialId: null,
      stageId: null,
      agreementId: null,
      verificationStatus: null,
      fromDate: null,
      toDate: null,
      deletedOnly: null,
    });
  };

  const openCreate = () => {
    setEditingReceipt(null);
    updateParams({ action: "new" }, false);
  };

  const openDetails = (receipt: MaterialReceipt) => {
    updateParams({ open: receipt.id }, false);
  };

  const closeDetails = () => {
    updateParams({ open: null }, false);
  };

  const closeForm = () => {
    if (!isSubmitting) {
      setEditingReceipt(null);
      if (actionNew) updateParams({ action: null }, false);
    }
  };

  const handleSubmit = async (values: MaterialReceiptFormValues) => {
    const sharedPayload = {
      vendorId: values.vendorId,
      materialId: values.materialId,
      stageId: values.stageId,
      date: values.date,
      quantity: values.quantity,
      unit: values.unit,
      unitPrice: values.unitPrice,
    };

    try {
      if (editingReceipt) {
        const payload: UpdateMaterialReceiptRequest = {};
        if (values.vendorId !== editingReceipt.vendorId) payload.vendorId = values.vendorId;
        if (values.materialId !== editingReceipt.materialId) payload.materialId = values.materialId;
        if (values.stageId !== editingReceipt.stageId) payload.stageId = values.stageId;
        if (values.date !== editingReceipt.date.slice(0, 10)) payload.date = values.date;
        if (values.quantity !== editingReceipt.quantity) payload.quantity = values.quantity;
        if (values.unit !== editingReceipt.unit) payload.unit = values.unit;
        if (values.unitPrice !== editingReceipt.unitPrice) payload.unitPrice = values.unitPrice;
        const nextAgreementId = values.agreementId?.trim() || null;
        if (nextAgreementId !== (editingReceipt.agreementId ?? null)) {
          payload.agreementId = nextAgreementId;
        }
        const notes = values.notes.trim();
        if (notes !== (editingReceipt.notes?.trim() ?? "")) {
          payload.notes = notes || null;
        }

        if (!Object.keys(payload).length) {
          toast.info("No receipt details were changed");
          setEditingReceipt(null);
          if (actionNew) updateParams({ action: null }, false);
          return;
        }

        const response = await updateMutation.mutateAsync({
          receiptId: editingReceipt.id,
          payload,
        });
        toast.success(
          `${response.data.receiptNo} updated · Total ${formatReceiptCurrency(response.data.totalAmount)}`,
        );
      } else {
        const notes = values.notes.trim();
        const nextAgreementId = values.agreementId?.trim();
        const response = await createMutation.mutateAsync({
          ...sharedPayload,
          ...(nextAgreementId ? { agreementId: nextAgreementId } : {}),
          ...(notes ? { notes } : {}),
        });
        toast.success(
          `${response.data.receiptNo} recorded · Total ${formatReceiptCurrency(response.data.totalAmount)}`,
        );
      }
      setEditingReceipt(null);
      if (actionNew) updateParams({ action: null }, false);
    } catch (error) {
      toast.error(
        getMutationErrorMessage(error, "Unable to save material receipt"),
      );
    }
  };

  const handleVerify = async (receipt: MaterialReceipt) => {
    try {
      const response = await verifyMutation.mutateAsync(receipt.id);
      toast.success(`${response.data.receiptNo} verified`);
    } catch (error) {
      toast.error(
        getMutationErrorMessage(error, "Unable to verify material receipt"),
      );
    }
  };

  const handleRestore = async (receipt: MaterialReceipt) => {
    try {
      const response = await restoreMutation.mutateAsync(receipt.id);
      if (openId === receipt.id) closeDetails();
      toast.success(`${response.data.receiptNo} restored`);
    } catch (error) {
      toast.error(
        getMutationErrorMessage(error, "Unable to restore material receipt"),
      );
    }
  };

  const handleDelete = async () => {
    if (!deletingReceipt) return;
    try {
      const response = await deleteMutation.mutateAsync(deletingReceipt.id);
      setDeletingReceipt(null);
      if (openId === deletingReceipt.id) closeDetails();
      toast(`${response.data.receiptNo} removed from the active list`, {
        action: {
          label: "Restore",
          onClick: () => {
            void handleRestore(response.data);
          },
        },
        duration: 10000,
      });
    } catch (error) {
      toast.error(
        getMutationErrorMessage(error, "Unable to remove material receipt"),
      );
    }
  };

  return (
    <MotionPage className="mx-auto w-full max-w-7xl space-y-4 px-3 py-4 sm:space-y-5 sm:px-6 sm:py-6 lg:px-8">
      <MaterialReceiptHeader
        count={receiptsQuery.data?.data.pagination.total ?? receipts.length}
        onAdd={openCreate}
      />

      <MaterialReceiptFilters
        search={search}
        vendorId={vendorId}
        materialId={materialId}
        stageId={stageId}
        verificationStatus={verificationStatus}
        fromDate={fromDate}
        toDate={toDate}
        includeDeleted={includeDeleted}
        vendors={allVendors}
        materials={materials}
        stages={stages}
        onSearchChange={(value) => updateParams({ q: value })}
        onVendorChange={(value) => updateParams({ vendorId: value })}
        onMaterialChange={(value) => updateParams({ materialId: value })}
        onStageChange={(value) => updateParams({ stageId: value })}
        onStatusChange={(value) => updateParams({ verificationStatus: value })}
        onFromDateChange={(value) => updateParams({ fromDate: value })}
        onToDateChange={(value) => updateParams({ toDate: value })}
        onIncludeDeletedChange={(value) =>
          updateParams({ deletedOnly: value ? "true" : null })
        }
        onClear={clearFilters}
      />

      {agreementId && (
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => updateParams({ agreementId: null })}
            className="inline-flex min-h-8 items-center gap-1.5 rounded-full border border-brand/30 bg-brand-soft px-3 py-1 text-xs font-medium text-brand transition-opacity hover:opacity-85"
            title="Remove agreement filter"
          >
            <span>
              Agreement: {agreementLabels.get(agreementId) ?? agreementId.slice(-6)}
            </span>
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      )}

      {receiptsQuery.isFetching && !receiptsQuery.isLoading && (
        <UpdatingBanner message="Updating material receipts…" />
      )}

      {receiptsQuery.isLoading && <MaterialReceiptLoadingState />}

      {receiptsQuery.isError && (
        <MaterialReceiptErrorState
          message="Unable to load material receipts. Check your connection and try again."
          onRetry={() => void receiptsQuery.refetch()}
        />
      )}

      {receiptsQuery.isSuccess && receipts.length === 0 && (
        <MaterialReceiptEmptyState
          hasFilters={hasFilters}
          onAdd={openCreate}
          onClear={clearFilters}
        />
      )}

      {receiptsQuery.isSuccess && receipts.length > 0 && (
        <>
          <MaterialReceiptList
            receipts={receipts}
            vendorNames={vendorNames}
            materialNames={materialNames}
            stageNames={stageNames}
            verifyingId={verifyMutation.isPending ? verifyMutation.variables : undefined}
            restoringId={restoreMutation.isPending ? restoreMutation.variables : undefined}
            onDetails={openDetails}
            onEdit={(receipt) => {
              setEditingReceipt(receipt);
            }}
            onVerify={(receipt) => void handleVerify(receipt)}
            onDelete={setDeletingReceipt}
            onRestore={(receipt) => void handleRestore(receipt)}
            onFilterVerification={(status) =>
              updateParams({ verificationStatus: status })
            }
          />

          <PaginationBar
            page={receiptsQuery.data.data.pagination.page}
            totalPages={receiptsQuery.data.data.pagination.totalPages}
            totalItems={receiptsQuery.data.data.pagination.total}
            itemLabel="receipts"
            hasPreviousPage={receiptsQuery.data.data.pagination.hasPreviousPage}
            hasNextPage={receiptsQuery.data.data.pagination.hasNextPage}
            onPageChange={setPage}
            ariaLabel="Material receipts pagination"
          />
        </>
      )}

      <MaterialReceiptFormDialog
        open={formOpen}
        receipt={editingReceipt}
        prefill={prefill}
        vendors={formVendors}
        materials={formMaterials}
        stages={formStages}
        agreements={agreements}
        optionsLoading={optionsLoading}
        optionsError={optionsError}
        isSubmitting={isSubmitting}
        onSubmit={handleSubmit}
        onClose={closeForm}
      />

      <MaterialReceiptDeleteDialog
        receipt={deletingReceipt}
        isDeleting={deleteMutation.isPending}
        onClose={() => {
          if (!deleteMutation.isPending) setDeletingReceipt(null);
        }}
        onConfirm={() => void handleDelete()}
      />

      <MaterialReceiptDetailsDialog
        receipt={detailReceipt}
        vendorNames={vendorNames}
        materialNames={materialNames}
        stageNames={stageNames}
        agreementLabels={agreementLabels}
        isVerifying={
          verifyMutation.isPending &&
          verifyMutation.variables === detailReceipt?.id
        }
        isRestoring={
          restoreMutation.isPending &&
          restoreMutation.variables === detailReceipt?.id
        }
        onClose={closeDetails}
        onEdit={(receipt) => {
          setEditingReceipt(receipt);
        }}
        onVerify={(receipt) => void handleVerify(receipt)}
        onDelete={setDeletingReceipt}
        onRestore={(receipt) => void handleRestore(receipt)}
      />
    </MotionPage>
  );
}
