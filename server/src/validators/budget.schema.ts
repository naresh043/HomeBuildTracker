import { z } from "zod";
import { BUDGET_STATUS, type BudgetStatus } from "../constants/budget";

const emptySchema = z.object({});

const objectIdSchema = z
  .string()
  .regex(/^[a-f\d]{24}$/i, "Must be a valid MongoDB ObjectId");

const plannedAmountSchema = z
  .number()
  .finite()
  .positive("Planned amount must be greater than zero")
  .max(100_000_000, "Planned amount cannot exceed ₹10 crore");

const budgetStatusSchema = z.enum(
  Object.values(BUDGET_STATUS) as [BudgetStatus, ...BudgetStatus[]],
);

export const createBudgetSchema = z.object({
  body: z
    .object({
      stageId: objectIdSchema,
      plannedAmount: plannedAmountSchema,
      notes: z.string().trim().max(1000).optional(),
    })
    .strict(),
  params: emptySchema,
  query: emptySchema,
});

export const listBudgetsSchema = z.object({
  body: emptySchema,
  params: emptySchema,
  query: z.object({
    q: z.string().trim().max(100).optional(),
    stageId: objectIdSchema.optional(),
    status: budgetStatusSchema.optional(),
    includeDeleted: z
      .enum(["true", "false"])
      .transform((value) => value === "true")
      .default(false),
    deletedOnly: z
      .enum(["true", "false"])
      .transform((value) => value === "true")
      .default(false),
  }),
});

export const getBudgetSummarySchema = z.object({
  body: emptySchema,
  params: emptySchema,
  query: emptySchema,
});

export const getBudgetSchema = z.object({
  body: emptySchema,
  params: z.object({
    budgetId: objectIdSchema,
  }),
  query: z.object({
    includeDeleted: z
      .enum(["true", "false"])
      .transform((value) => value === "true")
      .default(false),
  }),
});

export const updateBudgetSchema = z.object({
  body: z
    .object({
      plannedAmount: plannedAmountSchema.optional(),
      notes: z.string().trim().max(1000).nullable().optional(),
    })
    .strict()
    .refine((data) => Object.keys(data).length > 0, {
      message: "At least one field is required for update",
    }),
  params: z.object({
    budgetId: objectIdSchema,
  }),
  query: emptySchema,
});

export const deleteBudgetSchema = z.object({
  body: emptySchema,
  params: z.object({
    budgetId: objectIdSchema,
  }),
  query: emptySchema,
});

export const restoreBudgetSchema = z.object({
  body: emptySchema,
  params: z.object({
    budgetId: objectIdSchema,
  }),
  query: emptySchema,
});
