import { useEffect } from "react";
import { Loader2 } from "lucide-react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import {
  FormField,
  fieldInputClass,
  fieldTextareaClass,
} from "@/components/ui/form-controls";
import {
  createVendorSchema,
  type CreateVendorFormValues,
} from "@/features/vendors/vendor.schema";
import { VENDOR_TYPE, type Vendor } from "@/features/vendors/vendor.types";
import { getVendorTypeOptions } from "@/features/vendors/vendor.utils";

interface VendorFormProps {
  vendor?: Vendor | null;
  isSubmitting?: boolean;
  onSubmit: (values: CreateVendorFormValues) => void | Promise<void>;
  onCancel: () => void;
}

export default function VendorForm({
  vendor,
  isSubmitting = false,
  onSubmit,
  onCancel,
}: VendorFormProps) {
  const isEditMode = Boolean(vendor);

  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors },
  } = useForm<CreateVendorFormValues>({
    resolver: zodResolver(createVendorSchema),
    defaultValues: {
      name: "",
      type: VENDOR_TYPE.MATERIAL_SUPPLIER,
      phone: "",
      email: "",
      address: "",
      notes: "",
    },
  });

  useEffect(() => {
    if (vendor) {
      reset({
        name: vendor.name,
        type: vendor.type,
        phone: vendor.phone ?? "",
        email: vendor.email ?? "",
        address: vendor.address ?? "",
        notes: vendor.notes ?? "",
      });
      return;
    }

    reset({
      name: "",
      type: VENDOR_TYPE.MATERIAL_SUPPLIER,
      phone: "",
      email: "",
      address: "",
      notes: "",
    });
  }, [vendor, reset]);

  const vendorTypeOptions = getVendorTypeOptions();

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="w-full space-y-4" noValidate>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <FormField
          label="Vendor name"
          htmlFor="vendor-name"
          required
          error={errors.name?.message}
        >
          <input
            id="vendor-name"
            type="text"
            placeholder="Enter vendor name"
            autoComplete="organization"
            disabled={isSubmitting}
            className={fieldInputClass}
            {...register("name")}
          />
        </FormField>

        <FormField
          label="Vendor type"
          htmlFor="vendor-type"
          required
          error={errors.type?.message}
        >
          <Controller
            name="type"
            control={control}
            render={({ field }) => (
              <select
                id="vendor-type"
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
                disabled={isSubmitting}
                className={fieldInputClass}
              >
                {vendorTypeOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            )}
          />
        </FormField>

        <FormField
          label="Phone"
          htmlFor="vendor-phone"
          error={errors.phone?.message}
        >
          <input
            id="vendor-phone"
            type="tel"
            placeholder="Enter phone number"
            autoComplete="tel"
            disabled={isSubmitting}
            className={fieldInputClass}
            {...register("phone")}
          />
        </FormField>

        <FormField
          label="Email"
          htmlFor="vendor-email"
          error={errors.email?.message}
        >
          <input
            id="vendor-email"
            type="email"
            placeholder="vendor@example.com"
            autoComplete="email"
            disabled={isSubmitting}
            className={fieldInputClass}
            {...register("email")}
          />
        </FormField>
      </div>

      <FormField
        label="Address"
        htmlFor="vendor-address"
        error={errors.address?.message}
      >
        <textarea
          id="vendor-address"
          rows={2}
          placeholder="Enter vendor address"
          autoComplete="street-address"
          disabled={isSubmitting}
          className={fieldTextareaClass}
          {...register("address")}
        />
      </FormField>

      <FormField
        label="Notes"
        htmlFor="vendor-notes"
        error={errors.notes?.message}
      >
        <textarea
          id="vendor-notes"
          rows={3}
          placeholder="Add any additional notes"
          disabled={isSubmitting}
          className={fieldTextareaClass}
          {...register("notes")}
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
          disabled={isSubmitting}
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-tertiary disabled:opacity-55"
        >
          {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
          {isSubmitting
            ? isEditMode
              ? "Saving…"
              : "Creating…"
            : isEditMode
              ? "Save changes"
              : "Create vendor"}
        </button>
      </div>
    </form>
  );
}
