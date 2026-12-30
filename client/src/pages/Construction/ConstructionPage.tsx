import { useMemo, useState } from "react";
import axios from "axios";
import { useSearchParams } from "react-router-dom";
import { toast } from "sonner";

import StageDeleteDialog from "@/components/stages/StageDeleteDialog";
import StageDetailsDialog from "@/components/stages/StageDetailsDialog";
import StageEmptyState from "@/components/stages/StageEmptyState";
import StageErrorState from "@/components/stages/StageErrorState";
import StageFilters from "@/components/stages/StageFilters";
import StageFormDialog from "@/components/stages/StageFormDialog";
import StageHeader from "@/components/stages/StageHeader";
import StageList from "@/components/stages/StageList";
import StageLoadingState from "@/components/stages/StageLoadingState";
import StageProgressSummary from "@/components/stages/StageProgressSummary";
import StageReorder from "@/components/stages/StageReorder";
import { useHouseQuery } from "@/features/house/house.queries";
import { useIsGuest } from "@/features/auth/useIsGuest";
import { useUpdateCurrentConstructionStageMutation } from "@/features/house/house.mutations";
import {
  useCreateStageMutation,
  useDeleteStageMutation,
  useInitializeStagesMutation,
  useReorderStagesMutation,
  useRestoreStageMutation,
  useUpdateStageMutation,
} from "@/features/stages/stage.mutations";
import { useStagesQuery } from "@/features/stages/stage.queries";
import type { ConstructionStage, ConstructionStageStatus } from "@/features/stages/stage.types";
import type {
  CreateStageFormValues,
  UpdateStageFormValues,
} from "@/features/stages/stage.schema";
import {
  getActiveConstructionStages,
  sortConstructionStages,
} from "@/features/stages/stage.utils";
import { getLocalDateIso } from "@/lib/date";
import { MotionPage } from "@/lib/motion";

const VALID_STAGE_STATUSES = new Set<string>([
  "NOT_STARTED",
  "IN_PROGRESS",
  "COMPLETED",
  "ON_HOLD",
]);

export default function ConstructionPage() {
  const isGuest = useIsGuest();
  const [searchParams, setSearchParams] = useSearchParams();
  const [isReorderOpen, setIsReorderOpen] = useState(false);
  const [editingStageId, setEditingStageId] = useState<string | null>(null);
  const [deleteStageId, setDeleteStageId] = useState<string | null>(null);

  const [search, setSearch] = useState(() => searchParams.get("q") ?? "");
  const [showDeleted, setShowDeleted] = useState(
    () => searchParams.get("showDeleted") === "true",
  );

  const rawStatus = searchParams.get("status") ?? "";
  const status: ConstructionStageStatus | "ALL" = VALID_STAGE_STATUSES.has(
    rawStatus,
  )
    ? (rawStatus as ConstructionStageStatus)
    : "ALL";
  const detailStageId = searchParams.get("open");
  const actionNew = !isGuest && searchParams.get("action") === "new";
  const isFormOpen = Boolean(editingStageId) || actionNew;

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

  const { data, isLoading, isError, error, isFetching, refetch } =
    useStagesQuery(showDeleted);
  const houseQuery = useHouseQuery();
  const setCurrentStageMutation = useUpdateCurrentConstructionStageMutation();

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

  const detailStage = useMemo(
    () =>
      detailStageId
        ? (allStages.find((stage) => stage._id === detailStageId) ?? null)
        : null,
    [allStages, detailStageId],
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

  const closeDetailDialog = () => {
    updateParams({ open: null });
  };

  const handleStatusChange = (nextStatus: ConstructionStageStatus | "ALL") => {
    updateParams({ status: nextStatus === "ALL" ? null : nextStatus });
  };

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
    updateParams({ action: "new" });
  };

  const handleOpenEdit = (stage: ConstructionStage) => {
    setEditingStageId(stage._id);
  };

  const handleCloseForm = () => {
    if (isFormSubmitting) return;
    setEditingStageId(null);
    if (actionNew) updateParams({ action: null });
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

  const handleQuickStatus = async (
    stage: ConstructionStage,
    nextStatus: ConstructionStageStatus,
  ) => {
    try {
      await updateStageMutation.mutateAsync({
        stageId: stage._id,
        payload: {
          status: nextStatus,
          ...(nextStatus === "COMPLETED" && !stage.completionDate
            ? { completionDate: getLocalDateIso() }
            : {}),
        },
      });
      toast.success(`Stage marked as ${nextStatus.replaceAll("_", " ").toLowerCase()}.`);
    } catch (mutationError) {
      toast.error(getErrorMessage(mutationError, "Failed to update stage status."));
    }
  };

  const handleSetCurrentStage = async (stage: ConstructionStage) => {
    try {
      await setCurrentStageMutation.mutateAsync({ stageId: stage._id });
      toast.success(`"${stage.name}" set as current construction stage.`);
    } catch (mutationError) {
      toast.error(getErrorMessage(mutationError, "Failed to set current stage."));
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
            description: updateValues.description?.trim() ? updateValues.description.trim() : null,
            status: updateValues.status,
            startDate: updateValues.startDate?.trim() || null,
            completionDate: updateValues.completionDate?.trim() || null,
            notes: updateValues.notes?.trim() ? updateValues.notes.trim() : null,
          },
        });
        toast.success("Construction stage updated successfully.");
        setEditingStageId(null);
        if (actionNew) updateParams({ action: null });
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
      setEditingStageId(null);
      if (actionNew) updateParams({ action: null });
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
      if (detailStageId === deleteStage._id) closeDetailDialog();
    } catch (mutationError) {
      toast.error(
        getErrorMessage(mutationError, "Failed to delete construction stage."),
      );
    }
  };

  const handleRestoreStage = async (stage: ConstructionStage) => {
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
    setShowDeleted(false);
    setSearchParams({}, { replace: true });
  };

  const hasFilters =
    search.trim().length > 0 || status !== "ALL" || showDeleted;
  const hasStages = showDeleted ? allStages.length > 0 : activeStages.length > 0;
  const hasFilteredStages = filteredStages.length > 0;

  return (
    <MotionPage className="mx-auto w-full max-w-6xl space-y-4 px-3 py-4 sm:space-y-6 sm:px-6 sm:py-6 lg:px-8">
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
          <StageProgressSummary
            stages={allStages}
            activeStatus={status}
            onStatusSelect={handleStatusChange}
          />

          <StageFilters
            search={search}
            status={status}
            showDeleted={showDeleted}
            onSearchChange={setSearch}
            onStatusChange={handleStatusChange}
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
              onStageClick={(stage) => updateParams({ open: stage._id })}
              onEditStage={handleOpenEdit}
              onDeleteStage={(stage) => setDeleteStageId(stage._id)}
              onRestoreStage={handleRestoreStage}
            />
          )}
        </>
      )}

      <StageDetailsDialog
        stage={detailStage}
        isCurrentStage={Boolean(
          detailStage && houseQuery.data?.data?.currentStageId === detailStage._id,
        )}
        isUpdating={updateStageMutation.isPending}
        isSettingCurrent={setCurrentStageMutation.isPending}
        isDeleting={isDeleting}
        isRestoring={restoreStageMutation.isPending}
        onClose={closeDetailDialog}
        onQuickStatus={(stage, nextStatus) => void handleQuickStatus(stage, nextStatus)}
        onSetCurrent={(stage) => void handleSetCurrentStage(stage)}
        onEdit={handleOpenEdit}
        onDelete={(stage) => setDeleteStageId(stage._id)}
        onRestore={(stage) => void handleRestoreStage(stage)}
      />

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
