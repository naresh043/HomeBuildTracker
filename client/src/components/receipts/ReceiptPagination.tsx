import { PaginationBar } from "@/components/ui/states";

export default function ReceiptPagination({
  page,
  pages,
  totalItems,
  onChange,
}: {
  page: number;
  pages: number;
  totalItems?: number;
  onChange: (page: number) => void;
}) {
  return (
    <PaginationBar
      page={page}
      totalPages={pages}
      totalItems={totalItems}
      itemLabel="receipts"
      onPageChange={onChange}
      ariaLabel="Receipts pagination"
    />
  );
}
