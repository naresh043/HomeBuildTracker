import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, UploadCloud } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useForm, useWatch } from "react-hook-form";

import { FormField, fieldInputClass } from "@/components/ui/form-controls";
import { RECEIPT_SOURCE_TYPES } from "@/features/receipts/receipt.types";
import {
  formatReceiptSize,
  RECEIPT_SOURCE_LABELS,
} from "@/features/receipts/receipt.utils";
import {
  receiptUploadSchema,
  type ReceiptUploadValues,
} from "@/features/receipts/receipt.schema";
import { cn } from "@/lib/utils";

interface Props {
  open: boolean;
  isUploading: boolean;
  onSubmit: (values: ReceiptUploadValues) => Promise<void>;
  onCancel: () => void;
}

export default function ReceiptUploadForm({
  open,
  isUploading,
  onSubmit,
  onCancel,
}: Props) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    control,
    formState: { errors },
  } = useForm<ReceiptUploadValues>({
    resolver: zodResolver(receiptUploadSchema),
    defaultValues: {
      sourceType: undefined,
    },
  });

  const selectedFile = useWatch({ control, name: "file" });

  const previewUrl = useMemo(() => {
    if (!selectedFile || !selectedFile.type.startsWith("image/")) return null;
    return URL.createObjectURL(selectedFile);
  }, [selectedFile]);

  useEffect(() => {
    if (!previewUrl) return;
    return () => {
      URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  useEffect(() => {
    if (!open) return;
    reset({ sourceType: undefined });
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }, [open, reset]);

  const dragging = open && isDragging;

  const applyFile = (file: File | undefined) => {
    if (!file) return;
    setValue("file", file, {
      shouldDirty: true,
      shouldTouch: true,
      shouldValidate: true,
    });
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    applyFile(event.target.files?.[0]);
  };

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    setIsDragging(false);
    if (isUploading) return;
    applyFile(event.dataTransfer.files?.[0]);
  };

  const handleCancel = () => {
    setIsDragging(false);
    reset({ sourceType: undefined });
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
    onCancel();
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      <FormField
        label="Receipt file"
        htmlFor="receipt-file"
        required
        hint="Drag & drop or browse · JPG, PNG, WebP, PDF · Maximum 10 MB"
        error={errors.file?.message}
      >
        <div
          onDragOver={(event) => {
            event.preventDefault();
            if (!isUploading) setIsDragging(true);
          }}
          onDragLeave={(event) => {
            event.preventDefault();
            setIsDragging(false);
          }}
          onDrop={handleDrop}
          className={cn(
            "rounded-2xl border border-dashed p-4 text-center transition-colors",
            dragging
              ? "border-brand bg-brand-soft/60"
              : "border-input bg-muted/20",
          )}
        >
          {previewUrl ? (
            <img
              src={previewUrl}
              alt="Selected receipt preview"
              className="mx-auto max-h-40 rounded-xl border border-border object-contain"
            />
          ) : (
            <UploadCloud className="mx-auto h-7 w-7 text-muted-foreground" aria-hidden="true" />
          )}
          <input
            id="receipt-file"
            name="file"
            type="file"
            ref={fileInputRef}
            disabled={isUploading}
            accept="image/jpeg,image/png,image/webp,application/pdf"
            aria-describedby="receipt-file-help receipt-file-error"
            aria-invalid={Boolean(errors.file)}
            onChange={handleFileChange}
            className="mt-3 block w-full min-w-0 text-sm text-muted-foreground file:mr-3 file:min-h-10 file:cursor-pointer file:rounded-xl file:border file:border-border file:bg-card file:px-3.5 file:text-xs file:font-medium file:text-foreground hover:file:bg-muted sm:file:min-h-9"
          />
          {selectedFile && (
            <p className="mt-2 break-all text-xs font-medium text-foreground">
              Selected: {selectedFile.name} ({formatReceiptSize(selectedFile.size)})
            </p>
          )}
        </div>
      </FormField>

      <FormField
        label="Source type"
        htmlFor="receipt-source"
        required
        error={errors.sourceType?.message}
      >
        <select
          id="receipt-source"
          disabled={isUploading}
          aria-invalid={Boolean(errors.sourceType)}
          {...register("sourceType")}
          className={fieldInputClass}
        >
          <option value="">Select a source</option>
          {RECEIPT_SOURCE_TYPES.map((sourceType) => (
            <option value={sourceType} key={sourceType}>
              {RECEIPT_SOURCE_LABELS[sourceType]}
            </option>
          ))}
        </select>
      </FormField>

      {isUploading && (
        <div className="space-y-1.5 rounded-xl border border-primary/25 bg-brand-soft/60 p-3" role="status">
          <div className="flex items-center gap-2 text-xs font-medium text-brand">
            <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
            Uploading receipt to secure storage…
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-primary/15">
            <div className="h-full w-2/3 animate-pulse rounded-full bg-brand" />
          </div>
        </div>
      )}

      <div className="flex flex-col-reverse gap-2 border-t border-border pt-4 sm:flex-row sm:justify-end">
        <button
          type="button"
          disabled={isUploading}
          onClick={handleCancel}
          className="min-h-11 rounded-xl border border-border bg-card px-4 text-sm font-medium text-foreground transition-colors hover:bg-muted disabled:opacity-55"
        >
          Cancel
        </button>

        <button
          type="submit"
          disabled={isUploading}
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-tertiary disabled:opacity-55"
        >
          {isUploading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
          {isUploading ? "Uploading…" : "Upload receipt"}
        </button>
      </div>
    </form>
  );
}
