import axios from "axios";
import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import SupplierAgreementDeleteDialog from "@/components/supplier-agreements/SupplierAgreementDeleteDialog";
import SupplierAgreementDetailsDialog from "@/components/supplier-agreements/SupplierAgreementDetailsDialog";
import SupplierAgreementEmptyState from "@/components/supplier-agreements/SupplierAgreementEmptyState";
import SupplierAgreementErrorState from "@/components/supplier-agreements/SupplierAgreementErrorState";
import SupplierAgreementFilters, {
  type SupplierAgreementFilterValues,
} from "@/components/supplier-agreements/SupplierAgreementFilters";
import SupplierAgreementFormDialog from "@/components/supplier-agreements/SupplierAgreementFormDialog";
import SupplierAgreementHeader from "@/components/supplier-agreements/SupplierAgreementHeader";
import SupplierAgreementList from "@/components/supplier-agreements/SupplierAgreementList";
import SupplierAgreementLoadingState from "@/components/supplier-agreements/SupplierAgreementLoadingState";
import SupplierAgreementPagination from "@/components/supplier-agreements/SupplierAgreementPagination";
import { UpdatingBanner } from "@/components/ui/states";
import { useIsGuest } from "@/features/auth/useIsGuest";
import { useMaterialsQuery } from "@/features/materials/material.queries";
import type { Material } from "@/features/materials/material.types";
import type { SupplierAgreementFormValues } from "@/features/supplier-agreements/supplier-agreement.schema";
import {
  useCreateSupplierAgreementMutation,
  useDeleteSupplierAgreementMutation,
  useRestoreSupplierAgreementMutation,
  useUpdateSupplierAgreementMutation,
} from "@/features/supplier-agreements/supplier-agreement.mutations";
import {
  useSupplierAgreementQuery,
  useSupplierAgreementsQuery,
} from "@/features/supplier-agreements/supplier-agreement.queries";
import type {
  SupplierAgreement,
  SupplierAgreementQueryParams,
} from "@/features/supplier-agreements/supplier-agreement.types";
import { useVendorsQuery } from "@/features/vendors/vendor.queries";
import type { Vendor } from "@/features/vendors/vendor.types";
import { MotionPage } from "@/lib/motion";

const EMPTY_FILTERS: SupplierAgreementFilterValues = {
  q: "",
  vendorId: "",
  status: "",
};
const EMPTY_VENDORS: Vendor[] = [];
const EMPTY_MATERIALS: Material[] = [];

const getErrorMessage = (error: unknown, fallback: string) =>
  axios.isAxiosError<{ message?: string }>(error)
    ? error.response?.data?.message ?? fallback
    : error instanceof Error
      ? error.message
      : fallback;

