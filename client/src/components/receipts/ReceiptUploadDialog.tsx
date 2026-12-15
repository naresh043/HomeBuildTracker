import { useState } from "react";
import { Dialog } from "@/components/ui/dialog";
import ReceiptUploadForm from "./ReceiptUploadForm";
import type { ReceiptUploadValues } from "@/features/receipts/receipt.schema";

export default function ReceiptUploadDialog({
  open,
  isUploading,
  onUpload,
  onClose,
  error,
}: {
  open: boolean;
  isUploading: boolean;
  onUpload: (v: ReceiptUploadValues) => Promise<void>;
  onClose: () => void;
  error: string;
}) {
  const [key, setKey] = useState(0);

  const handleClose = () => {
    if (isUploading) return;
    setKey((k) => k + 1);
    onClose();
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      title="Upload receipt"
      description="Add a supporting document. You can link it to a transaction afterward."
      titleId="receipt-upload-title"
      size="lg"
      preventClose={isUploading}
    >
      {error && (
        <p
          role="alert"
          className="mb-4 rounded-xl border border-destructive/30 bg-destructive-soft p-3 text-sm text-destructive"
        >
          {error}
        </p>
      )}
      <ReceiptUploadForm
        key={key}
        open={open}
        isUploading={isUploading}
        onSubmit={onUpload}
        onCancel={handleClose}
      />
    </Dialog>
  );
}
