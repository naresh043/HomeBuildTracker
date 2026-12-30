import axios from "axios";
import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { toast } from "sonner";

import ReceiptDeleteDialog from "@/components/receipts/ReceiptDeleteDialog";
import ReceiptDetailsDialog from "@/components/receipts/ReceiptDetailsDialog";
import ReceiptEmptyState from "@/components/receipts/ReceiptEmptyState";
import ReceiptErrorState from "@/components/receipts/ReceiptErrorState";
import ReceiptFilters from "@/components/receipts/ReceiptFilters";
import ReceiptHeader from "@/components/receipts/ReceiptHeader";
import ReceiptLinkDialog from "@/components/receipts/ReceiptLinkDialog";
import ReceiptList from "@/components/receipts/ReceiptList";
import ReceiptLoadingState from "@/components/receipts/ReceiptLoadingState";
import ReceiptPagination from "@/components/receipts/ReceiptPagination";
import ReceiptUnlinkDialog from "@/components/receipts/ReceiptUnlinkDialog";
import ReceiptUploadDialog from "@/components/receipts/ReceiptUploadDialog";
import { UpdatingBanner } from "@/components/ui/states";
import { useIsGuest } from "@/features/auth/useIsGuest";
import {
  useDeleteReceiptMutation,
  useLinkReceiptMutation,
  useRestoreReceiptMutation,
  useUnlinkReceiptMutation,
  useUploadReceiptMutation,
} from "@/features/receipts/receipt.mutations";
import {
  useReceiptQuery,
  useReceiptsQuery,
} from "@/features/receipts/receipt.queries";
import {
  RECEIPT_SOURCE_TYPES,
  type Receipt,
  type ReceiptFileType,
  type ReceiptLinkPayload,
  type ReceiptSourceType,
  type ReceiptUnlinkPayload,
} from "@/features/receipts/receipt.types";
import type { ReceiptUploadValues } from "@/features/receipts/receipt.schema";
import { MotionPage } from "@/lib/motion";

const getErrorMessage = (error: unknown, fallback: string) =>
  axios.isAxiosError<{ message?: string }>(error)
    ? (error.response?.data?.message ?? fallback)
    : error instanceof Error
      ? error.message
      : fallback;

type LinkKind = "payment" | "materialReceipt" | "expense";

const VALID_SOURCE_TYPES = new Set<ReceiptSourceType>(RECEIPT_SOURCE_TYPES);
const VALID_FILE_TYPES = new Set<ReceiptFileType>(["IMAGE", "PDF"]);

const linkPayload = (kind: LinkKind, id: string): ReceiptLinkPayload =>
  kind === "payment"
    ? { paymentId: id }
    : kind === "materialReceipt"
      ? { materialReceiptId: id }
      : { expenseId: id };

const unlinkPayload = (kind: LinkKind, id: string): ReceiptUnlinkPayload =>
  linkPayload(kind, id);

