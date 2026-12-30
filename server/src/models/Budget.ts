import { Document, Schema, Types, model } from "mongoose";

export interface IBudget extends Document {
  stageId: Types.ObjectId;
  plannedAmountPaise: number;
  notes?: string;
  createdBy: Types.ObjectId;
  isDeleted: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const budgetSchema = new Schema<IBudget>(
  {
    stageId: {
      type: Schema.Types.ObjectId,
      ref: "ConstructionStage",
      required: [true, "Construction stage is required"],
      index: true,
    },

    /**
     * All money values are stored as safe integer paise.
     * Example: ₹10,00,000 -> 100,000,000 paise
     */
    plannedAmountPaise: {
      type: Number,
      required: [true, "Planned budget amount is required"],
      min: [1, "Planned budget amount must be greater than zero"],
      validate: {
        validator: Number.isSafeInteger,
        message: "Planned budget amount must be a safe integer in paise",
      },
    },

    notes: {
      type: String,
      trim: true,
      maxlength: [1000, "Budget notes cannot exceed 1000 characters"],
    },

    createdBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Created by user is required"],
      index: true,
    },

    isDeleted: {
      type: Boolean,
      default: false,
      required: true,
      index: true,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

/**
 * Only one active budget allocation is permitted per construction stage.
 */
budgetSchema.index(
  { stageId: 1 },
  {
    unique: true,
    partialFilterExpression: { isDeleted: false },
    name: "budgets_active_stage_unique_idx",
  },
);

budgetSchema.index(
  { isDeleted: 1, createdAt: -1 },
  {
    name: "budgets_active_created_idx",
  },
);

export const Budget = model<IBudget>("Budget", budgetSchema);
