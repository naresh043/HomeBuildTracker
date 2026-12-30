import ExpenseCard from "./ExpenseCard";
import type {
  Expense,
  ExpenseCategory,
  ExpenseMethod,
} from "@/features/expenses/expense.types";
import { MotionCardItem, MotionGrid } from "@/lib/motion";

export default function ExpenseList({
  expenses,
  stageNames,
  restoringId,
  onDetails,
  onEdit,
  onDelete,
  onRestore,
  onFilterCategory,
  onFilterMethod,
}: {
  expenses: Expense[];
  stageNames: Map<string, string>;
  restoringId?: string;
  onDetails: (expense: Expense) => void;
  onEdit: (expense: Expense) => void;
  onDelete: (expense: Expense) => void;
  onRestore: (expense: Expense) => void;
  onFilterCategory?: (category: ExpenseCategory) => void;
  onFilterMethod?: (method: ExpenseMethod) => void;
}) {
  if (!expenses.length) return null;

  return (
    <MotionGrid className="grid grid-cols-1 gap-3 lg:grid-cols-2">
      {expenses.map((expense) => (
        <MotionCardItem key={expense.id}>
          <ExpenseCard
            expense={expense}
            stageName={
              expense.stageId
                ? (stageNames.get(expense.stageId) ?? "Stage unavailable")
                : "No stage"
            }
            isRestoring={restoringId === expense.id}
            onDetails={onDetails}
            onEdit={onEdit}
            onDelete={onDelete}
            onRestore={onRestore}
            onFilterCategory={onFilterCategory}
            onFilterMethod={onFilterMethod}
          />
        </MotionCardItem>
      ))}
    </MotionGrid>
  );
}
