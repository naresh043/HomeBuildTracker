import { useMemo, useState } from "react";
import axios from "axios";
import { useSearchParams } from "react-router-dom";
import { toast } from "sonner";

import { PaginationBar } from "@/components/ui/states";
import VendorDeleteDialog from "@/components/vendors/VendorDeleteDialog";
import VendorDetailsDialog from "@/components/vendors/VendorDetailsDialog";
import VendorEmptyState from "@/components/vendors/VendorEmptyState";
import VendorErrorState from "@/components/vendors/VendorErrorState";
import VendorFilters from "@/components/vendors/VendorFilters";
import VendorFormDialog from "@/components/vendors/VendorFormDialog";
import VendorHeader from "@/components/vendors/VendorHeader";
import VendorList from "@/components/vendors/VendorList";
import VendorLoadingState from "@/components/vendors/VendorLoadingState";
import { useIsGuest } from "@/features/auth/useIsGuest";
import {
  useCreateVendorMutation,
  useDeleteVendorMutation,
  useRestoreVendorMutation,
  useUpdateVendorMutation,
} from "@/features/vendors/vendor.mutations";
import { useVendorQuery, useVendorsQuery } from "@/features/vendors/vendor.queries";
import type { CreateVendorFormValues } from "@/features/vendors/vendor.schema";
import type {
  Vendor,
  VendorStatus,
  VendorType,
} from "@/features/vendors/vendor.types";
import { MotionPage } from "@/lib/motion";

