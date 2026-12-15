import { Plus, ReceiptText } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";

export default function ExpenseHeader({
  count,
  onAdd,
}: {
  count: number;
  onAdd: () => void;
}) {
  return (
    <PageHeader
      title="Expenses"
      description="Track transport, utilities, tools, and other construction expenses."
      icon={ReceiptText}
      countLabel={`${count} ${count === 1 ? "expense" : "expenses"}`}
      breadcrumbs={[{ label: "Dashboard", to: "/dashboard" }, { label: "Expenses" }]}
      actions={
        <button
          type="button"
          onClick={onAdd}
          className="inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-medium text-primary-foreground shadow-xs transition-colors hover:bg-primary/90 sm:w-auto"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Add expense
        </button>
      }
    />
  );
}
