import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { useEffect } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";

import { DatePicker } from "@/components/ui/date-picker";
import {
  FormField,
  fieldInputClass,
  fieldTextareaClass,
} from "@/components/ui/form-controls";
import type { ConstructionStage } from "@/features/stages/stage.types";
import { CONSTRUCTION_STAGE_STATUS_LABELS } from "@/features/stages/stage.utils";
import {
  createStageSchema,
  updateStageSchema,
  type CreateStageFormValues,
  type UpdateStageFormValues,
} from "@/features/stages/stage.schema";

interface StageFormProps {
  stage?: ConstructionStage | null;
  isSubmitting?: boolean;
  onSubmit: (
    values: CreateStageFormValues | UpdateStageFormValues,
  ) => Promise<void> | void;
  onClose: () => void;
}

const STATUS_OPTIONS = [
  { value: "NOT_STARTED", label: CONSTRUCTION_STAGE_STATUS_LABELS.NOT_STARTED },
  { value: "IN_PROGRESS", label: CONSTRUCTION_STAGE_STATUS_LABELS.IN_PROGRESS },
  { value: "COMPLETED", label: CONSTRUCTION_STAGE_STATUS_LABELS.COMPLETED },
  { value: "ON_HOLD", label: CONSTRUCTION_STAGE_STATUS_LABELS.ON_HOLD },
] as const;

const toDateInputValue = (date?: string): string => date?.slice(0, 10) ?? "";