export default function VendorsPage() {
  const isGuest = useIsGuest();
  const [searchParams, setSearchParams] = useSearchParams();
  const getErrorMessage = (error: unknown, fallback: string) =>
    axios.isAxiosError<{ message?: string }>(error)
      ? (error.response?.data?.message ?? fallback)
      : error instanceof Error
        ? error.message
        : fallback;

  const [showDeleted, setShowDeleted] = useState(
    () => searchParams.get("showDeleted") === "true",
  );
  const [search, setSearch] = useState(() => searchParams.get("q") ?? "");
  const [type, setType] = useState<VendorType | undefined>(
    () => (searchParams.get("type") as VendorType | null) || undefined,
  );
  const [status, setStatus] = useState<VendorStatus | undefined>(
    () => (searchParams.get("status") as VendorStatus | null) || undefined,
  );
  const [page, setPage] = useState(1);

  const [selectedVendor, setSelectedVendor] = useState<Vendor | null>(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [vendorToDelete, setVendorToDelete] = useState<Vendor | null>(null);

  const openId = searchParams.get("open") ?? "";
  const actionNew = !isGuest && searchParams.get("action") === "new";
  const isFormOpen = Boolean(selectedVendor) || actionNew;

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

  const vendorsQuery = useVendorsQuery({
    page,
    limit: 20,
    includeDeleted: showDeleted,
    q: search.trim() || undefined,
    type,
    status,
  });

  const createVendorMutation = useCreateVendorMutation();
  const updateVendorMutation = useUpdateVendorMutation();
  const deleteVendorMutation = useDeleteVendorMutation();
  const restoreVendorMutation = useRestoreVendorMutation();

  const vendors = useMemo(
    () => vendorsQuery.data?.data.vendors ?? [],
    [vendorsQuery.data?.data.vendors],
  );
  const matchedDetailsVendor = useMemo(
    () => (openId ? vendors.find((v) => v._id === openId) : undefined),
    [openId, vendors],
  );
  const openVendorQuery = useVendorQuery(
    openId && !matchedDetailsVendor ? openId : "",
  );
  const detailsVendor = openId
    ? (matchedDetailsVendor ?? openVendorQuery.data?.data ?? null)
    : null;

  const openDetails = (vendor: Vendor) => {
    updateParams({ open: vendor._id });
  };

  const closeDetails = () => {
    updateParams({ open: null });
  };

  const openCreateForm = () => {
    setSelectedVendor(null);
    updateParams({ action: "new" });
  };

  const openEditForm = (vendor: Vendor) => {
    setSelectedVendor(vendor);
  };

  const closeForm = () => {
    if (createVendorMutation.isPending || updateVendorMutation.isPending) return;
    setSelectedVendor(null);
    if (actionNew) updateParams({ action: null });
  };

  const handleSubmit = async (values: CreateVendorFormValues) => {
    try {
      if (selectedVendor) {
        await updateVendorMutation.mutateAsync({
          vendorId: selectedVendor._id,
          payload: {
            name: values.name.trim(),
            type: values.type,
            phone: values.phone?.trim() ? values.phone.trim() : null,
            email: values.email?.trim() ? values.email.trim() : null,
            address: values.address?.trim() ? values.address.trim() : null,
            notes: values.notes?.trim() ? values.notes.trim() : null,
          },
        });
        toast.success("Vendor updated successfully");
      } else {
        await createVendorMutation.mutateAsync({
          name: values.name.trim(),
          type: values.type,
          phone: values.phone?.trim() || undefined,
          email: values.email?.trim() || undefined,
          address: values.address?.trim() || undefined,
          notes: values.notes?.trim() || undefined,
        });
        toast.success("Vendor created successfully");
      }
      setSelectedVendor(null);
      if (actionNew) updateParams({ action: null });
    } catch (error) {
      toast.error(getErrorMessage(error, "Unable to save vendor"));
    }
  };

  const openDeleteDialog = (vendor: Vendor) => {
    setVendorToDelete(vendor);
    setIsDeleteDialogOpen(true);
  };

  const closeDeleteDialog = () => {
    if (deleteVendorMutation.isPending) return;
    setIsDeleteDialogOpen(false);
    setVendorToDelete(null);
  };

  const handleDelete = async () => {
    if (!vendorToDelete) return;
    try {
      await deleteVendorMutation.mutateAsync(vendorToDelete._id);
      toast.success("Vendor deleted successfully");
      setIsDeleteDialogOpen(false);
      setVendorToDelete(null);
    } catch (error) {
      toast.error(getErrorMessage(error, "Unable to delete vendor"));
    }
  };

  const handleRestore = async (vendor: Vendor) => {
    try {
      await restoreVendorMutation.mutateAsync(vendor._id);
      toast.success("Vendor restored successfully");
    } catch (error) {
      toast.error(getErrorMessage(error, "Unable to restore vendor"));
    }
  };

  const clearFilters = () => {
    setSearch("");
    setType(undefined);
    setStatus(undefined);
    setShowDeleted(false);
    setPage(1);
    setSearchParams({}, { replace: true });
  };

  const hasFilters = Boolean(search.trim() || type || status || showDeleted);
  const isFormSubmitting =
    createVendorMutation.isPending || updateVendorMutation.isPending;

  return (
    <MotionPage className="mx-auto w-full max-w-7xl space-y-4 px-3 py-4 sm:space-y-5 sm:px-6 sm:py-6 lg:px-8">
      <VendorHeader
        vendorCount={vendorsQuery.data?.data.pagination.total ?? vendors.length}
        onAddVendor={openCreateForm}
      />

      <VendorFilters
        search={search}
        type={type}
        status={status}
        showDeleted={showDeleted}
        onSearchChange={(value) => {
          setSearch(value);
          setPage(1);
        }}
        onTypeChange={(value) => {
          setType(value);
          setPage(1);
        }}
        onStatusChange={(value) => {
          setStatus(value);
          setPage(1);
        }}
        onShowDeletedChange={(value) => {
          setShowDeleted(value);
          setPage(1);
        }}
        onClear={clearFilters}
      />

      {vendorsQuery.isLoading && <VendorLoadingState />}

      {vendorsQuery.isError && (
        <VendorErrorState
          message={getErrorMessage(
            vendorsQuery.error,
            "Unable to load vendors. Please try again.",
          )}
          onRetry={() => void vendorsQuery.refetch()}
        />
      )}

      {vendorsQuery.isSuccess && vendors.length === 0 && (
        <VendorEmptyState
          showDeleted={showDeleted}
          hasFilters={hasFilters}
          onAddVendor={openCreateForm}
          onClearFilters={clearFilters}
        />
      )}

      {vendorsQuery.isSuccess && vendors.length > 0 && (
        <>
          <VendorList
            vendors={vendors}
            onDetails={openDetails}
            onEdit={openEditForm}
            onDelete={openDeleteDialog}
            onRestore={handleRestore}
          />
          <PaginationBar
            page={vendorsQuery.data.data.pagination.page}
            totalPages={vendorsQuery.data.data.pagination.totalPages}
            totalItems={vendorsQuery.data.data.pagination.total}
            itemLabel="vendors"
            hasPreviousPage={vendorsQuery.data.data.pagination.hasPreviousPage}
            hasNextPage={vendorsQuery.data.data.pagination.hasNextPage}
            onPageChange={setPage}
            ariaLabel="Vendors pagination"
          />
        </>
      )}

      <VendorFormDialog
        open={isFormOpen}
        vendor={selectedVendor}
        isSubmitting={isFormSubmitting}
        onClose={closeForm}
        onSubmit={handleSubmit}
      />

      <VendorDetailsDialog
        vendor={detailsVendor}
        onClose={closeDetails}
        onEdit={openEditForm}
        onDelete={openDeleteDialog}
        onRestore={handleRestore}
      />

      <VendorDeleteDialog
        open={isDeleteDialogOpen}
        vendor={vendorToDelete}
        isDeleting={deleteVendorMutation.isPending}
        onClose={closeDeleteDialog}
        onConfirm={handleDelete}
      />
    </MotionPage>
  );
}
