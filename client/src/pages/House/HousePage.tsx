import { zodResolver } from "@hookform/resolvers/zod";
import { isAxiosError } from "axios";
import {
  ArrowRight,
  Building2,
  CalendarDays,
  Home,
  Layers,
  Loader2,
  Pencil,
  Wallet,
} from "lucide-react";
import { useMemo, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { Link } from "react-router-dom";
import { toast } from "sonner";

import { Badge, type BadgeVariant } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { DatePicker } from "@/components/ui/date-picker";
import { Dialog } from "@/components/ui/dialog";
import { FormField, fieldInputClass } from "@/components/ui/form-controls";
import { PageHeader } from "@/components/ui/page-header";
import { Skeleton } from "@/components/ui/skeleton";
import { ErrorState } from "@/components/ui/states";
import {
  useInitializeHouseMutation,
  useUpdateCurrentConstructionStageMutation,
  useUpdateHouseMutation,
} from "@/features/house/house.mutations";
import { useHouseQuery } from "@/features/house/house.queries";
import {
  houseInitializeSchema,
  houseUpdateSchema,
  type HouseInitializeFormValues,
  type HouseUpdateFormValues,
} from "@/features/house/house.schema";
import {
  HOUSE_STATUS_LABELS,
  formatHouseBudgetRange,
  formatHouseDate,
  formatHouseStatus,
  getHouseStatusDescription,
} from "@/features/house/house.utils";
import type { House, HouseStatus } from "@/features/house/house.types";
import { useStagesQuery } from "@/features/stages/stage.queries";
import { useIsGuest } from "@/features/auth/useIsGuest";
import { MotionPage } from "@/lib/motion";

const statusOptions = ["NOT_STARTED", "IN_PROGRESS", "COMPLETED"] as const;

const STATUS_BADGE_VARIANT: Record<HouseStatus, BadgeVariant> = {
  NOT_STARTED: "neutral",
  IN_PROGRESS: "brand",
  COMPLETED: "success",
};

export default function HousePage() {
  const houseQuery = useHouseQuery();
  const initializeMutation = useInitializeHouseMutation();
  const updateMutation = useUpdateHouseMutation();
  const stageMutation = useUpdateCurrentConstructionStageMutation();
  const [editOpen, setEditOpen] = useState(false);

  if (houseQuery.isLoading) return <HouseLoadingState />;

  if (houseQuery.isError && !isHouseMissing(houseQuery.error)) {
    return (
      <div className="mx-auto w-full max-w-5xl p-4 sm:p-6 lg:p-8">
        <ErrorState
          title="Failed to load house configuration"
          message={getErrorMessage(
            houseQuery.error,
            "Failed to load house configuration.",
          )}
          onRetry={() => void houseQuery.refetch()}
          isRetrying={houseQuery.isFetching}
        />
      </div>
    );
  }

  const house = houseQuery.data?.data;
  if (houseQuery.isError || !house) {
    return (
      <HouseEmptyState
        isInitializing={initializeMutation.isPending}
        onInitialize={() =>
          initializeMutation.mutate(
            {},
            {
              onSuccess: (response) => {
                toast.success(response.message || "House initialized successfully.");
              },
              onError: (error) =>
                toast.error(getErrorMessage(error, "Failed to initialize house.")),
            },
          )
        }
      />
    );
  }

  const handleUpdate = (values: HouseUpdateFormValues) => {
    const payload: HouseUpdateFormValues = {};
    const nextMin = values.budgetMin ?? house.budgetMin / 100;
    const nextMax = values.budgetMax ?? house.budgetMax / 100;
    if (nextMin > nextMax) {
      toast.error("Minimum budget cannot exceed maximum budget.");
      return;
    }
    if (values.name !== house.name) payload.name = values.name;
    if (values.status !== house.status) payload.status = values.status;
    if (values.startDate !== house.startDate.slice(0, 10)) {
      payload.startDate = values.startDate;
    }
    if (
      values.budgetMin !== undefined &&
      values.budgetMin !== house.budgetMin / 100
    ) {
      payload.budgetMin = Math.round(values.budgetMin * 100);
    }
    if (
      values.budgetMax !== undefined &&
      values.budgetMax !== house.budgetMax / 100
    ) {
      payload.budgetMax = Math.round(values.budgetMax * 100);
    }
    if (!Object.keys(payload).length) {
      setEditOpen(false);
      return;
    }
    updateMutation.mutate(payload, {
      onSuccess: (response) => {
        toast.success(response.message || "House updated successfully.");
        setEditOpen(false);
      },
      onError: (error) =>
        toast.error(getErrorMessage(error, "Failed to update house.")),
    });
  };

  return (
    <HouseOverview
      house={house}
      editOpen={editOpen}
      isUpdating={updateMutation.isPending}
      onEdit={() => setEditOpen(true)}
      onCloseEdit={() => setEditOpen(false)}
      onUpdate={handleUpdate}
      onStageChange={(stageId) =>
        stageMutation.mutate(
          { stageId },
          {
            onSuccess: (response) =>
              toast.success(
                response.message || "Current construction stage updated.",
              ),
            onError: (error) =>
              toast.error(
                getErrorMessage(error, "Failed to update current stage."),
              ),
          },
        )
      }
      isUpdatingStage={stageMutation.isPending}
    />
  );
}

function HouseOverview({
  house,
  editOpen,
  isUpdating,
  onEdit,
  onCloseEdit,
  onUpdate,
  onStageChange,
  isUpdatingStage,
}: {
  house: House;
  editOpen: boolean;
  isUpdating: boolean;
  onEdit: () => void;
  onCloseEdit: () => void;
  onUpdate: (values: HouseUpdateFormValues) => void;
  onStageChange: (stageId: string | null) => void;
  isUpdatingStage: boolean;
}) {
  const isGuest = useIsGuest();
  const stagesQuery = useStagesQuery();
  const stages = useMemo(
    () => (stagesQuery.data?.data ?? []).filter((stage) => !stage.isDeleted),
    [stagesQuery.data],
  );
  const currentStageExists = Boolean(
    house.currentStageId &&
      stages.some((stage) => stage._id === house.currentStageId),
  );

  // Backend stores budgetMin & budgetMax in integer paise; convert to rupees for display.
  const budgetMinRupees = house.budgetMin / 100;
  const budgetMaxRupees = house.budgetMax / 100;

  return (
    <MotionPage className="mx-auto w-full max-w-5xl space-y-4 px-3 py-4 sm:space-y-6 sm:p-6 lg:p-8">
      <PageHeader
        title={house.name}
        description="Single house configuration, planned budget range, and floor layout."
        icon={Home}
        breadcrumbs={[{ label: "Dashboard", to: "/dashboard" }, { label: "House" }]}
        actions={
          isGuest ? undefined : (
            <button
              type="button"
              onClick={onEdit}
              aria-label="Edit house configuration"
              className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-medium text-primary-foreground shadow-xs transition-colors hover:bg-tertiary sm:min-h-10 sm:w-auto"
            >
              <Pencil className="h-4 w-4" aria-hidden="true" />
              Edit house
            </button>
          )
        }
      />

      <Card>
        <CardContent className="flex flex-col gap-3 pt-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <div className="flex items-center gap-2.5">
              <Badge variant={STATUS_BADGE_VARIANT[house.status]}>
                {formatHouseStatus(house.status)}
              </Badge>
              <span className="text-xs text-muted-foreground">
                Project status
              </span>
            </div>
            <p className="mt-2 text-sm text-muted-foreground">
              {getHouseStatusDescription(house.status)}
            </p>
          </div>
        </CardContent>
      </Card>

      <section className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <HouseInfoCard
          icon={<CalendarDays className="h-5 w-5 text-brand" aria-hidden="true" />}
          label="Construction Started"
          value={formatHouseDate(house.startDate)}
          to="/construction"
        />
        <HouseInfoCard
          icon={<Wallet className="h-5 w-5 text-success" aria-hidden="true" />}
          label="Planned Budget Range"
          value={formatHouseBudgetRange(budgetMinRupees, budgetMaxRupees)}
          to="/dashboard"
        />
      </section>

      <Card>
        <CardHeader className="flex flex-row flex-wrap items-start justify-between gap-3 space-y-0">
          <div>
            <CardTitle>Current construction stage</CardTitle>
            <CardDescription>
              Select the active stage highlighted on the dashboard overview.
            </CardDescription>
          </div>
          <Link
            to={
              currentStageExists && house.currentStageId
                ? `/construction?open=${encodeURIComponent(house.currentStageId)}`
                : "/construction"
            }
            className="inline-flex min-h-9 shrink-0 items-center gap-1 rounded-xl border border-border bg-background px-3 text-xs font-semibold text-foreground transition-colors hover:bg-muted"
          >
            Manage stages
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </CardHeader>
        <CardContent>
          {stagesQuery.isError ? (
            <p role="alert" className="text-sm text-destructive">
              {getErrorMessage(
                stagesQuery.error,
                "Could not load construction stages.",
              )}
            </p>
          ) : (
            <select
              id="current-stage"
              aria-label="Current construction stage"
              value={currentStageExists ? (house.currentStageId ?? "") : ""}
              disabled={
                isGuest ||
                stagesQuery.isLoading ||
                isUpdatingStage ||
                stages.length === 0
              }
              onChange={(event) => {
                if (!isGuest) onStageChange(event.target.value || null);
              }}
              className={fieldInputClass}
            >
              <option value="">
                {stagesQuery.isLoading
                  ? "Loading stages…"
                  : stages.length
                    ? "No current stage"
                    : "No stages available"}
              </option>
              {stages.map((stage) => (
                <option key={stage._id} value={stage._id}>
                  Stage {stage.order} · {stage.name}
                </option>
              ))}
            </select>
          )}

          {isUpdatingStage && (
            <p className="mt-2 inline-flex items-center gap-2 text-xs text-muted-foreground" role="status">
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
              Updating current stage…
            </p>
          )}
          {house.currentStageId && !currentStageExists && (
            <p className="mt-2 text-xs text-warning-foreground">
              The previously selected stage is unavailable. Choose an active stage to replace it.
            </p>
          )}
        </CardContent>
      </Card>

      <Card className="overflow-hidden">
        <CardHeader className="border-b border-border pb-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-muted text-foreground">
              <Layers className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <CardTitle>House Layout</CardTitle>
              <CardDescription>
                Floors and rooms configured for your house build.
              </CardDescription>
            </div>
          </div>
        </CardHeader>

        {house.floors.length ? (
          <div className="divide-y divide-border">
            {house.floors.map((floor) => (
              <FloorSection key={floor._id} floor={floor} />
            ))}
          </div>
        ) : (
          <CardContent className="py-8 text-center text-sm text-muted-foreground">
            No floors are configured.
          </CardContent>
        )}
      </Card>

      <HouseEditDialog
        open={editOpen}
        house={house}
        isSubmitting={isUpdating}
        onSubmit={onUpdate}
        onClose={onCloseEdit}
      />
    </MotionPage>
  );
}

function HouseEditDialog({
  open,
  house,
  isSubmitting,
  onSubmit,
  onClose,
}: {
  open: boolean;
  house: House;
  isSubmitting: boolean;
  onSubmit: (values: HouseUpdateFormValues) => void;
  onClose: () => void;
}) {
  const form = useForm<HouseUpdateFormValues>({
    resolver: zodResolver(houseUpdateSchema),
    values: {
      name: house.name,
      status: house.status,
      startDate: house.startDate.slice(0, 10),
      budgetMin: house.budgetMin / 100,
      budgetMax: house.budgetMax / 100,
    },
  });
  const errors = form.formState.errors;

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Edit house configuration"
      description="Changes are saved to your single house configuration."
      titleId="house-edit-title"
      size="lg"
      preventClose={isSubmitting}
    >
      <form
        className="space-y-4"
        noValidate
        onSubmit={form.handleSubmit(onSubmit)}
      >
        <FormField label="House name" htmlFor="house-name" error={errors.name?.message}>
          <input
            id="house-name"
            className={fieldInputClass}
            disabled={isSubmitting}
            {...form.register("name")}
          />
        </FormField>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <FormField label="Status" htmlFor="house-status" error={errors.status?.message}>
            <select
              id="house-status"
              className={fieldInputClass}
              disabled={isSubmitting}
              {...form.register("status")}
            >
              {statusOptions.map((status) => (
                <option key={status} value={status}>
                  {HOUSE_STATUS_LABELS[status]}
                </option>
              ))}
            </select>
          </FormField>

          <FormField
            label="Construction start date"
            labelId="house-start-date-label"
            error={errors.startDate?.message}
          >
            <Controller
              name="startDate"
              control={form.control}
              render={({ field }) => (
                <DatePicker
                  value={field.value}
                  onChange={field.onChange}
                  disabled={isSubmitting}
                  ariaLabelledBy="house-start-date-label"
                />
              )}
            />
          </FormField>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <FormField
            label="Minimum budget (₹)"
            htmlFor="house-budget-min"
            error={errors.budgetMin?.message}
          >
            <input
              id="house-budget-min"
              type="number"
              min="0"
              step="1"
              inputMode="numeric"
              className={fieldInputClass}
              disabled={isSubmitting}
              {...form.register("budgetMin", { valueAsNumber: true })}
            />
          </FormField>

          <FormField
            label="Maximum budget (₹)"
            htmlFor="house-budget-max"
            error={errors.budgetMax?.message}
          >
            <input
              id="house-budget-max"
              type="number"
              min="0"
              step="1"
              inputMode="numeric"
              className={fieldInputClass}
              disabled={isSubmitting}
              {...form.register("budgetMax", { valueAsNumber: true })}
            />
          </FormField>
        </div>

        <p className="rounded-xl bg-muted/50 px-3 py-2 text-xs text-muted-foreground">
          Enter budgets in rupees (₹). Values are stored in integer paise on the server.
        </p>

        <div className="flex flex-col-reverse gap-2 border-t border-border pt-4 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="min-h-10 rounded-xl border border-border bg-card px-4 text-sm font-medium hover:bg-muted"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-tertiary disabled:opacity-60"
          >
            {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
            {isSubmitting ? "Saving…" : "Save changes"}
          </button>
        </div>
      </form>
    </Dialog>
  );
}

function HouseInfoCard({
  icon,
  label,
  value,
  to,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  to?: string;
}) {
  const card = (
    <Card className={to ? "transition-all hover:-translate-y-0.5 hover:border-brand/40 hover:shadow-card-hover" : undefined}>
      <CardContent className="flex items-center gap-3.5 pt-5">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-muted">
          {icon}
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-medium text-muted-foreground">{label}</p>
          <p className="tabular-nums mt-1 break-words text-sm font-semibold text-foreground sm:text-base">
            {value}
          </p>
        </div>
        {to && <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />}
      </CardContent>
    </Card>
  );

  return to ? <Link to={to}>{card}</Link> : card;
}

function FloorSection({ floor }: { floor: House["floors"][number] }) {
  return (
    <div className="p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <h3 className="break-words text-sm font-semibold text-foreground sm:text-base">
          {floor.name}
        </h3>
        <Badge variant="neutral">
          {floor.rooms.length} {floor.rooms.length === 1 ? "room" : "rooms"}
        </Badge>
      </div>
      <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {floor.rooms.map((room) => (
          <div
            key={room._id}
            className="flex min-h-10 items-center gap-2 rounded-xl border border-border bg-muted/25 px-3 py-2 text-sm text-foreground"
          >
            <Building2 className="h-3.5 w-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
            <span className="break-words">{room.name}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function HouseLoadingState() {
  return (
    <div className="mx-auto w-full max-w-5xl space-y-5 p-4 sm:p-6 lg:p-8" role="status" aria-label="Loading house configuration">
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <Skeleton className="h-3 w-28" />
          <Skeleton className="h-7 w-48" />
        </div>
        <Skeleton className="h-10 w-28 rounded-xl" />
      </div>
      <Skeleton className="h-20 rounded-2xl" />
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Skeleton className="h-24 rounded-2xl" />
        <Skeleton className="h-24 rounded-2xl" />
      </div>
      <Skeleton className="h-56 rounded-2xl" />
    </div>
  );
}

function HouseEmptyState({
  isInitializing,
  onInitialize,
}: {
  isInitializing: boolean;
  onInitialize: () => void;
}) {
  const isGuest = useIsGuest();
  const form = useForm<HouseInitializeFormValues>({
    resolver: zodResolver(houseInitializeSchema),
    defaultValues: { confirm: true },
  });

  return (
    <div className="mx-auto w-full max-w-5xl p-3 sm:p-6 lg:p-8">
      <form
        onSubmit={form.handleSubmit(onInitialize)}
        className="rounded-3xl border border-dashed border-border bg-card p-5 text-center shadow-card sm:p-10"
      >
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-soft text-brand">
          <Home className="h-7 w-7" aria-hidden="true" />
        </div>
        <h1 className="mt-4 text-xl font-bold text-foreground">Set up your house</h1>
        <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">
          {isGuest
            ? "House configuration has not been initialized in this workspace yet."
            : "Initialize the default house configuration to start tracking construction stages, budgets, and expenses."}
        </p>
        {!isGuest && form.formState.errors.confirm && (
          <p role="alert" className="mt-3 text-sm text-destructive">
            {form.formState.errors.confirm.message}
          </p>
        )}
        {!isGuest && (
          <button
            type="submit"
            disabled={isInitializing}
            className="mx-auto mt-6 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-tertiary disabled:opacity-60"
          >
            {isInitializing && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
            {isInitializing ? "Initializing…" : "Initialize house"}
          </button>
        )}
      </form>
    </div>
  );
}

function isHouseMissing(error: unknown): boolean {
  return isAxiosError(error) && error.response?.status === 404;
}

function getErrorMessage(error: unknown, fallback: string): string {
  if (isAxiosError<{ message?: string }>(error)) {
    return error.response?.data?.message || error.message || fallback;
  }
  return error instanceof Error ? error.message : fallback;
}
