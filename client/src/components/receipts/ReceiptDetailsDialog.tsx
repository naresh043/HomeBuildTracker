import {
  Download,
  ExternalLink,
  FileText,
  Link2,
  Loader2,
  RotateCcw,
  Trash2,
  Unlink,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "sonner";

import { getReceiptPreview } from "@/api/receipts.api";
import { Badge } from "@/components/ui/badge";
import { Dialog } from "@/components/ui/dialog";
import { useIsGuest } from "@/features/auth/useIsGuest";
import type { Receipt } from "@/features/receipts/receipt.types";
import {
  formatReceiptCreatedDate,
  formatReceiptSize,
  RECEIPT_SOURCE_LABELS,
} from "@/features/receipts/receipt.utils";

interface Props {
  receipt: Receipt | null;
  isRestoring?: boolean;
  onClose: () => void;
  onLink?: (receipt: Receipt) => void;
  onUnlink?: (receipt: Receipt) => void;
  onDelete?: (receipt: Receipt) => void;
  onRestore?: (receipt: Receipt) => void;
}

const getLinkedTransactionLabel = (
  type: "payment" | "materialReceipt" | "expense",
) => {
  switch (type) {
    case "payment":
      return "Payment";
    case "materialReceipt":
      return "Material Receipt";
    case "expense":
      return "Expense";
  }
};

const getLinkedTransactionPath = (
  type: "payment" | "materialReceipt" | "expense",
  id: string,
) => {
  const encoded = encodeURIComponent(id);
  switch (type) {
    case "payment":
      return `/payments?open=${encoded}`;
    case "materialReceipt":
      return `/material-receipts?open=${encoded}`;
    case "expense":
      return `/expenses?open=${encoded}`;
  }
};

const deferObjectUrlRevoke = (url: string) => {
  window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
};

const getPdfDownloadName = (originalFileName: string) => {
  const safeName = originalFileName.replace(/[\\/]/g, "_").trim();
  const filename = safeName || "receipt.pdf";
  return /\.pdf$/i.test(filename) ? filename : `${filename}.pdf`;
};

export default function ReceiptDetailsDialog({
  receipt,
  isRestoring = false,
  onClose,
  onLink,
  onUnlink,
  onDelete,
  onRestore,
}: Props) {
  const isGuest = useIsGuest();
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [isPdfLoading, setIsPdfLoading] = useState(false);
  const [isPdfDownloading, setIsPdfDownloading] = useState(false);
  const [pdfError, setPdfError] = useState<string | null>(null);
  const [isMobileLayout, setIsMobileLayout] = useState(
    () => window.matchMedia("(max-width: 639px)").matches,
  );
  const openedPdfUrlRef = useRef<string | null>(null);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(max-width: 639px)");
    const updateMobileLayout = () => setIsMobileLayout(mediaQuery.matches);
    updateMobileLayout();
    mediaQuery.addEventListener("change", updateMobileLayout);
    return () => mediaQuery.removeEventListener("change", updateMobileLayout);
  }, []);

  useEffect(() => {
    let objectUrl: string | null = null;
    const controller = new AbortController();

    const loadPdf = async () => {
      if (!receipt || receipt.fileType !== "PDF" || isMobileLayout) {
        setPdfUrl(null);
        setIsPdfLoading(false);
        setPdfError(null);
        return;
      }

      setIsPdfLoading(true);
      setPdfError(null);
      setPdfUrl(null);

      try {
        const blob = await getReceiptPreview(receipt._id, controller.signal);
        if (blob.size === 0) throw new Error("The PDF file is empty.");
        const pdfBlob =
          blob.type === "application/pdf"
            ? blob
            : new Blob([blob], { type: "application/pdf" });
        objectUrl = URL.createObjectURL(pdfBlob);
        openedPdfUrlRef.current = objectUrl;
        setPdfUrl(objectUrl);
      } catch {
        if (controller.signal.aborted) return;
        setPdfError("The PDF preview could not be loaded. Please try again.");
      } finally {
        if (!controller.signal.aborted) setIsPdfLoading(false);
      }
    };

    void loadPdf();

    return () => {
      controller.abort();
      const urlToCleanup = objectUrl ?? openedPdfUrlRef.current;
      if (urlToCleanup) {
        if (openedPdfUrlRef.current === urlToCleanup) {
          deferObjectUrlRevoke(urlToCleanup);
        } else {
          URL.revokeObjectURL(urlToCleanup);
        }
        openedPdfUrlRef.current = null;
      }
    };
  }, [receipt, isMobileLayout]);

  const isImage = receipt?.fileType === "IMAGE";
  const isPdf = receipt?.fileType === "PDF";
  const linkedTransaction = receipt?.linkedTransaction;

  const handleDownloadPdf = async () => {
    if (!receipt || !isPdf || isPdfDownloading) return;
    setIsPdfDownloading(true);
    try {
      const blob = await getReceiptPreview(receipt._id);
      if (blob.size === 0) throw new Error("Empty PDF response");
      const pdfBlob =
        blob.type === "application/pdf"
          ? blob
          : new Blob([blob], { type: "application/pdf" });
      const downloadUrl = URL.createObjectURL(pdfBlob);
      const anchor = document.createElement("a");
      anchor.href = downloadUrl;
      anchor.download = getPdfDownloadName(receipt.originalFileName);
      anchor.style.display = "none";
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      deferObjectUrlRevoke(downloadUrl);
      toast.success("PDF downloaded successfully. Open it from your Downloads.");
    } catch {
      toast.error("Unable to download the PDF. Please try again.");
    } finally {
      setIsPdfDownloading(false);
    }
  };

  const handleOpenFile = () => {
    if (!receipt) return;
    if (isImage) {
      window.open(receipt.fileUrl, "_blank", "noopener,noreferrer");
      return;
    }
    if (isPdf && pdfUrl) {
      const newWindow = window.open(pdfUrl, "_blank", "noopener,noreferrer");
      if (newWindow) openedPdfUrlRef.current = pdfUrl;
    }
  };

  return (
    <Dialog
      open={Boolean(receipt)}
      onClose={onClose}
      title="Receipt details"
      description={receipt?.originalFileName}
      titleId="receipt-details-title"
      size="2xl"
      footer={
        receipt ? (
          <>
            <button
              type="button"
              onClick={onClose}
              className="min-h-10 rounded-xl border border-border bg-card px-4 text-sm font-medium hover:bg-muted"
            >
              Close
            </button>
            {isGuest ? null : receipt.isDeleted ? (
              onRestore && (
                <button
                  type="button"
                  disabled={isRestoring}
                  onClick={() => onRestore(receipt)}
                  className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-medium text-primary-foreground disabled:opacity-50"
                >
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                  {isRestoring ? "Restoring…" : "Restore"}
                </button>
              )
            ) : (
              <>
                {!linkedTransaction && onLink && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onLink(receipt);
                    }}
                    className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-brand/30 bg-brand-soft px-4 text-sm font-medium text-brand hover:opacity-85"
                  >
                    <Link2 className="h-4 w-4" aria-hidden="true" />
                    Link transaction
                  </button>
                )}
                {linkedTransaction && onUnlink && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onUnlink(receipt);
                    }}
                    className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-border bg-card px-4 text-sm font-medium hover:bg-muted"
                  >
                    <Unlink className="h-4 w-4" aria-hidden="true" />
                    Unlink
                  </button>
                )}
                {onDelete && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onDelete(receipt);
                    }}
                    className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-destructive/25 bg-destructive-soft px-4 text-sm font-medium text-destructive hover:bg-destructive/15"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                    Delete
                  </button>
                )}
              </>
            )}
          </>
        ) : undefined
      }
    >
      {receipt && (
        <div className="space-y-4">
          <div className="overflow-hidden rounded-xl border border-border bg-muted/20">
            {isImage && (
              <div className="flex min-h-[200px] items-center justify-center p-2.5 sm:min-h-[45vh] sm:p-3">
                <button
                  type="button"
                  onClick={handleOpenFile}
                  title="Open full-size image in a new tab"
                  className="flex w-full cursor-zoom-in items-center justify-center rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <img
                    src={receipt.fileUrl}
                    alt={receipt.originalFileName}
                    className="max-h-[48vh] w-full object-contain sm:max-h-[55vh]"
                  />
                </button>
              </div>
            )}

            {isPdf && !isMobileLayout && isPdfLoading && (
              <div
                className="flex h-[52vh] flex-col items-center justify-center gap-3"
                role="status"
                aria-live="polite"
              >
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" aria-hidden="true" />
                <p className="text-sm text-muted-foreground">Loading PDF preview…</p>
              </div>
            )}

            {isPdf && !isMobileLayout && !isPdfLoading && pdfUrl && (
              <iframe
                title={`Preview of ${receipt.originalFileName}`}
                src={pdfUrl}
                className="h-[52vh] w-full border-0"
              />
            )}

            {isPdf && isMobileLayout && (
              <div className="flex min-h-[220px] flex-col items-center justify-center px-6 text-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-muted">
                  <FileText className="h-7 w-7 text-muted-foreground" aria-hidden="true" />
                </div>
                <h3 className="mt-4 font-semibold">
                  PDF preview isn&apos;t available inside the app on mobile.
                </h3>
                <p className="mt-1 max-w-sm text-sm text-muted-foreground">
                  Download the file and open it from your Downloads.
                </p>
              </div>
            )}

            {isPdf && !isMobileLayout && !isPdfLoading && pdfError && (
              <div className="flex h-[52vh] flex-col items-center justify-center px-6 text-center" role="alert">
                <FileText className="h-8 w-8 text-muted-foreground" aria-hidden="true" />
                <p className="mt-3 text-sm text-muted-foreground">Unable to preview this PDF.</p>
              </div>
            )}
          </div>

          <dl className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
            <div className="rounded-xl bg-muted/40 p-3">
              <dt className="text-xs text-muted-foreground">Source</dt>
              <dd className="mt-1 font-medium">{RECEIPT_SOURCE_LABELS[receipt.sourceType]}</dd>
            </div>
            <div className="rounded-xl bg-muted/40 p-3">
              <dt className="text-xs text-muted-foreground">File type</dt>
              <dd className="mt-1 break-all font-medium">
                {receipt.fileType} · {receipt.mimeType}
              </dd>
            </div>
            <div className="rounded-xl bg-muted/40 p-3">
              <dt className="text-xs text-muted-foreground">Size</dt>
              <dd className="mt-1 font-medium">{formatReceiptSize(receipt.sizeBytes)}</dd>
            </div>
            <div className="rounded-xl bg-muted/40 p-3">
              <dt className="text-xs text-muted-foreground">Uploaded</dt>
              <dd className="mt-1 font-medium">
                {formatReceiptCreatedDate(receipt.createdAt)}
              </dd>
            </div>
            <div className="rounded-xl bg-muted/40 p-3">
              <dt className="text-xs text-muted-foreground">Status</dt>
              <dd className="mt-1">
                <Badge variant={receipt.isDeleted ? "danger" : "success"}>
                  {receipt.isDeleted ? "Deleted" : "Active"}
                </Badge>
              </dd>
            </div>
            <div className="rounded-xl bg-muted/40 p-3">
              <dt className="text-xs text-muted-foreground">Linked transaction</dt>
              <dd className="mt-1">
                {linkedTransaction ? (
                  <Link
                    to={getLinkedTransactionPath(
                      linkedTransaction.type,
                      linkedTransaction.id,
                    )}
                    onClick={onClose}
                    className="inline-flex max-w-full transition-opacity hover:opacity-80"
                  >
                    <Badge
                      variant="success"
                      className="max-w-full break-words"
                      icon={<Link2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
                    >
                      <span className="min-w-0 break-words">
                        {getLinkedTransactionLabel(linkedTransaction.type)}:{" "}
                        {linkedTransaction.label}
                      </span>
                    </Badge>
                  </Link>
                ) : (
                  <span className="inline-flex items-center gap-1.5 text-sm text-muted-foreground">
                    <Unlink className="h-4 w-4" aria-hidden="true" />
                    Not linked
                  </span>
                )}
              </dd>
            </div>
          </dl>

          {isPdf && isMobileLayout ? (
            <button
              type="button"
              disabled={isPdfDownloading}
              onClick={() => void handleDownloadPdf()}
              aria-label={isPdfDownloading ? "Downloading PDF" : "Download PDF"}
              className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-border bg-card px-4 text-sm font-medium hover:bg-muted disabled:opacity-50"
            >
              {isPdfDownloading ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <Download className="h-4 w-4" aria-hidden="true" />
              )}
              {isPdfDownloading ? "Downloading…" : "Download PDF"}
            </button>
          ) : (
            <button
              type="button"
              onClick={handleOpenFile}
              className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-border bg-card px-4 text-sm font-medium hover:bg-muted"
            >
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
              {isPdf ? "Open PDF in new tab" : "Open receipt file"}
            </button>
          )}
        </div>
      )}
    </Dialog>
  );
}
