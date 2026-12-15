import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useForm, useWatch } from "react-hook-form";

import { FormField, fieldInputClass } from "@/components/ui/form-controls";
import {
  createMaterialSchema,
  type CreateMaterialFormValues,
} from "@/features/materials/material.schema";
import { MATERIAL_UNIT, type Material } from "@/features/materials/material.types";
import {
  getMaterialCategories,
  getMaterialUnitLabel,
} from "@/features/materials/material.utils";

interface MaterialFormProps {
  material?: Material | null;
  categories?: string[];
  isSubmitting?: boolean;
  onSubmit: (values: CreateMaterialFormValues) => void | Promise<void>;
  onCancel?: () => void;
}

export default function MaterialForm({
  material = null,
  categories = [],
  isSubmitting = false,
  onSubmit,
  onCancel,
}: MaterialFormProps) {
  const isEditMode = Boolean(material);
  const availableCategories = useMemo(
    () => getMaterialCategories(categories),
    [categories],
  );
  const [customCategoryMode, setCustomCategoryMode] = useState(() => {
    if (!material?.category) return false;
    return !availableCategories.some(
      (item) => item.toLowerCase() === material.category.trim().toLowerCase(),
    );
  });
  const materialResetKey = `${material?._id ?? "new"}:${material?.category ?? ""}`;
  const [prevResetKey, setPrevResetKey] = useState(materialResetKey);

  const form = useForm<CreateMaterialFormValues>({
    resolver: zodResolver(createMaterialSchema),
    defaultValues: {
      name: material?.name ?? "",
      category: material?.category ?? "",
      defaultUnit: material?.defaultUnit ?? MATERIAL_UNIT.BAG,
    },
  });

  if (prevResetKey !== materialResetKey) {
    setPrevResetKey(materialResetKey);
    const isInList = material?.category
      ? availableCategories.some(
          (item) => item.toLowerCase() === material.category.trim().toLowerCase(),
        )
      : true;
    setCustomCategoryMode(!isInList);
  }

  useEffect(() => {
    form.reset({
      name: material?.name ?? "",
      category: material?.category ?? "",
      defaultUnit: material?.defaultUnit ?? MATERIAL_UNIT.BAG,
    });
  }, [form, material]);

  const currentCategory = useWatch({ control: form.control, name: "category" });

  return (
    <form
      onSubmit={form.handleSubmit((values) => onSubmit(values))}
      className="space-y-4"
      noValidate
    >
      <FormField
        label="Material name"
        htmlFor="material-name"
        required
        error={form.formState.errors.name?.message}
      >
        <input
          id="material-name"
          type="text"
          autoComplete="off"
          placeholder="e.g. Cement"
          disabled={isSubmitting}
          {...form.register("name")}
          className={fieldInputClass}
        />
      </FormField>

      <FormField
        label="Category"
        htmlFor="material-category"
        required
        error={form.formState.errors.category?.message}
      >
        <div className="space-y-2">
          {!customCategoryMode ? (
            <select
              id="material-category"
              disabled={isSubmitting}
              {...form.register("category")}
              className={fieldInputClass}
            >
              <option value="">Select category</option>
              {availableCategories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          ) : (
            <input
              id="material-category"
              type="text"
              placeholder="Enter custom category"
              disabled={isSubmitting}
              {...form.register("category")}
              className={fieldInputClass}
            />
          )}

          <button
            type="button"
            onClick={() => {
              const next = !customCategoryMode;
              setCustomCategoryMode(next);
              if (!next && currentCategory && !availableCategories.includes(currentCategory)) {
                form.setValue("category", "", { shouldValidate: false });
              }
            }}
            className="text-xs font-medium text-brand hover:underline"
          >
            {customCategoryMode
              ? "Choose from standard categories"
              : "Or enter a custom category"}
          </button>
        </div>
      </FormField>

      <FormField
        label="Default unit"
        htmlFor="material-default-unit"
        required
        error={form.formState.errors.defaultUnit?.message}
      >
        <select
          id="material-default-unit"
          disabled={isSubmitting}
          {...form.register("defaultUnit")}
          className={fieldInputClass}
        >
          {Object.values(MATERIAL_UNIT).map((unit) => (
            <option key={unit} value={unit}>
              {getMaterialUnitLabel(unit)}
            </option>
          ))}
        </select>
      </FormField>

      <div className="flex flex-col-reverse gap-2 border-t border-border pt-4 sm:flex-row sm:justify-end">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            disabled={isSubmitting}
            className="min-h-11 rounded-xl border border-border bg-card px-4 text-sm font-medium text-foreground transition-colors hover:bg-muted disabled:opacity-55"
          >
            Cancel
          </button>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-tertiary disabled:opacity-55"
        >
          {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
          {isSubmitting
            ? "Saving…"
            : isEditMode
              ? "Update material"
              : "Add material"}
        </button>
      </div>
    </form>
  );
}
