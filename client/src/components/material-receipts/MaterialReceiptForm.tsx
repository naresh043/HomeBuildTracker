import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { useEffect, useMemo } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";

import { DatePicker } from "@/components/ui/date-picker";
import {
  FormField,
  fieldInputClass,
  fieldTextareaClass,
} from "@/components/ui/form-controls";
import type { Material } from "@/features/materials/material.types";
import { MATERIAL_UNIT } from "@/features/materials/material.types";
import type { MaterialReceipt } from "@/features/material-receipts/material-receipt.types";
import {
  MATERIAL_RECEIPT_UNIT_LABELS,
  formatReceiptCurrency,
  formatReceiptDate,
} from "@/features/material-receipts/material-receipt.utils";
import {
  materialReceiptFormSchema,
  type MaterialReceiptFormValues,
} from "@/features/material-receipts/material-receipt.schema";
import type { ConstructionStage } from "@/features/stages/stage.types";
import type { SupplierAgreement } from "@/features/supplier-agreements/supplier-agreement.types";
import { getLocalDateIso } from "@/lib/date";
import type { Vendor } from "@/features/vendors/vendor.types";

interface Props {
  receipt?: MaterialReceipt | null;
  prefill?: Partial<MaterialReceiptFormValues>;
  vendors: Vendor[];
  materials: Material[];
  stages: ConstructionStage[];
  agreements?: SupplierAgreement[];
  optionsLoading: boolean;
  isSubmitting: boolean;
  optionsError?: string;
  onSubmit: (values: MaterialReceiptFormValues) => void | Promise<void>;
  onCancel: () => void;
}

