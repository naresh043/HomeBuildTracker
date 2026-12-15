import { PaginationBar } from "@/components/ui/states";

export default function ReceiptPagination({
  page,
  pages,
  onChange,
}: {
  page: number;
  pages: number;
  onChange: (page: number) => void;
}) {
  return (
    <PaginationBar
      page={page}
      totalPages={pages}
      onPageChange={onChange}
      ariaLabel="Receipts pagination"
    />
  );
}
