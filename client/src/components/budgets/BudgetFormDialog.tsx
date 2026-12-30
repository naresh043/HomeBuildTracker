import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { useEffect } from "react";
import { useForm } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import {
  fieldInputClass,
  fieldTextareaClass,
  FormField,
} from "@/components/ui/form-controls";
import {
  budgetFormSchema,
  type BudgetFormValues,
} from "@/features/budgets/budget.schema";
import type { BudgetItem } from "@/features/budgets/budget.types";

export interface StageOption {
  id: string;
  name: string;
  order: number;
}

interface BudgetFormDialogProps {
  open: boolean;
  onClose: () => void;
  editingBudget: BudgetItem | null;
  availableStages: StageOption[];
  preselectedStageId?: string;
  isSubmitting: boolean;
  onSubmit: (values: BudgetFormValues) => Promise<void>;
}

export function BudgetFormDialog({
  open,
  onClose,
  editingBudget,
  availableStages,
  preselectedStageId,
  isSubmitting,
  onSubmit,
}: BudgetFormDialogProps) {
  const isEditing = Boolean(editingBudget);

  const form = useForm<BudgetFormValues>({
    resolver: zodResolver(budgetFormSchema),
    defaultValues: {
      stageId: "",
      plannedAmount: "",
      notes: "",
    },
  });

  useEffect(() => {
    if (!open) return;
    if (editingBudget) {
      form.reset({
        stageId: editingBudget.stageId,
        plannedAmount: String(editingBudget.plannedAmount),
        notes: editingBudget.notes ?? "",
      });
    } else {
      const initialStage =
        preselectedStageId &&
        availableStages.some((stage) => stage.id === preselectedStageId)
          ? preselectedStageId
          : (availableStages[0]?.id ?? "");
      form.reset({
        stageId: initialStage,
        plannedAmount: "",
        notes: "",
      });
    }
  }, [open, editingBudget, preselectedStageId, availableStages, form]);

  const handleFormSubmit = form.handleSubmit(async (values) => {
    await onSubmit(values);
  });

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={isEditing ? "Edit stage budget" : "Set stage budget"}
      description={
        isEditing
          ? `Update planned spending limit for ${editingBudget?.stage?.name ?? "this stage"}.`
          : "Assign a planned spending target to a construction stage to track variance and overruns."
      }
      titleId="budget-form-dialog-title"
      size="md"
      preventClose={isSubmitting}
      footer={
        <>
          <Button
            type="button"
            variant="outline"
            disabled={isSubmitting}
            onClick={onClose}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            form="budget-form"
            disabled={isSubmitting || (!isEditing && availableStages.length === 0)}
          >
            {isSubmitting && (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            )}
            {isEditing
              ? isSubmitting
                ? "Saving…"
                : "Save changes"
              : isSubmitting
                ? "Creating…"
                : "Save budget"}
          </Button>
        </>
      }
    >
      <form id="budget-form" onSubmit={handleFormSubmit} className="space-y-4">
        <FormField
          label="Construction stage"
          htmlFor="budget-stage-select"
          required
          error={form.formState.errors.stageId?.message}
          hint={
            !isEditing && availableStages.length === 0
              ? "Every active construction stage already has a budget allocation."
              : undefined
          }
        >
          {isEditing ? (
            <input
              id="budget-stage-select"
              type="text"
              value={
                editingBudget?.stage
                  ? `Stage ${editingBudget.stage.order} · ${editingBudget.stage.name}`
                  : "Selected stage"
              }
              disabled
              className={fieldInputClass}
            />
          ) : (
            <select
              id="budget-stage-select"
              disabled={isSubmitting || availableStages.length === 0}
              className={fieldInputClass}
              {...form.register("stageId")}
            >
              {availableStages.length === 0 ? (
                <option value="">No unbudgeted stages available</option>
              ) : (
                availableStages.map((stage) => (
                  <option key={stage.id} value={stage.id}>
                    Stage {stage.order} · {stage.name}
                  </option>
                ))
              )}
            </select>
          )}
        </FormField>

        <FormField
          label="Planned budget (₹)"
          htmlFor="budget-planned-amount"
          required
          hint="Enter amount in rupees. Alerts trigger at 80% utilization."
          error={form.formState.errors.plannedAmount?.message}
        >
          <input
            id="budget-planned-amount"
            type="number"
            inputMode="decimal"
            step="0.01"
            min="1"
            max="100000000"
            placeholder="e.g. 1200000"
            disabled={isSubmitting}
            className={fieldInputClass}
            {...form.register("plannedAmount")}
          />
        </FormField>

        <FormField
          label="Notes"
          htmlFor="budget-notes"
          hint="Optional scope notes or assumptions for this stage allocation."
          error={form.formState.errors.notes?.message}
        >
          <textarea
            id="budget-notes"
            rows={3}
            maxLength={1000}
            placeholder="e.g. Includes steel, shuttering, and slab casting labour"
            disabled={isSubmitting}
            className={fieldTextareaClass}
            {...form.register("notes")}
          />
        </FormField>
      </form>
    </Dialog>
  );
}
