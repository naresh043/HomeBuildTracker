import { useMemo, useState } from "react";
import axios from "axios";
import { useSearchParams } from "react-router-dom";
import { toast } from "sonner";

import MaterialDeleteDialog from "@/components/materials/MaterialDeleteDialog";
import MaterialDetailsDialog from "@/components/materials/MaterialDetailsDialog";
import MaterialEmptyState from "@/components/materials/MaterialEmptyState";
import MaterialErrorState from "@/components/materials/MaterialErrorState";
import MaterialFilters from "@/components/materials/MaterialFilters";
import MaterialFormDialog from "@/components/materials/MaterialFormDialog";
import MaterialHeader from "@/components/materials/MaterialHeader";
import MaterialList from "@/components/materials/MaterialList";
import MaterialLoadingState from "@/components/materials/MaterialLoadingState";
import { PaginationBar } from "@/components/ui/states";
import {
  useCreateMaterialMutation,
  useDeleteMaterialMutation,
  useRestoreMaterialMutation,
  useUpdateMaterialMutation,
} from "@/features/materials/material.mutations";
import { useIsGuest } from "@/features/auth/useIsGuest";
import { useMaterialsQuery } from "@/features/materials/material.queries";
import type { CreateMaterialFormValues } from "@/features/materials/material.schema";
import type { Material } from "@/features/materials/material.types";
import { getMaterialCategories } from "@/features/materials/material.utils";
import { MotionPage } from "@/lib/motion";