export default function ReceiptsPage() {
  const isGuest = useIsGuest();
  const [searchParams, setSearchParams] = useSearchParams();
  const [page, setPage] = useState(1);

  const [linking, setLinking] = useState<Receipt | null>(null);
  const [unlinking, setUnlinking] = useState<Receipt | null>(null);
  const [deleting, setDeleting] = useState<Receipt | null>(null);
  const [uploadError, setUploadError] = useState("");

  const search = searchParams.get("q") ?? "";
  const rawSourceType = searchParams.get("sourceType") ?? "";
  const sourceType: ReceiptSourceType | "" = VALID_SOURCE_TYPES.has(
    rawSourceType as ReceiptSourceType,
  )
    ? (rawSourceType as ReceiptSourceType)
    : "";
  const rawFileType = searchParams.get("fileType") ?? "";
  const fileType: ReceiptFileType | "" = VALID_FILE_TYPES.has(
    rawFileType as ReceiptFileType,
  )
    ? (rawFileType as ReceiptFileType)
    : "";
  const fromDate = searchParams.get("fromDate") ?? "";
  const toDate = searchParams.get("toDate") ?? "";
  const deletedOnly = searchParams.get("deletedOnly") === "true";
  const openId = searchParams.get("open") ?? "";
  const uploadOpen =
    !isGuest &&
    (searchParams.get("action") === "new" ||
      searchParams.get("upload") === "true");

  const updateParams = (
    updates: Record<string, string | null | undefined>,
    resetPageFlag = true,
  ) => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        for (const [key, value] of Object.entries(updates)) {
          if (value === undefined || value === null || value === "") {
            next.delete(key);
          } else {
            next.set(key, value);
          }
        }
        return next;
      },
      { replace: true },
    );
    if (resetPageFlag) setPage(1);
  };

  const params = {
    ...(search.trim() ? { q: search.trim() } : {}),
    ...(sourceType ? { sourceType } : {}),
    ...(fileType ? { fileType } : {}),
    ...(fromDate ? { fromDate } : {}),
    ...(toDate ? { toDate } : {}),
    ...(deletedOnly ? { includeDeleted: true, deletedOnly: true } : {}),
    page,
    limit: 20,
  };

  const list = useReceiptsQuery(params);
  const visibleItems = useMemo(
    () => list.data?.data.items ?? [],
    [list.data?.data.items],
  );

  const matchedDetails = useMemo(
    () => (openId ? visibleItems.find((item) => item._id === openId) : undefined),
    [openId, visibleItems],
  );
  const singleReceiptQuery = useReceiptQuery(
    openId,
    Boolean(openId && !matchedDetails),
  );
  const details = openId
    ? (matchedDetails ?? singleReceiptQuery.data?.data ?? null)
    : null;

  const hasFilters = Boolean(
    search.trim() || sourceType || fileType || fromDate || toDate || deletedOnly,
  );

  const upload = useUploadReceiptMutation();
  const remove = useDeleteReceiptMutation();
  const restore = useRestoreReceiptMutation();
  const link = useLinkReceiptMutation();
  const unlink = useUnlinkReceiptMutation();

  const changeFilter = (
    key: "search" | "sourceType" | "fileType" | "fromDate" | "toDate" | "deletedOnly",
    value: string | boolean,
  ) => {
    if (key === "search") updateParams({ q: String(value) });
    else if (key === "deletedOnly") {
      updateParams({ deletedOnly: value ? "true" : null });
    } else {
      updateParams({ [key]: String(value) });
    }
  };

  const clearFilters = () => {
    updateParams({
      q: null,
      sourceType: null,
      fileType: null,
      fromDate: null,
      toDate: null,
      deletedOnly: null,
    });
  };

  const openUpload = () => {
    setUploadError("");
    updateParams({ action: "new" }, false);
  };

  const closeUpload = () => {
    updateParams({ action: null, upload: null }, false);
  };

  const openDetails = (receipt: Receipt) => {
    updateParams({ open: receipt._id }, false);
  };

  const closeDetails = () => {
    updateParams({ open: null }, false);
  };

  const submitUpload = async (values: ReceiptUploadValues) => {
    setUploadError("");
    try {
      await upload.mutateAsync(values);
      setPage(1);
      toast.success("Receipt uploaded successfully");
      closeUpload();
    } catch (error) {
      setUploadError(getErrorMessage(error, "Unable to upload receipt"));
    }
  };

  const confirmDelete = async () => {
    if (!deleting) return;
    try {
      await remove.mutateAsync(deleting._id);
      if (openId === deleting._id) closeDetails();
      setDeleting(null);
      toast.success("Receipt deleted successfully");
    } catch (error) {
      toast.error(getErrorMessage(error, "Unable to delete receipt"));
    }
  };

  const restoreReceipt = async (receipt: Receipt) => {
    try {
      await restore.mutateAsync(receipt._id);
      if (openId === receipt._id) closeDetails();
      toast.success("Receipt restored successfully");
    } catch (error) {
      toast.error(getErrorMessage(error, "Unable to restore receipt"));
    }
  };

  const doLink = async (kind: LinkKind, id: string) => {
    if (!linking) return;
    try {
      await link.mutateAsync({
        id: linking._id,
        payload: linkPayload(kind, id),
      });
      setLinking(null);
      toast.success("Receipt linked successfully");
    } catch (error) {
      toast.error(getErrorMessage(error, "Unable to link receipt"));
    }
  };

  const doUnlink = async (kind: LinkKind, id: string) => {
    if (!unlinking) return;
    try {
      await unlink.mutateAsync({
        id: unlinking._id,
        payload: unlinkPayload(kind, id),
      });
      setUnlinking(null);
      toast.success("Receipt unlinked successfully");
    } catch (error) {
      toast.error(getErrorMessage(error, "Unable to unlink receipt"));
    }
  };

  return (
    <MotionPage className="mx-auto flex w-full max-w-7xl min-w-0 flex-col gap-4 px-3 py-4 sm:gap-5 sm:px-6 sm:py-6 lg:px-8">
      <ReceiptHeader
        count={list.data?.data.pagination.total ?? visibleItems.length}
        onUpload={openUpload}
      />

      <ReceiptFilters
        search={search}
        sourceType={sourceType}
        fileType={fileType}
        fromDate={fromDate}
        toDate={toDate}
        deletedOnly={deletedOnly}
        onChange={changeFilter}
        onClear={clearFilters}
      />

      {list.isFetching && !list.isLoading && (
        <UpdatingBanner message="Updating receipts…" />
      )}

      {list.isLoading ? (
        <ReceiptLoadingState />
      ) : list.isError ? (
        <ReceiptErrorState
          message={getErrorMessage(
            list.error,
            "Check your connection and try again.",
          )}
          onRetry={() => void list.refetch()}
        />
      ) : visibleItems.length === 0 ? (
        <ReceiptEmptyState
          deletedOnly={deletedOnly}
          hasFilters={hasFilters}
          onUpload={openUpload}
          onClear={clearFilters}
        />
      ) : (
        <ReceiptList
          receipts={visibleItems}
          restoringId={restore.isPending ? restore.variables : undefined}
          onDetails={openDetails}
          onLink={setLinking}
          onUnlink={setUnlinking}
          onDelete={setDeleting}
          onRestore={restoreReceipt}
        />
      )}

      <ReceiptPagination
        page={page}
        pages={list.data?.data.pagination.pages ?? 0}
        totalItems={list.data?.data.pagination.total}
        onChange={setPage}
      />

      <ReceiptUploadDialog
        open={uploadOpen}
        isUploading={upload.isPending}
        onUpload={submitUpload}
        onClose={closeUpload}
        error={uploadError}
      />

      <ReceiptDetailsDialog
        receipt={details}
        isRestoring={restore.isPending && restore.variables === details?._id}
        onClose={closeDetails}
        onLink={setLinking}
        onUnlink={setUnlinking}
        onDelete={setDeleting}
        onRestore={restoreReceipt}
      />

      <ReceiptLinkDialog
        key={linking?._id ?? "closed"}
        receipt={linking}
        isLinking={link.isPending}
        onLink={(kind, id) => void doLink(kind, id)}
        onClose={() => setLinking(null)}
      />

      <ReceiptUnlinkDialog
        key={unlinking?._id ?? "closed"}
        receipt={unlinking}
        isUnlinking={unlink.isPending}
        onUnlink={(kind, id) => void doUnlink(kind, id)}
        onClose={() => setUnlinking(null)}
      />

      <ReceiptDeleteDialog
        receipt={deleting}
        isDeleting={remove.isPending}
        onConfirm={() => void confirmDelete()}
        onClose={() => setDeleting(null)}
      />
    </MotionPage>
  );
}
