import { useEffect } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { LoaderCircle, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DatePicker } from "@/components/ui/date-picker";
import {
  FormField,
  fieldInputClass,
  fieldTextareaClass,
} from "@/components/ui/form-controls";
import type { Material } from "@/features/materials/material.types";
import {
  supplierAgreementFormSchema,
  type SupplierAgreementFormValues,
} from "@/features/supplier-agreements/supplier-agreement.schema";
import {
  SUPPLIER_AGREEMENT_STATUS,
  type SupplierAgreement,
} from "@/features/supplier-agreements/supplier-agreement.types";
import { SUPPLIER_AGREEMENT_STATUS_LABELS } from "@/features/supplier-agreements/supplier-agreement.utils";
import type { Vendor } from "@/features/vendors/vendor.types";

interface Props {
  agreement: SupplierAgreement | null;
  vendors: Vendor[];
  materials: Material[];
  submitting: boolean;
  onSubmit: (values: SupplierAgreementFormValues) => void;
  onCancel: () => void;
}

const defaults: SupplierAgreementFormValues = {
  vendorId: "",
  materialIds: [],
  advanceAmount: 0,
  startDate: "",
  status: "ACTIVE",
  notes: "",
};

export default function SupplierAgreementForm({
  agreement,
  vendors,
  materials,
  submitting,
  onSubmit,
  onCancel,
}: Props) {
  const {
    register,
    handleSubmit,
    reset,
    control,
    setValue,
    formState: { errors },
  } = useForm<SupplierAgreementFormValues>({
    resolver: zodResolver(supplierAgreementFormSchema),
    defaultValues: defaults,
  });

  const selectedIds = useWatch({ control, name: "materialIds" });
  const startDate = useWatch({ control, name: "startDate" });

  useEffect(() => {
    reset(
      agreement
        ? {
            vendorId: agreement.vendorId,
            materialIds: [...agreement.materialIds],
            advanceAmount: agreement.advanceAmount,
            startDate: agreement.startDate.slice(0, 10),
            status: agreement.status,
            notes: agreement.notes ?? "",
          }
        : defaults,
    );
  }, [agreement, reset]);

  const toggleMaterial = (id: string, checked: boolean) => {
    const next = checked
      ? [...new Set([...selectedIds, id])]
      : selectedIds.filter((selectedId) => selectedId !== id);
    setValue("materialIds", next, { shouldDirty: true, shouldValidate: true });
  };

  const removeMaterial = (id: string) =>
    setValue(
      "materialIds",
      selectedIds.filter((selectedId) => selectedId !== id),
      { shouldDirty: true, shouldValidate: true },
    );

  const activeSuppliers = vendors.filter(
    (vendor) =>
      vendor.type === "MATERIAL_SUPPLIER" &&
      vendor.status === "ACTIVE" &&
      !vendor.isDeleted,
  );
  const activeMaterials = materials.filter((material) => !material.isDeleted);
  const selectedMaterials = selectedIds
    .map((id) => materials.find((material) => material._id === id))
    .filter((material): material is Material => Boolean(material));

  return (
    <form className="space-y-5" onSubmit={handleSubmit(onSubmit)} noValidate>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FormField
          label="Supplier"
          htmlFor="agreement-vendor"
          required
          error={errors.vendorId?.message}
        >
          <select
            id="agreement-vendor"
            {...register("vendorId")}
            className={fieldInputClass}
          >
            <option value="">Select active material supplier</option>
            {activeSuppliers.map((vendor) => (
              <option key={vendor._id} value={vendor._id}>
                {vendor.name}
              </option>
            ))}
          </select>
        </FormField>

        <FormField
          label="Advance amount (₹)"
          htmlFor="agreement-advance"
          hint="Enter the advance commitment in rupees."
          error={errors.advanceAmount?.message}
        >
          <input
            id="agreement-advance"
            type="number"
            min="0"
            max="100000000"
            step="0.01"
            inputMode="decimal"
            {...register("advanceAmount")}
            className={fieldInputClass}
          />
        </FormField>

        <FormField
          label="Start date"
          labelId="agreement-start-date-label"
          required
          error={errors.startDate?.message}
        >
          <DatePicker
            value={startDate}
            onChange={(value) =>
              setValue("startDate", value, {
                shouldValidate: true,
                shouldDirty: true,
              })
            }
            ariaLabelledBy="agreement-start-date-label"
          />
        </FormField>

        <FormField
          label="Status"
          htmlFor="agreement-status"
          required
          error={errors.status?.message}
        >
          <select
            id="agreement-status"
            {...register("status")}
            className={fieldInputClass}
          >
            {Object.values(SUPPLIER_AGREEMENT_STATUS).map((status) => (
              <option key={status} value={status}>
                {SUPPLIER_AGREEMENT_STATUS_LABELS[status]}
              </option>
            ))}
          </select>
        </FormField>
      </div>

      <fieldset className="space-y-2.5">
        <legend className="text-xs font-medium text-foreground">
          Covered materials <span className="text-destructive">*</span>
        </legend>
        <div className="max-h-48 overflow-y-auto rounded-xl border border-border bg-muted/20 p-2">
          {activeMaterials.map((material) => (
            <label
              key={material._id}
              className="flex min-h-11 cursor-pointer items-center gap-3 rounded-lg px-2.5 text-sm transition-colors hover:bg-muted/60"
            >
              <input
                type="checkbox"
                checked={selectedIds.includes(material._id)}
                onChange={(event) =>
                  toggleMaterial(material._id, event.target.checked)
                }
                className="h-4 w-4 rounded border-border accent-primary"
              />
              <span className="min-w-0 flex-1 truncate font-medium text-foreground">
                {material.name}
              </span>
              <span className="shrink-0 text-xs text-muted-foreground">
                {material.defaultUnit}
              </span>
            </label>
          ))}
          {activeMaterials.length === 0 && (
            <p className="p-3 text-sm text-muted-foreground">
              No active materials available. Add materials in the Materials catalog first.
            </p>
          )}
        </div>

        <div>
          <p className="text-xs font-medium text-muted-foreground">
            Selected materials ({selectedMaterials.length})
          </p>
          {selectedMaterials.length ? (
            <ul className="mt-2 flex flex-wrap gap-1.5">
              {selectedMaterials.map((material) => (
                <li
                  key={material._id}
                  className="inline-flex max-w-full items-center gap-1 rounded-full border border-brand/30 bg-brand-soft py-1 pl-3 pr-1.5 text-xs font-semibold text-brand"
                >
                  <span className="truncate">{material.name}</span>
                  <button
                    type="button"
                    aria-label={`Remove ${material.name}`}
                    onClick={() => removeMaterial(material._id)}
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full transition-colors hover:bg-brand/15"
                  >
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-1 text-xs text-muted-foreground">
              No materials selected yet.
            </p>
          )}
        </div>
        {errors.materialIds && (
          <p role="alert" className="text-xs text-destructive">
            {errors.materialIds.message}
          </p>
        )}
      </fieldset>

      <FormField
        label="Notes"
        htmlFor="agreement-notes"
        hint="Maximum 2,000 characters."
        error={errors.notes?.message}
      >
        <textarea
          id="agreement-notes"
          rows={3}
          maxLength={2000}
          {...register("notes")}
          className={fieldTextareaClass}
          placeholder="Rate agreements, delivery terms, or billing schedule..."
        />
      </FormField>

      <div className="flex flex-col-reverse gap-2 border-t border-border pt-4 sm:flex-row sm:justify-end">
        <Button
          type="button"
          variant="outline"
          disabled={submitting}
          onClick={onCancel}
        >
          Cancel
        </Button>
        <Button
          type="submit"
          disabled={
            submitting ||
            activeSuppliers.length === 0 ||
            activeMaterials.length === 0
          }
        >
          {submitting && (
            <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />
          )}
          {submitting
            ? "Saving…"
            : agreement
              ? "Save Changes"
              : "Create Agreement"}
        </Button>
      </div>
    </form>
  );
}
