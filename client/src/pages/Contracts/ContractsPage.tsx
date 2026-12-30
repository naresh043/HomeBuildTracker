import axios from "axios";
import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import ContractDeleteDialog from "@/components/contracts/ContractDeleteDialog";
import ContractDetailsDialog from "@/components/contracts/ContractDetailsDialog";
import ContractEmptyState from "@/components/contracts/ContractEmptyState";
import ContractErrorState from "@/components/contracts/ContractErrorState";
import ContractFilters, {
  type ContractFilterValues,
} from "@/components/contracts/ContractFilters";
import ContractFormDialog from "@/components/contracts/ContractFormDialog";
import ContractHeader from "@/components/contracts/ContractHeader";
import ContractList from "@/components/contracts/ContractList";
import ContractLoadingState from "@/components/contracts/ContractLoadingState";
import ContractPagination from "@/components/contracts/ContractPagination";
import { UpdatingBanner } from "@/components/ui/states";
import { useIsGuest } from "@/features/auth/useIsGuest";
import type { ContractFormValues } from "@/features/contracts/contract.schema";
import {
  useCreateContractMutation,
  useDeleteContractMutation,
  useRestoreContractMutation,
  useUpdateContractMutation,
} from "@/features/contracts/contract.mutations";
import { useContractQuery, useContractsQuery } from "@/features/contracts/contract.queries";
import type {
  Contract,
  ContractListParams,
} from "@/features/contracts/contract.types";
import { useVendorsQuery } from "@/features/vendors/vendor.queries";
import type { Vendor } from "@/features/vendors/vendor.types";
import { MotionPage } from "@/lib/motion";

const EMPTY_FILTERS: ContractFilterValues = {
  q: "",
  vendorId: "",
  contractType: "",
  rateUnit: "",
  status: "",
  fromDate: "",
  toDate: "",
};
const EMPTY_VENDORS: Vendor[] = [];

const getErrorMessage = (error: unknown, fallback: string) =>
  axios.isAxiosError<{ message?: string }>(error)
    ? error.response?.data?.message ?? fallback
    : error instanceof Error
      ? error.message
      : fallback;

const toPayload = (values: ContractFormValues) => ({
  ...values,
  rate: Number(values.rate),
  advanceAmount: Number(values.advanceAmount),
  ...(values.measurement === ""
    ? { measurement: undefined }
    : { measurement: Number(values.measurement) }),
  notes: values.notes.trim() || undefined,
});

