import { PaginationBar } from "@/components/ui/states";
import type { SupplierAgreementPagination as Pagination } from "@/features/supplier-agreements/supplier-agreement.types";

interface Props {
  pagination: Pagination;
  onPageChange: (page: number) => void;
}

export default function SupplierAgreementPagination({
  pagination,
  onPageChange,
}: Props) {
  return (
    <PaginationBar
      page={pagination.page}
      totalPages={pagination.pages}
      totalItems={pagination.total}
      itemLabel="agreements"
      hasPreviousPage={pagination.page > 1}
      hasNextPage={pagination.page < pagination.pages}
      onPageChange={onPageChange}
      ariaLabel="Supplier Agreement pages"
    />
  );
}