export default function StageForm({
  stage,
  isSubmitting = false,
  onSubmit,
  onClose,
}: StageFormProps) {
  const isEditMode = Boolean(stage);

  const createForm = useForm<CreateStageFormValues>({
    resolver: zodResolver(createStageSchema),
    defaultValues: {
      name: "",
      description: "",
      status: "NOT_STARTED",
      order: 1,
      startDate: "",
      completionDate: "",
      notes: "",
    },
  });

  const updateForm = useForm<UpdateStageFormValues>({
    resolver: zodResolver(updateStageSchema),
    defaultValues: {
      name: stage?.name ?? "",
      description: stage?.description ?? "",
      status: stage?.status ?? "NOT_STARTED",
      startDate: toDateInputValue(stage?.startDate),
      completionDate: toDateInputValue(stage?.completionDate),
      notes: stage?.notes ?? "",
    },
  });

  useEffect(() => {
    if (!stage) {
      createForm.reset({
        name: "",
        description: "",
        status: "NOT_STARTED",
        order: 1,
        startDate: "",
        completionDate: "",
        notes: "",
      });
      return;
    }

    updateForm.reset({
      name: stage.name,
      description: stage.description ?? "",
      status: stage.status,
      startDate: toDateInputValue(stage.startDate),
      completionDate: toDateInputValue(stage.completionDate),
      notes: stage.notes ?? "",
    });
  }, [stage, createForm, updateForm]);

  const createStatus = useWatch({ control: createForm.control, name: "status" });
  const updateStatus = useWatch({ control: updateForm.control, name: "status" });
  const isCreateCompleted = createStatus === "COMPLETED";
  const isUpdateCompleted = updateStatus === "COMPLETED";

  return !isEditMode ? (
    <form
      id="create-stage-form"
      onSubmit={createForm.handleSubmit((values) => onSubmit(values))}
      className="space-y-4"
      noValidate
    >
      <FormField
        label="Stage name"
        htmlFor="stage-name"
        required
        error={createForm.formState.errors.name?.message}
      >
        <input
          id="stage-name"
          type="text"
          placeholder="e.g. Electrical"
          disabled={isSubmitting}
          className={fieldInputClass}
          {...createForm.register("name")}
        />
      </FormField>

      <FormField
        label="Description"
        htmlFor="stage-description"
        error={createForm.formState.errors.description?.message}
      >
        <textarea
          id="stage-description"
          rows={3}
          placeholder="Describe the work included in this stage"
          disabled={isSubmitting}
          className={fieldTextareaClass}
          {...createForm.register("description")}
        />
      </FormField>

      <FormField
        label="Status"
        htmlFor="stage-status"
        hint="New stages are appended after active stages. Use Reorder to adjust sequence."
        error={createForm.formState.errors.status?.message}
      >
        <select
          id="stage-status"
          disabled={isSubmitting}
          className={fieldInputClass}
          {...createForm.register("status")}
        >
          {STATUS_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </FormField>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <FormField
          label="Start date"
          labelId="create-stage-start-date-label"
          error={createForm.formState.errors.startDate?.message}
        >
          <Controller
            name="startDate"
            control={createForm.control}
            render={({ field }) => (
              <DatePicker
                value={field.value}
                onChange={field.onChange}
                disabled={isSubmitting}
                clearable
                placeholder="Select start date"
                ariaLabelledBy="create-stage-start-date-label"
              />
            )}
          />
        </FormField>

        {isCreateCompleted && (
          <FormField
            label="Completion date"
            labelId="create-stage-completion-date-label"
            required
            error={createForm.formState.errors.completionDate?.message}
          >
            <Controller
              name="completionDate"
              control={createForm.control}
              render={({ field }) => (
                <DatePicker
                  value={field.value}
                  onChange={field.onChange}
                  disabled={isSubmitting}
                  placeholder="Select completion date"
                  ariaLabelledBy="create-stage-completion-date-label"
                />
              )}
            />
          </FormField>
        )}
      </div>

      <FormField
        label="Notes"
        htmlFor="stage-notes"
        error={createForm.formState.errors.notes?.message}
      >
        <textarea
          id="stage-notes"
          rows={3}
          placeholder="Optional notes"
          disabled={isSubmitting}
          className={fieldTextareaClass}
          {...createForm.register("notes")}
        />
      </FormField>

      <div className="flex flex-col-reverse gap-2 border-t border-border pt-4 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={onClose}
          disabled={isSubmitting}
          className="min-h-11 rounded-xl border border-border bg-card px-4 text-sm font-medium text-foreground transition-colors hover:bg-muted disabled:opacity-55"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-tertiary disabled:opacity-55"
        >
          {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
          {isSubmitting ? "Creating…" : "Create stage"}
        </button>
      </div>
    </form>
  ) : (
    <form
      id="update-stage-form"
      onSubmit={updateForm.handleSubmit((values) => onSubmit(values))}
      className="space-y-4"
      noValidate
    >
      <FormField
        label="Stage name"
        htmlFor="edit-stage-name"
        required
        error={updateForm.formState.errors.name?.message}
      >
        <input
          id="edit-stage-name"
          type="text"
          disabled={isSubmitting}
          className={fieldInputClass}
          {...updateForm.register("name")}
        />
      </FormField>

      <FormField
        label="Description"
        htmlFor="edit-stage-description"
        error={updateForm.formState.errors.description?.message}
      >
        <textarea
          id="edit-stage-description"
          rows={2}
          placeholder="Describe the work included in this stage"
          disabled={isSubmitting}
          className={fieldTextareaClass}
          {...updateForm.register("description")}
        />
      </FormField>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <FormField
          label="Status"
          htmlFor="edit-stage-status"
          error={updateForm.formState.errors.status?.message}
        >
          <select
            id="edit-stage-status"
            disabled={isSubmitting}
            className={fieldInputClass}
            {...updateForm.register("status")}
          >
            {STATUS_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </FormField>

        <div>
          <span className="mb-1.5 block text-sm font-medium text-foreground">
            Current order
          </span>
          <div className="flex min-h-11 items-center rounded-xl border border-border bg-muted/40 px-3.5 text-sm font-medium text-muted-foreground">
            Stage {stage?.order ?? "—"}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <FormField
          label="Start date"
          labelId="edit-stage-start-date-label"
          error={updateForm.formState.errors.startDate?.message}
        >
          <Controller
            name="startDate"
            control={updateForm.control}
            render={({ field }) => (
              <DatePicker
                value={field.value}
                onChange={field.onChange}
                disabled={isSubmitting}
                clearable
                placeholder="Select start date"
                ariaLabelledBy="edit-stage-start-date-label"
              />
            )}
          />
        </FormField>

        {isUpdateCompleted && (
          <FormField
            label="Completion date"
            labelId="edit-stage-completion-date-label"
            required
            error={updateForm.formState.errors.completionDate?.message}
          >
            <Controller
              name="completionDate"
              control={updateForm.control}
              render={({ field }) => (
                <DatePicker
                  value={field.value}
                  onChange={field.onChange}
                  disabled={isSubmitting}
                  placeholder="Select completion date"
                  ariaLabelledBy="edit-stage-completion-date-label"
                />
              )}
            />
          </FormField>
        )}
      </div>

      <FormField
        label="Notes"
        htmlFor="edit-stage-notes"
        error={updateForm.formState.errors.notes?.message}
      >
        <textarea
          id="edit-stage-notes"
          rows={3}
          placeholder="Optional notes"
          disabled={isSubmitting}
          className={fieldTextareaClass}
          {...updateForm.register("notes")}
        />
      </FormField>

      <div className="flex flex-col-reverse gap-2 border-t border-border pt-4 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={onClose}
          disabled={isSubmitting}
          className="min-h-11 rounded-xl border border-border bg-card px-4 text-sm font-medium text-foreground transition-colors hover:bg-muted disabled:opacity-55"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-tertiary disabled:opacity-55"
        >
          {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
          {isSubmitting ? "Saving…" : "Save changes"}
        </button>
      </div>
    </form>
  );
}