export default function ContractsPage() {
  const isGuest = useIsGuest();
  const [searchParams, setSearchParams] = useSearchParams();
  const [filters, setFilters] = useState<ContractFilterValues>(() => ({
    q: searchParams.get("q") ?? "",
    vendorId: searchParams.get("vendorId") ?? "",
    contractType: searchParams.get("contractType") ?? "",
    rateUnit: searchParams.get("rateUnit") ?? "",
    status: searchParams.get("status") ?? "",
    fromDate: searchParams.get("fromDate") ?? "",
    toDate: searchParams.get("toDate") ?? "",
  }));
  const [includeDeleted, setIncludeDeleted] = useState(
    () => searchParams.get("deletedOnly") === "true",
  );
  const [page, setPage] = useState(1);
  const [editingContract, setEditingContract] = useState<Contract | null>(null);
  const [deletingContract, setDeletingContract] = useState<Contract | null>(
    null,
  );

  const openId = searchParams.get("open") ?? "";
  const actionNew = !isGuest && searchParams.get("action") === "new";
  const formOpen = Boolean(editingContract) || actionNew;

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
  const vendors = vendorsQuery.data?.data.vendors ?? EMPTY_VENDORS;
  const vendorNames = useMemo(
    () => new Map(vendors.map((vendor) => [vendor._id, vendor.name])),
    [vendors],
  );

  const params: ContractListParams = useMemo(
    () => ({
      page,
      limit: 12,
      includeDeleted,
      deletedOnly: includeDeleted,
      ...(filters.q.trim() && { q: filters.q.trim() }),
      ...(filters.vendorId && { vendorId: filters.vendorId }),
      ...(filters.contractType && {
        contractType: filters.contractType as ContractListParams["contractType"],
      }),
      ...(filters.rateUnit && {
        rateUnit: filters.rateUnit as ContractListParams["rateUnit"],
      }),
      ...(filters.status && {
        status: filters.status as ContractListParams["status"],
      }),
      ...(filters.fromDate && { fromDate: filters.fromDate }),
      ...(filters.toDate && { toDate: filters.toDate }),
    }),
    [filters, includeDeleted, page],
  );

  const contractsQuery = useContractsQuery(params);
  const createMutation = useCreateContractMutation();
  const updateMutation = useUpdateContractMutation();
  const deleteMutation = useDeleteContractMutation();
  const restoreMutation = useRestoreContractMutation();

  const contracts = useMemo(
    () => contractsQuery.data?.data.items ?? [],
    [contractsQuery.data?.data.items],
  );
  const matchedDetailsContract = useMemo(
    () => (openId ? contracts.find((item) => item.id === openId) : undefined),
    [contracts, openId],
  );
  const openContractQuery = useContractQuery(
    openId && !matchedDetailsContract ? openId : "",
    includeDeleted,
  );
  const detailsContract = openId
    ? (matchedDetailsContract ?? openContractQuery.data?.data ?? null)
    : null;
  const pagination = contractsQuery.data?.data.pagination;
  const hasFilters = Boolean(
    Object.values(filters).some(Boolean) || includeDeleted,
  );
  const isSubmitting = createMutation.isPending || updateMutation.isPending;

  const openDetails = (contract: Contract) => {
    updateParams({ open: contract.id });
  };

  const closeDetails = () => {
    updateParams({ open: null });
  };

  const openCreate = () => {
    setDeletingContract(null);
    setEditingContract(null);
    updateParams({ open: null, action: "new" });
  };

  const openEdit = (contract: Contract) => {
    setDeletingContract(null);
    setEditingContract(contract);
    updateParams({ open: null });
  };

  const closeForm = () => {
    if (!isSubmitting) {
      setEditingContract(null);
      if (actionNew) updateParams({ action: null });
    }
  };

  const onFilterChange = (key: keyof ContractFilterValues, value: string) => {
    setFilters((current) => ({ ...current, [key]: value }));
    setPage(1);
  };

  const clearFilters = () => {
    setFilters(EMPTY_FILTERS);
    setIncludeDeleted(false);
    setPage(1);
    setSearchParams({}, { replace: true });
  };

  const handleSubmit = async (values: ContractFormValues) => {
    try {
      if (editingContract) {
        await updateMutation.mutateAsync({
          id: editingContract.id,
          payload: toPayload(values),
        });
        toast.success("Contract updated");
      } else {
        await createMutation.mutateAsync(toPayload(values));
        setPage(1);
        setIncludeDeleted(false);
        toast.success("Contract created");
      }
      setEditingContract(null);
      if (actionNew) updateParams({ action: null });
    } catch (error) {
      toast.error(getErrorMessage(error, "Unable to save contract"));
    }
  };

  const handleDelete = async () => {
    if (!deletingContract) return;
    try {
      const response = await deleteMutation.mutateAsync(deletingContract.id);
      setDeletingContract(null);
      if (openId === deletingContract.id) closeDetails();
      toast.success("Contract archived", {
        description: "You can restore it from archived contracts.",
      });
      if (response.data.isDeleted !== true) {
        toast.error("The server did not confirm the archive.");
      }
    } catch (error) {
      toast.error(getErrorMessage(error, "Unable to archive contract"));
    }
  };

  const handleRestore = async (contract: Contract) => {
    try {
      await restoreMutation.mutateAsync(contract.id);
      if (openId === contract.id) closeDetails();
      toast.success("Contract restored");
    } catch (error) {
      toast.error(getErrorMessage(error, "Unable to restore contract"));
    }
  };

  return (
    <MotionPage className="mx-auto w-full max-w-7xl space-y-4 px-3 py-4 sm:space-y-5 sm:px-6 sm:py-6 lg:px-8">
      <ContractHeader count={pagination?.total ?? contracts.length} onAdd={openCreate} />

      <ContractFilters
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
          Vendors could not be loaded, so a contract cannot be created.{" "}
          <button
            type="button"
            onClick={() => void vendorsQuery.refetch()}
            className="font-medium underline"
          >
            Retry
          </button>
        </p>
      )}

      {contractsQuery.isFetching && !contractsQuery.isLoading && (
        <UpdatingBanner message="Updating contract results…" />
      )}

      {contractsQuery.isLoading && <ContractLoadingState />}

      {contractsQuery.isError && (
        <ContractErrorState
          message={getErrorMessage(
            contractsQuery.error,
            "Unable to load contracts. Check your connection and try again.",
          )}
          onRetry={() => {
            void contractsQuery.refetch();
          }}
        />
      )}

      {contractsQuery.isSuccess && contracts.length === 0 && (
        <ContractEmptyState
          hasFilters={hasFilters}
          deletedOnly={includeDeleted}
          onAdd={openCreate}
          onClear={clearFilters}
        />
      )}

      {contractsQuery.isSuccess && contracts.length > 0 && (
        <>
          <ContractList
            contracts={contracts}
            vendorNames={vendorNames}
            restoringId={
              restoreMutation.isPending ? restoreMutation.variables : undefined
            }
            onDetails={openDetails}
            onEdit={openEdit}
            onDelete={(contract) => {
              closeDetails();
              setDeletingContract(contract);
            }}
            onRestore={(contract) => {
              void handleRestore(contract);
            }}
          />
          {pagination && (
            <ContractPagination pagination={pagination} onPageChange={setPage} />
          )}
        </>
      )}

      <ContractFormDialog
        open={formOpen}
        contract={editingContract}
        vendors={vendors}
        submitting={isSubmitting}
        onSubmit={(values) => {
          void handleSubmit(values);
        }}
        onClose={closeForm}
      />

      <ContractDetailsDialog
        contract={detailsContract}
        vendorName={
          detailsContract
            ? vendorNames.get(detailsContract.vendorId) ??
              "Vendor no longer active"
            : ""
        }
        isRestoring={restoreMutation.isPending}
        onClose={closeDetails}
        onEdit={openEdit}
        onDelete={(contract) => {
          closeDetails();
          setDeletingContract(contract);
        }}
        onRestore={(contract) => {
          void handleRestore(contract);
        }}
      />

      <ContractDeleteDialog
        contract={deletingContract}
        isDeleting={deleteMutation.isPending}
        onConfirm={() => {
          void handleDelete();
        }}
        onClose={() => {
          if (!deleteMutation.isPending) setDeletingContract(null);
        }}
      />
    </MotionPage>
  );
}