export default function MaterialReceiptForm({
  receipt = null,
  prefill,
  vendors,
  materials,
  stages,
  agreements = [],
  optionsLoading,
  isSubmitting,
  optionsError,
  onSubmit,
  onCancel,
}: Props) {
  const form = useForm<MaterialReceiptFormValues>({
    resolver: zodResolver(materialReceiptFormSchema),
    defaultValues: {
      vendorId: receipt?.vendorId ?? prefill?.vendorId ?? "",
      materialId: receipt?.materialId ?? prefill?.materialId ?? "",
      stageId: receipt?.stageId ?? prefill?.stageId ?? "",
      agreementId: receipt?.agreementId ?? prefill?.agreementId ?? "",
      date: receipt?.date.slice(0, 10) ?? prefill?.date ?? getLocalDateIso(),
      quantity: receipt?.quantity ?? prefill?.quantity ?? 1,
      unit: receipt?.unit ?? prefill?.unit ?? MATERIAL_UNIT.BAG,
      unitPrice: receipt?.unitPrice ?? prefill?.unitPrice ?? 0,
      notes: receipt?.notes ?? prefill?.notes ?? "",
    },
  });

  useEffect(() => {
    const prefilledMaterial = prefill?.materialId
      ? materials.find((item) => item._id === prefill.materialId)
      : undefined;
    form.reset({
      vendorId: receipt?.vendorId ?? prefill?.vendorId ?? "",
      materialId: receipt?.materialId ?? prefill?.materialId ?? "",
      stageId: receipt?.stageId ?? prefill?.stageId ?? "",
      agreementId: receipt?.agreementId ?? prefill?.agreementId ?? "",
      date: receipt?.date.slice(0, 10) ?? prefill?.date ?? getLocalDateIso(),
      quantity: receipt?.quantity ?? prefill?.quantity ?? 1,
      unit:
        receipt?.unit ??
        prefill?.unit ??
        prefilledMaterial?.defaultUnit ??
        MATERIAL_UNIT.BAG,
      unitPrice: receipt?.unitPrice ?? prefill?.unitPrice ?? 0,
      notes: receipt?.notes ?? prefill?.notes ?? "",
    });
  }, [form, receipt, prefill, materials]);

  const selectedVendorId = useWatch({ control: form.control, name: "vendorId" });
  const selectedMaterialId = useWatch({ control: form.control, name: "materialId" });
  const quantity = Number(useWatch({ control: form.control, name: "quantity" })) || 0;
  const unitPrice = Number(useWatch({ control: form.control, name: "unitPrice" })) || 0;
  const selectedMaterial = materials.find((m) => m._id === selectedMaterialId);
  const errors = form.formState.errors;

  const matchingAgreements = useMemo(() => {
    const active = agreements.filter((a) => !a.isDeleted || a.id === receipt?.agreementId);
    if (!selectedVendorId) return active;
    return active.filter((a) => a.vendorId === selectedVendorId || a.id === receipt?.agreementId);
  }, [agreements, receipt?.agreementId, selectedVendorId]);

  const vendorNameById = useMemo(
    () => new Map(vendors.map((v) => [v._id, v.name])),
    [vendors],
  );

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4" noValidate>
      {optionsError && (
        <p
          role="alert"
          className="rounded-xl border border-destructive/30 bg-destructive-soft p-3 text-sm text-destructive"
        >
          {optionsError}
        </p>
      )}

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <FormField label="Vendor" htmlFor="receipt-vendorId" required error={errors.vendorId?.message}>
          <select
            id="receipt-vendorId"
            disabled={isSubmitting || optionsLoading}
            className={fieldInputClass}
            {...form.register("vendorId", {
              onChange: (event) => {
                const nextVendorId = event.target.value;
                const currentAgreementId = form.getValues("agreementId");
                if (currentAgreementId) {
                  const currentAgreement = agreements.find((a) => a.id === currentAgreementId);
                  if (currentAgreement && currentAgreement.vendorId !== nextVendorId) {
                    form.setValue("agreementId", "", { shouldDirty: true, shouldValidate: true });
                  }
                }
              },
            })}
          >
            <option value="">
              {optionsLoading ? "Loading…" : vendors.length ? "Select a vendor" : "No vendor available"}
            </option>
            {vendors.map((item) => (
              <option key={item._id} value={item._id}>
                {item.name}
                {item.isDeleted ? " (deleted)" : item.status === "INACTIVE" ? " (inactive)" : ""}
              </option>
            ))}
          </select>
        </FormField>

        <FormField label="Material" htmlFor="receipt-materialId" required error={errors.materialId?.message}>
          <select
            id="receipt-materialId"
            disabled={isSubmitting || optionsLoading}
            className={fieldInputClass}
            {...form.register("materialId", {
              onChange: (event) => {
                const mat = materials.find((item) => item._id === event.target.value);
                if (mat) {
                  form.setValue("unit", mat.defaultUnit, {
                    shouldDirty: true,
                    shouldValidate: true,
                  });
                }
              },
            })}
          >
            <option value="">
              {optionsLoading ? "Loading…" : materials.length ? "Select a material" : "No material available"}
            </option>
            {materials.map((item) => (
              <option key={item._id} value={item._id}>
                {item.name} · {item.category}
              </option>
            ))}
          </select>
        </FormField>

        <FormField label="Construction stage" htmlFor="receipt-stageId" required error={errors.stageId?.message}>
          <select
            id="receipt-stageId"
            disabled={isSubmitting || optionsLoading}
            className={fieldInputClass}
            {...form.register("stageId")}
          >
            <option value="">
              {optionsLoading ? "Loading…" : stages.length ? "Select a stage" : "No stage available"}
            </option>
            {stages.map((item) => (
              <option key={item._id} value={item._id}>
                {item.name}
              </option>
            ))}
          </select>
        </FormField>

        <FormField
          label="Supplier agreement (optional)"
          htmlFor="receipt-agreementId"
          hint={
            selectedVendorId && matchingAgreements.length === 0
              ? "No supplier agreements found for this vendor."
              : undefined
          }
          error={errors.agreementId?.message}
        >
          <select
            id="receipt-agreementId"
            disabled={isSubmitting || optionsLoading}
            className={fieldInputClass}
            {...form.register("agreementId")}
          >
            <option value="">Not linked to an agreement</option>
            {matchingAgreements.map((agreement) => (
              <option key={agreement.id} value={agreement.id}>
                {vendorNameById.get(agreement.vendorId) ?? "Supplier"} ·{" "}
                {formatReceiptDate(agreement.startDate)} · {agreement.status}
              </option>
            ))}
          </select>
        </FormField>
      </div>

      <FormField label="Delivery date" labelId="receipt-date-label" required error={errors.date?.message}>
        <Controller
          name="date"
          control={form.control}
          render={({ field }) => (
            <DatePicker
              value={field.value}
              onChange={field.onChange}
              disabled={isSubmitting}
              placeholder="Choose receipt date"
              ariaLabelledBy="receipt-date-label"
            />
          )}
        />
      </FormField>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <FormField label="Quantity" htmlFor="receipt-quantity" required error={errors.quantity?.message}>
          <input
            id="receipt-quantity"
            type="number"
            min="0.001"
            max="1000000000"
            step="any"
            inputMode="decimal"
            disabled={isSubmitting}
            className={fieldInputClass}
            {...form.register("quantity", { valueAsNumber: true })}
          />
        </FormField>

        <FormField
          label="Unit"
          htmlFor="receipt-unit"
          required
          hint={
            selectedMaterial
              ? `Default: ${MATERIAL_RECEIPT_UNIT_LABELS[selectedMaterial.defaultUnit]}`
              : undefined
          }
          error={errors.unit?.message}
        >
          <select
            id="receipt-unit"
            disabled={isSubmitting}
            className={fieldInputClass}
            {...form.register("unit")}
          >
            {Object.values(MATERIAL_UNIT).map((unit) => (
              <option key={unit} value={unit}>
                {MATERIAL_RECEIPT_UNIT_LABELS[unit]}
              </option>
            ))}
          </select>
        </FormField>

        <FormField label="Unit price (₹)" htmlFor="receipt-unit-price" required error={errors.unitPrice?.message}>
          <input
            id="receipt-unit-price"
            type="number"
            min="0"
            max="100000000"
            step="any"
            inputMode="decimal"
            disabled={isSubmitting}
            className={fieldInputClass}
            {...form.register("unitPrice", { valueAsNumber: true })}
          />
        </FormField>
      </div>

      <div className="flex items-center justify-between gap-3 rounded-xl border border-primary/25 bg-brand-soft/60 px-4 py-3">
        <div>
          <p className="text-xs font-semibold text-brand">Estimated total</p>
          <p className="text-xs text-muted-foreground">
            Final total is calculated by the server
          </p>
        </div>
        <p className="tabular-nums text-lg font-bold text-foreground">
          {formatReceiptCurrency(quantity * unitPrice)}
        </p>
      </div>

      <FormField label="Notes (optional)" htmlFor="receipt-notes" error={errors.notes?.message}>
        <textarea
          id="receipt-notes"
          rows={3}
          maxLength={1000}
          placeholder="Delivery notes, grade, or vehicle details"
          disabled={isSubmitting}
          className={fieldTextareaClass}
          {...form.register("notes")}
        />
      </FormField>

      <div className="flex flex-col-reverse gap-2 border-t border-border pt-4 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={onCancel}
          disabled={isSubmitting}
          className="min-h-11 rounded-xl border border-border bg-card px-4 text-sm font-medium text-foreground transition-colors hover:bg-muted disabled:opacity-55"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={
            isSubmitting ||
            optionsLoading ||
            !vendors.length ||
            !materials.length ||
            !stages.length
          }
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-tertiary disabled:opacity-55"
        >
          {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
          {isSubmitting ? "Saving…" : receipt ? "Save changes" : "Add receipt"}
        </button>
      </div>
    </form>
  );
}
