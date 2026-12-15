import { useMemo, useState } from "react";
import axios from "axios";
import { toast } from "sonner";

import StageDeleteDialog from "@/components/stages/StageDeleteDialog";
import StageEmptyState from "@/components/stages/StageEmptyState";
import StageErrorState from "@/components/stages/StageErrorState";
import StageFilters from "@/components/stages/StageFilters";
import StageFormDialog from "@/components/stages/StageFormDialog";
import StageHeader from "@/components/stages/StageHeader";
import StageList from "@/components/stages/StageList";
import StageLoadingState from "@/components/stages/StageLoadingState";
import StageProgressSummary from "@/components/stages/StageProgressSummary";
import StageReorder from "@/components/stages/StageReorder";
import {
  useCreateStageMutation,
  useDeleteStageMutation,
  useInitializeStagesMutation,
  useReorderStagesMutation,
  useRestoreStageMutation,
  useUpdateStageMutation,
} from "@/features/stages/stage.mutations";
import { useStagesQuery } from "@/features/stages/stage.queries";
import type { ConstructionStageStatus } from "@/features/stages/stage.types";
import type {
  CreateStageFormValues,
  UpdateStageFormValues,
} from "@/features/stages/stage.schema";
import {
  getActiveConstructionStages,
  sortConstructionStages,
} from "@/features/stages/stage.utils";
import { MotionPage } from "@/lib/motion";