export default function SupplierAgreementsPage() {
  const isGuest = useIsGuest();
  const [searchParams, setSearchParams] = useSearchParams();
  const [filters, setFilters] = useState<SupplierAgreementFilterValues>(() => ({
    q: searchParams.get("q") ?? "",
    vendorId: searchParams.get("vendorId") ?? "",
    status: searchParams.get("status") ?? "",
  }));
  const [includeDeleted, setIncludeDeleted] = useState(
    () => searchParams.get("deletedOnly") === "true",
  );
  const [page, setPage] = useState(1);
  const [editingAgreement, setEditingAgreement] =
    useState<SupplierAgreement | null>(null);
  const [deletingAgreement, setDeletingAgreement] =
    useState<SupplierAgreement | null>(null);

  const openId = searchParams.get("open") ?? "";
  const actionNew = !isGuest && searchParams.get("action") === "new";
  const formDialogOpen = Boolean(editingAgreement) || actionNew;

  const updateParams = (updates: Record<string, string | null | undefined>) => {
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
  };

  const vendorsQuery = useVendorsQuery({ page: 1, limit: 100, includeDeleted: true });
  const materialsQuery = useMaterialsQuery({ page: 1, limit: 100, includeDeleted: true });
  const vendors = vendorsQuery.data?.data.vendors ?? EMPTY_VENDORS;
  const materials = materialsQuery.data?.data.materials ?? EMPTY_MATERIALS;

  const params: SupplierAgreementQueryParams = useMemo(
    () => ({
      page,
      limit: 20,
      includeDeleted,
      deletedOnly: includeDeleted,
      ...(filters.q.trim() && { q: filters.q.trim() }),
      ...(filters.vendorId && { vendorId: filters.vendorId }),
      ...(filters.status && {
        status: filters.status as SupplierAgreementQueryParams["status"],
      }),
    }),
    [filters, includeDeleted, page],
  );

  const agreementsQuery = useSupplierAgreementsQuery(params);
  const createMutation = useCreateSupplierAgreementMutation();
  const updateMutation = useUpdateSupplierAgreementMutation();
  const deleteMutation = useDeleteSupplierAgreementMutation();
  const restoreMutation = useRestoreSupplierAgreementMutation();

  const agreements = useMemo(
    () => agreementsQuery.data?.data.items ?? [],
    [agreementsQuery.data?.data.items],
  );
  const matchedDetailsAgreement = useMemo(
    () => (openId ? agreements.find((item) => item.id === openId) : undefined),
    [agreements, openId],
  );
  const openAgreementQuery = useSupplierAgreementQuery(
    openId && !matchedDetailsAgreement ? openId : "",
    includeDeleted,
  );
  const detailsAgreement = openId
    ? (matchedDetailsAgreement ?? openAgreementQuery.data?.data ?? null)
    : null;
  const pagination = agreementsQuery.data?.data.pagination;
  const hasFilters = Boolean(
    filters.q.trim() || filters.vendorId || filters.status || includeDeleted,
  );
  const isSubmitting = createMutation.isPending || updateMutation.isPending;

  const openDetails = (agreement: SupplierAgreement) => {
    updateParams({ open: agreement.id });
  };

  const closeDetails = () => {
    updateParams({ open: null });
  };

  const openCreate = () => {
    setDeletingAgreement(null);
    setEditingAgreement(null);
    updateParams({ open: null, action: "new" });
  };

  const openEdit = (agreement: SupplierAgreement) => {
    setDeletingAgreement(null);
    setEditingAgreement(agreement);
    updateParams({ open: null });
  };

  const closeForm = () => {
    if (!isSubmitting) {
      setEditingAgreement(null);
      if (actionNew) updateParams({ action: null });
    }
  };

  const onFilterChange = (
    key: keyof SupplierAgreementFilterValues,
    value: string,
  ) => {
    setFilters((current) => ({ ...current, [key]: value }));
    setPage(1);
  };

  const clearFilters = () => {
    setFilters(EMPTY_FILTERS);
    setIncludeDeleted(false);
    setPage(1);
    setSearchParams({}, { replace: true });
  };

  const handleSubmit = async (values: SupplierAgreementFormValues) => {
    try {
      if (editingAgreement) {
        await updateMutation.mutateAsync({
          id: editingAgreement.id,
          payload: {
            vendorId: values.vendorId,
            materialIds: [...new Set(values.materialIds)],
            advanceAmount: Number(values.advanceAmount),
            startDate: values.startDate,
            status: values.status,
            notes: values.notes.trim() || null,
          },
        });
        toast.success("Supplier agreement updated");
      } else {
        await createMutation.mutateAsync({
          vendorId: values.vendorId,
          materialIds: [...new Set(values.materialIds)],
          advanceAmount: Number(values.advanceAmount),
          startDate: values.startDate,
          status: values.status,
          notes: values.notes.trim() || undefined,
        });
        setPage(1);
        setIncludeDeleted(false);
        toast.success("Supplier agreement created");
      }
      setEditingAgreement(null);
      if (actionNew) updateParams({ action: null });
    } catch (error) {
      toast.error(getErrorMessage(error, "Unable to save supplier agreement"));
    }
  };

  const handleDelete = async () => {
    if (!deletingAgreement) return;
    try {
      await deleteMutation.mutateAsync(deletingAgreement.id);
      setDeletingAgreement(null);
      if (openId === deletingAgreement.id) closeDetails();
      toast.success("Supplier agreement archived", {
        description: "You can restore it from archived agreements.",
      });
    } catch (error) {
      toast.error(
        getErrorMessage(error, "Unable to archive supplier agreement"),
      );
    }
  };

  const handleRestore = async (agreement: SupplierAgreement) => {
    try {
      await restoreMutation.mutateAsync(agreement.id);
      if (openId === agreement.id) closeDetails();
      toast.success("Supplier agreement restored");
    } catch (error) {
      toast.error(
        getErrorMessage(error, "Unable to restore supplier agreement"),
      );
    }
  };

  return (
    <MotionPage className="mx-auto w-full max-w-7xl space-y-4 px-3 py-4 sm:space-y-5 sm:px-6 sm:py-6 lg:px-8">
      <SupplierAgreementHeader
        count={pagination?.total ?? agreements.length}
        onAdd={openCreate}
      />

      <SupplierAgreementFilters
        values={filters}
        vendors={vendors}
        includeDeleted={includeDeleted}
        onChange={onFilterChange}
        onDeletedChange={(value) => {
          setIncludeDeleted(value);
          setPage(1);
        }}
        onClear={clearFilters}
      />

      {vendorsQuery.isError && (
        <p
          role="alert"
          className="rounded-xl border border-warning/40 bg-warning/10 p-3.5 text-sm text-warning-foreground"
        >
          Vendors could not be loaded.{" "}
          <button
            type="button"
            onClick={() => void vendorsQuery.refetch()}
            className="font-medium underline"
          >
            Retry
          </button>
        </p>
      )}

      {materialsQuery.isError && (
        <p
          role="alert"
          className="rounded-xl border border-warning/40 bg-warning/10 p-3.5 text-sm text-warning-foreground"
        >
          Materials could not be loaded.{" "}
          <button
            type="button"
            onClick={() => void materialsQuery.refetch()}
            className="font-medium underline"
          >
            Retry
          </button>
        </p>
      )}

      {agreementsQuery.isFetching && !agreementsQuery.isLoading && (
        <UpdatingBanner message="Updating agreement results…" />
      )}

      {agreementsQuery.isLoading && <SupplierAgreementLoadingState />}

      {agreementsQuery.isError && (
        <SupplierAgreementErrorState
          message={getErrorMessage(
            agreementsQuery.error,
            "Unable to load supplier agreements. Check your connection and try again.",
          )}
          onRetry={() => {
            void agreementsQuery.refetch();
          }}
        />
      )}

      {agreementsQuery.isSuccess && agreements.length === 0 && (
        <SupplierAgreementEmptyState
          hasFilters={hasFilters}
          deletedOnly={includeDeleted}
          onAdd={openCreate}
          onClear={clearFilters}
        />
      )}

      {agreementsQuery.isSuccess && agreements.length > 0 && (
        <>
          <SupplierAgreementList
            agreements={agreements}
            vendors={vendors}
            materials={materials}
            restoringId={
              restoreMutation.isPending ? restoreMutation.variables : undefined
            }
            onDetails={openDetails}
            onEdit={openEdit}
            onDelete={(agreement) => {
              closeDetails();
              setDeletingAgreement(agreement);
            }}
            onRestore={(agreement) => {
              void handleRestore(agreement);
            }}
          />
          {pagination && (
            <SupplierAgreementPagination
              pagination={pagination}
              onPageChange={setPage}
            />
          )}
        </>
      )}

      <SupplierAgreementFormDialog
        open={formDialogOpen}
        agreement={editingAgreement}
        vendors={vendors}
        materials={materials}
        submitting={isSubmitting}
        onSubmit={(values) => {
          void handleSubmit(values);
        }}
        onClose={closeForm}
      />

      <SupplierAgreementDetailsDialog
        agreement={detailsAgreement}
        vendors={vendors}
        materials={materials}
        isRestoring={restoreMutation.isPending}
        onClose={closeDetails}
        onEdit={openEdit}
        onDelete={(agreement) => {
          closeDetails();
          setDeletingAgreement(agreement);
        }}
        onRestore={(agreement) => {
          void handleRestore(agreement);
        }}
      />

      <SupplierAgreementDeleteDialog
        agreement={deletingAgreement}
        vendorName={
          deletingAgreement
            ? vendors.find((vendor) => vendor._id === deletingAgreement.vendorId)
                ?.name ?? "Vendor no longer active"
            : ""
        }
        isDeleting={deleteMutation.isPending}
        onConfirm={() => {
          void handleDelete();
        }}
        onClose={() => {
          if (!deleteMutation.isPending) setDeletingAgreement(null);
        }}
      />
    </MotionPage>
  );
}
