import { PaginationBar } from "@/components/ui/states";
import type { ExpensePagination as ExpensePaginationType } from "@/features/expenses/expense.types";

export default function ExpensePagination({
  pagination,
  onPageChange,
}: {
  pagination: ExpensePaginationType;
  onPageChange: (page: number) => void;
}) {
  return (
    <PaginationBar
      page={pagination.page}
      totalPages={pagination.totalPages}
      totalItems={pagination.total}
      itemLabel="expenses"
      hasPreviousPage={pagination.hasPreviousPage}
      hasNextPage={pagination.hasNextPage}
      onPageChange={onPageChange}
      ariaLabel="Expense pages"
    />
  );
}