export default function ConstructionPage() {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isReorderOpen, setIsReorderOpen] = useState(false);
  const [editingStageId, setEditingStageId] = useState<string | null>(null);
  const [deleteStageId, setDeleteStageId] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<ConstructionStageStatus | "ALL">("ALL");
  const [showDeleted, setShowDeleted] = useState(false);

  const { data, isLoading, isError, error, isFetching, refetch } =
    useStagesQuery(showDeleted);

  const createStageMutation = useCreateStageMutation();
  const initializeMutation = useInitializeStagesMutation();
  const updateStageMutation = useUpdateStageMutation();
  const reorderStagesMutation = useReorderStagesMutation();
  const deleteStageMutation = useDeleteStageMutation();
  const restoreStageMutation = useRestoreStageMutation();

  const allStages = useMemo(
    () => sortConstructionStages(data?.data ?? []),
    [data?.data],
  );

  const filteredStages = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();
    return allStages.filter((stage) => {
      if (!showDeleted && stage.isDeleted) return false;
      if (status !== "ALL" && stage.status !== status) return false;
      if (!normalizedSearch) return true;
      const searchableText = [
        stage.name,
        stage.description ?? "",
        stage.notes ?? "",
      ]
        .join(" ")
        .toLowerCase();
      return searchableText.includes(normalizedSearch);
    });
  }, [allStages, search, showDeleted, status]);

  const activeStages = useMemo(
    () => getActiveConstructionStages(allStages),
    [allStages],
  );

  const editingStage = useMemo(
    () =>
      editingStageId
        ? (allStages.find((stage) => stage._id === editingStageId) ?? null)
        : null,
    [allStages, editingStageId],
  );

  const deleteStage = useMemo(
    () =>
      deleteStageId
        ? (allStages.find((stage) => stage._id === deleteStageId) ?? null)
        : null,
    [allStages, deleteStageId],
  );

  const isFormSubmitting =
    createStageMutation.isPending || updateStageMutation.isPending;
  const isDeleting = deleteStageMutation.isPending;
  const isReordering = reorderStagesMutation.isPending;
  const isInitializing = initializeMutation.isPending;

  const getErrorMessage = (err: unknown, fallback: string) =>
    axios.isAxiosError<{ message?: string }>(err)
      ? (err.response?.data?.message ?? fallback)
      : err instanceof Error
        ? err.message
        : fallback;

  const handleInitialize = async () => {
    try {
      const response = await initializeMutation.mutateAsync();
      toast.success(
        response.message || "Default construction stages initialized.",
      );
    } catch (mutationError) {
      toast.error(
        getErrorMessage(
          mutationError,
          "Failed to initialize construction stages.",
        ),
      );
    }
  };

  const handleOpenCreate = () => {
    setEditingStageId(null);
    setIsFormOpen(true);
  };

  const handleOpenEdit = (stage: (typeof allStages)[number]) => {
    setEditingStageId(stage._id);
    setIsFormOpen(true);
  };

  const handleCloseForm = () => {
    if (isFormSubmitting) return;
    setIsFormOpen(false);
    setEditingStageId(null);
  };

  const handleSaveReorder = async (stageIds: string[]) => {
    if (isReordering) return;
    try {
      await reorderStagesMutation.mutateAsync({ stageIds });
      toast.success("Construction stage order updated successfully.");
      setIsReorderOpen(false);
    } catch (mutationError) {
      await refetch();
      toast.error(
        getErrorMessage(
          mutationError,
          "Failed to update construction stage order.",
        ),
      );
    }
  };

  const handleSubmitStage = async (
    values: CreateStageFormValues | UpdateStageFormValues,
  ) => {
    if (editingStage) {
      const updateValues = values as UpdateStageFormValues;
      try {
        await updateStageMutation.mutateAsync({
          stageId: editingStage._id,
          payload: {
            name: updateValues.name?.trim() || undefined,
            status: updateValues.status,
            startDate: updateValues.startDate?.trim() || undefined,
            completionDate: updateValues.completionDate?.trim() || undefined,
            notes: updateValues.notes?.trim() || undefined,
          },
        });
        toast.success("Construction stage updated successfully.");
        setIsFormOpen(false);
        setEditingStageId(null);
      } catch (mutationError) {
        toast.error(
          getErrorMessage(mutationError, "Failed to update construction stage."),
        );
      }
      return;
    }

    const createValues = values as CreateStageFormValues;
    try {
      await createStageMutation.mutateAsync({
        name: createValues.name.trim(),
        description: createValues.description?.trim() || undefined,
        status: createValues.status,
        order: activeStages.length + 1,
        startDate: createValues.startDate?.trim() || undefined,
        completionDate: createValues.completionDate?.trim() || undefined,
        notes: createValues.notes?.trim() || undefined,
      });
      toast.success("Construction stage created successfully.");
      setIsFormOpen(false);
      setEditingStageId(null);
    } catch (mutationError) {
      toast.error(
        getErrorMessage(mutationError, "Failed to create construction stage."),
      );
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteStage) return;
    try {
      await deleteStageMutation.mutateAsync(deleteStage._id);
      toast.success("Construction stage deleted successfully.");
      setDeleteStageId(null);
    } catch (mutationError) {
      toast.error(
        getErrorMessage(mutationError, "Failed to delete construction stage."),
      );
    }
  };

  const handleRestoreStage = async (stage: (typeof allStages)[number]) => {
    try {
      await restoreStageMutation.mutateAsync(stage._id);
      toast.success("Construction stage restored successfully.");
    } catch (mutationError) {
      toast.error(
        getErrorMessage(mutationError, "Failed to restore construction stage."),
      );
    }
  };

  const handleClearFilters = () => {
    setSearch("");
    setStatus("ALL");
    setShowDeleted(false);
  };

  const hasFilters =
    search.trim().length > 0 || status !== "ALL" || showDeleted;
  const hasStages = showDeleted ? allStages.length > 0 : activeStages.length > 0;
  const hasFilteredStages = filteredStages.length > 0;

  return (
    <MotionPage className="mx-auto w-full max-w-6xl space-y-5 px-4 py-5 pb-24 sm:space-y-6 sm:px-6 sm:py-6 lg:px-8 lg:pb-8">
      <StageHeader
        totalStages={activeStages.length}
        canReorder={activeStages.length >= 2}
        isReordering={isReordering}
        onReorder={() => {
          if (!isReordering && activeStages.length >= 2) {
            setIsReorderOpen(true);
          }
        }}
        onAddStage={handleOpenCreate}
      />

      {isLoading ? (
        <StageLoadingState />
      ) : isError ? (
        <StageErrorState
          message={getErrorMessage(
            error,
            "We couldn't load the construction stages. Please try again.",
          )}
          onRetry={() => void refetch()}
          isRetrying={isFetching}
        />
      ) : (
        <>
          <StageProgressSummary stages={allStages} />

          <StageFilters
            search={search}
            status={status}
            showDeleted={showDeleted}
            onSearchChange={setSearch}
            onStatusChange={setStatus}
            onShowDeletedChange={setShowDeleted}
            onClear={handleClearFilters}
          />

          {!hasStages ? (
            <StageEmptyState
              title="No construction stages"
              description="Initialize the 13 default stages or create a custom stage to track your home build."
              actionLabel={
                activeStages.length
                  ? "Add stage"
                  : isInitializing
                    ? "Initializing…"
                    : "Initialize default stages"
              }
              onAction={
                activeStages.length
                  ? handleOpenCreate
                  : () => void handleInitialize()
              }
              actionDisabled={isInitializing}
            />
          ) : !hasFilteredStages ? (
            <StageEmptyState
              title="No stages found"
              description={
                hasFilters
                  ? "No construction stage matches the current filters."
                  : "There are currently no stages to display."
              }
              actionLabel={hasFilters ? "Clear filters" : "Add stage"}
              onAction={hasFilters ? handleClearFilters : handleOpenCreate}
            />
          ) : (
            <StageList
              stages={filteredStages}
              deletingStageId={
                deleteStageMutation.isPending ? deleteStageId : null
              }
              restoringStageId={
                restoreStageMutation.isPending
                  ? restoreStageMutation.variables
                  : null
              }
              onEditStage={handleOpenEdit}
              onDeleteStage={(stage) => setDeleteStageId(stage._id)}
              onRestoreStage={handleRestoreStage}
            />
          )}
        </>
      )}

      <StageFormDialog
        isOpen={isFormOpen}
        stage={editingStage}
        isSubmitting={isFormSubmitting}
        onClose={handleCloseForm}
        onSubmit={handleSubmitStage}
      />

      {isReorderOpen && (
        <StageReorder
          stages={activeStages}
          isSaving={isReordering}
          onSave={handleSaveReorder}
          onClose={() => {
            if (!isReordering) setIsReorderOpen(false);
          }}
        />
      )}

      <StageDeleteDialog
        stage={deleteStage}
        isOpen={Boolean(deleteStage)}
        isDeleting={isDeleting}
        onClose={() => {
          if (!isDeleting) setDeleteStageId(null);
        }}
        onConfirm={() => void handleConfirmDelete()}
      />
    </MotionPage>
  );
}
