import { PaginationBar } from "@/components/ui/states";
import type { ContractPagination as Pagination } from "@/features/contracts/contract.types";

interface Props {
  pagination: Pagination;
  onPageChange: (page: number) => void;
}

export default function ContractPagination({ pagination, onPageChange }: Props) {
  return (
    <PaginationBar
      page={pagination.page}
      totalPages={pagination.totalPages}
      totalItems={pagination.total}
      itemLabel="contracts"
      hasPreviousPage={pagination.hasPreviousPage}
      hasNextPage={pagination.hasNextPage}
      onPageChange={onPageChange}
      ariaLabel="Contract pages"
    />
  );
}
