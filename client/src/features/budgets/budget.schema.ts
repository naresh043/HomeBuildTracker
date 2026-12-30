import { z } from "zod";

export const budgetFormSchema = z.object({
  stageId: z.string().min(1, "Please select a construction stage"),
  plannedAmount: z
    .string()
    .trim()
    .min(1, "Planned budget amount is required")
    .refine((value) => {
      const num = Number(value);
      return Number.isFinite(num) && num > 0;
    }, "Planned amount must be greater than zero")
    .refine((value) => {
      const num = Number(value);
      return Number.isFinite(num) && num <= 100_000_000;
    }, "Planned amount cannot exceed ₹10 crore"),
  notes: z
    .string()
    .max(1000, "Notes cannot exceed 1000 characters")
    .optional(),
});

export type BudgetFormValues = z.infer<typeof budgetFormSchema>;