export default function MaterialsPage() {
  const isGuest = useIsGuest();
  const [searchParams, setSearchParams] = useSearchParams();
  const [search, setSearch] = useState(() => searchParams.get("q") ?? "");
  const [showDeleted, setShowDeleted] = useState(
    () => searchParams.get("showDeleted") === "true",
  );
  const [page, setPage] = useState(1);

  const [editingMaterial, setEditingMaterial] = useState<Material | null>(null);
  const [deletingMaterial, setDeletingMaterial] = useState<Material | null>(null);

  const category = searchParams.get("category") ?? "";
  const openParam = searchParams.get("open") ?? "";
  const actionNew = !isGuest && searchParams.get("action") === "new";
  const formOpen = Boolean(editingMaterial) || actionNew;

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

  const getErrorMessage = (error: unknown, fallback: string) =>
    axios.isAxiosError<{ message?: string }>(error)
      ? (error.response?.data?.message ?? fallback)
      : error instanceof Error
        ? error.message
        : fallback;

  const materialsQuery = useMaterialsQuery({
    page,
    limit: 20,
    q: search.trim() || undefined,
    category: category || undefined,
    includeDeleted: showDeleted,
  });

  // Unfiltered catalog lookup so category filter dropdown stays complete across pages
  const categoryLookupQuery = useMaterialsQuery({
    page: 1,
    limit: 100,
    includeDeleted: false,
  });

  const createMutation = useCreateMaterialMutation();
  const updateMutation = useUpdateMaterialMutation();
  const deleteMutation = useDeleteMaterialMutation();
  const restoreMutation = useRestoreMaterialMutation();

  const materials = useMemo(
    () => materialsQuery.data?.data.materials ?? [],
    [materialsQuery.data?.data.materials],
  );

  const categories = useMemo(
    () =>
      getMaterialCategories(
        (categoryLookupQuery.data?.data.materials ?? materials).map(
          (material) => material.category,
        ),
      ),
    [categoryLookupQuery.data?.data.materials, materials],
  );

  const detailMaterial = openParam
    ? (materials.find((m) => m._id === openParam) ??
      categoryLookupQuery.data?.data.materials.find((m) => m._id === openParam) ??
      null)
    : null;

  const openDetail = (material: Material) => {
    updateParams({ open: material._id });
  };

  const closeDetail = () => {
    updateParams({ open: null });
  };

  const hasFilters = search.trim() !== "" || category !== "" || showDeleted;
  const isFormSubmitting = createMutation.isPending || updateMutation.isPending;

  const handleOpenCreate = () => {
    setEditingMaterial(null);
    updateParams({ action: "new" });
  };

  const handleOpenEdit = (material: Material) => {
    setEditingMaterial(material);
  };

  const handleCloseForm = () => {
    if (isFormSubmitting) return;
    setEditingMaterial(null);
    if (actionNew) updateParams({ action: null });
  };

  const handleCategoryChange = (value: string) => {
    setPage(1);
    updateParams({ category: value || null });
  };

  const handleSubmit = async (values: CreateMaterialFormValues) => {
    try {
      if (editingMaterial) {
        await updateMutation.mutateAsync({
          materialId: editingMaterial._id,
          payload: values,
        });
        toast.success("Material updated successfully");
      } else {
        await createMutation.mutateAsync(values);
        toast.success("Material created successfully");
      }
      setEditingMaterial(null);
      if (actionNew) updateParams({ action: null });
    } catch (error) {
      toast.error(
        getErrorMessage(
          error,
          editingMaterial
            ? "Failed to update material"
            : "Failed to create material",
        ),
      );
    }
  };

  const handleDelete = async () => {
    if (!deletingMaterial) return;
    try {
      await deleteMutation.mutateAsync(deletingMaterial._id);
      toast.success("Material deleted successfully");
      setDeletingMaterial(null);
    } catch (error) {
      toast.error(getErrorMessage(error, "Failed to delete material"));
    }
  };

  const handleRestore = async (material: Material) => {
    try {
      await restoreMutation.mutateAsync(material._id);
      toast.success("Material restored successfully");
    } catch (error) {
      toast.error(getErrorMessage(error, "Failed to restore material"));
    }
  };

  const handleClearFilters = () => {
    setSearch("");
    setShowDeleted(false);
    setPage(1);
    setSearchParams({}, { replace: true });
  };

  return (
    <MotionPage className="mx-auto w-full max-w-7xl space-y-4 px-3 py-4 sm:space-y-5 sm:px-6 sm:py-6 lg:px-8">
      <MaterialHeader
        totalCount={materialsQuery.data?.data.pagination.total}
        onAdd={handleOpenCreate}
      />

      <MaterialFilters
        search={search}
        category={category}
        categories={categories}
        showDeleted={showDeleted}
        onSearchChange={(value) => {
          setSearch(value);
          setPage(1);
        }}
        onCategoryChange={handleCategoryChange}
        onShowDeletedChange={(value) => {
          setShowDeleted(value);
          setPage(1);
        }}
        onClear={handleClearFilters}
      />

      {materialsQuery.isLoading && <MaterialLoadingState />}

      {materialsQuery.isError && !materialsQuery.isLoading && (
        <MaterialErrorState
          message={getErrorMessage(
            materialsQuery.error,
            "Unable to load materials. Please check your connection and try again.",
          )}
          onRetry={() => void materialsQuery.refetch()}
        />
      )}

      {materialsQuery.isSuccess &&
        !materialsQuery.isLoading &&
        materials.length === 0 && (
          <MaterialEmptyState
            hasFilters={hasFilters}
            onAdd={handleOpenCreate}
            onClearFilters={handleClearFilters}
          />
        )}

      {materialsQuery.isSuccess &&
        !materialsQuery.isLoading &&
        materials.length > 0 && (
          <>
            <MaterialList
              materials={materials}
              onSelect={openDetail}
              onCategoryClick={handleCategoryChange}
              onEdit={handleOpenEdit}
              onDelete={setDeletingMaterial}
              onRestore={handleRestore}
            />
            <PaginationBar
              page={materialsQuery.data.data.pagination.page}
              totalPages={materialsQuery.data.data.pagination.totalPages}
              totalItems={materialsQuery.data.data.pagination.total}
              itemLabel="materials"
              hasPreviousPage={
                materialsQuery.data.data.pagination.hasPreviousPage
              }
              hasNextPage={materialsQuery.data.data.pagination.hasNextPage}
              onPageChange={setPage}
              ariaLabel="Materials pagination"
            />
          </>
        )}

      <MaterialDetailsDialog
        material={detailMaterial}
        onClose={closeDetail}
        onEdit={handleOpenEdit}
        onDelete={setDeletingMaterial}
        onRestore={handleRestore}
      />

      <MaterialFormDialog
        open={formOpen}
        material={editingMaterial}
        categories={categories}
        isSubmitting={isFormSubmitting}
        onSubmit={handleSubmit}
        onClose={handleCloseForm}
      />

      <MaterialDeleteDialog
        material={deletingMaterial}
        open={Boolean(deletingMaterial)}
        isDeleting={deleteMutation.isPending}
        onConfirm={handleDelete}
        onClose={() => {
          if (!deleteMutation.isPending) setDeletingMaterial(null);
        }}
      />
    </MotionPage>
  );
}
