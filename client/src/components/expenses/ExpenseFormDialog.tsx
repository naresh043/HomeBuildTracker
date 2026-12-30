import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm, useWatch } from "react-hook-form";
import { Loader2 } from "lucide-react";

import { DatePicker } from "@/components/ui/date-picker";
import { Dialog } from "@/components/ui/dialog";
import {
  FormField,
  fieldInputClass,
  fieldTextareaClass,
} from "@/components/ui/form-controls";
import { expenseSchema, type ExpenseFormValues } from "@/features/expenses/expense.schema";
import type { Expense } from "@/features/expenses/expense.types";
import {
  EXPENSE_CATEGORY_LABELS,
  EXPENSE_METHOD_LABELS,
} from "@/features/expenses/expense.utils";
import { getLocalDateIso } from "@/lib/date";
import type { ConstructionStage } from "@/features/stages/stage.types";

interface Props {
  open: boolean;
  expense: Expense | null;
  stages: ConstructionStage[];
  currentUserId: string;
  optionsLoading: boolean;
  optionsError?: string;
  isSubmitting: boolean;
  onSubmit: (values: ExpenseFormValues) => void | Promise<void>;
  onClose: () => void;
}

export default function ExpenseFormDialog({
  open,
  expense,
  stages,
  currentUserId,
  optionsLoading,
  optionsError,
  isSubmitting,
  onSubmit,
  onClose,
}: Props) {
  const form = useForm<ExpenseFormValues>({
    resolver: zodResolver(expenseSchema),
    values: expense
      ? {
          date: expense.date.slice(0, 10),
          amount: expense.amount,
          category: expense.category,
          method: expense.method,
          stageId: expense.stageId ?? "",
          notes: expense.notes ?? "",
        }
      : {
          date: getLocalDateIso(),
          amount: 0,
          category: "MISC",
          method: "CASH",
          stageId: "",
          notes: "",
        },
  });

  const notesLength = useWatch({ control: form.control, name: "notes" })?.length ?? 0;
  const errors = form.formState.errors;

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={expense ? "Edit expense" : "Add expense"}
      description="Record a non-payment cost related to your house construction."
      titleId="expense-form-title"
      size="xl"
      preventClose={isSubmitting}
    >
      {optionsError && (
        <p
          role="alert"
          className="mb-4 rounded-xl bg-destructive-soft p-3 text-sm text-destructive"
        >
          {optionsError}
        </p>
      )}

      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <FormField
            label="Date"
            labelId="expense-date-label"
            required
            error={errors.date?.message}
          >
            <Controller
              name="date"
              control={form.control}
              render={({ field }) => (
                <DatePicker
                  value={field.value}
                  onChange={field.onChange}
                  disabled={isSubmitting}
                  placeholder="Choose expense date"
                  ariaLabelledBy="expense-date-label"
                />
              )}
            />
          </FormField>

          <FormField
            label="Amount (₹)"
            htmlFor="expense-amount"
            required
            error={errors.amount?.message}
          >
            <input
              id="expense-amount"
              type="number"
              min="0.01"
              max="100000000"
              step="0.01"
              inputMode="decimal"
              disabled={isSubmitting}
              className={fieldInputClass}
              placeholder="e.g. 2500"
              {...form.register("amount", { valueAsNumber: true })}
            />
          </FormField>

          <FormField
            label="Category"
            htmlFor="expense-category"
            required
            error={errors.category?.message}
          >
            <select
              id="expense-category"
              disabled={isSubmitting}
              className={fieldInputClass}
              {...form.register("category")}
            >
              {Object.entries(EXPENSE_CATEGORY_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </FormField>

          <FormField
            label="Payment method"
            htmlFor="expense-method"
            required
            error={errors.method?.message}
          >
            <select
              id="expense-method"
              disabled={isSubmitting}
              className={fieldInputClass}
              {...form.register("method")}
            >
              {Object.entries(EXPENSE_METHOD_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </FormField>
        </div>

        <FormField
          label="Construction stage (optional)"
          htmlFor="expense-stage"
          hint={
            optionsLoading
              ? "Loading construction stages…"
              : stages.length
                ? "Link this expense to a stage if it applies."
                : "No construction stages are available yet."
          }
          error={errors.stageId?.message}
        >
          <select
            id="expense-stage"
            disabled={isSubmitting || optionsLoading}
            className={fieldInputClass}
            {...form.register("stageId")}
          >
            <option value="">No stage selected</option>
            {stages
              .filter((stage) => !stage.isDeleted || stage._id === expense?.stageId)
              .map((stage) => (
                <option key={stage._id} value={stage._id}>
                  {stage.name}
                  {stage.isDeleted ? " (deleted)" : ""}
                </option>
              ))}
          </select>
        </FormField>

        <FormField
          label="Notes (optional)"
          htmlFor="expense-notes"
          hint={`${notesLength}/1000 characters`}
          error={errors.notes?.message}
        >
          <textarea
            id="expense-notes"
            rows={3}
            maxLength={1000}
            disabled={isSubmitting}
            className={fieldTextareaClass}
            placeholder="Add a short description"
            {...form.register("notes")}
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
            disabled={isSubmitting || optionsLoading || !currentUserId}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-tertiary disabled:opacity-55"
          >
            {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
            {isSubmitting ? "Saving…" : expense ? "Save changes" : "Add expense"}
          </button>
        </div>
      </form>
    </Dialog>
  );
}
