import { useEffect, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { LoaderCircle, Plus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DatePicker } from "@/components/ui/date-picker";
import {
  FormField,
  fieldInputClass,
  fieldTextareaClass,
} from "@/components/ui/form-controls";
import {
  contractFormSchema,
  type ContractFormValues,
} from "@/features/contracts/contract.schema";
import {
  CONTRACT_RATE_UNIT,
  CONTRACT_STATUS,
  CONTRACT_TYPE,
  type Contract,
} from "@/features/contracts/contract.types";
import {
  CONTRACT_RATE_UNIT_LABELS,
  CONTRACT_STATUS_LABELS,
  CONTRACT_TYPE_LABELS,
  formatContractCurrency,
} from "@/features/contracts/contract.utils";
import type { Vendor } from "@/features/vendors/vendor.types";

interface Props {
  contract: Contract | null;
  vendors: Vendor[];
  submitting: boolean;
  onSubmit: (values: ContractFormValues) => void;
  onCancel: () => void;
}

export default function ContractForm({
  contract,
  vendors,
  submitting,
  onSubmit,
  onCancel,
}: Props) {
  const [included, setIncluded] = useState("");
  const [excluded, setExcluded] = useState("");
  const {
    register,
    handleSubmit,
    reset,
    control,
    setValue,
    formState: { errors },
  } = useForm<ContractFormValues>({
    resolver: zodResolver(contractFormSchema),
    defaultValues: {
      vendorId: "",
      contractType: "CONSTRUCTION",
      rate: 0,
      rateUnit: "SQUARE",
      measurement: "",
      advanceAmount: 0,
      scopeIncluded: [],
      scopeExcluded: [],
      startDate: "",
      status: "ACTIVE",
      notes: "",
    },
  });

  const rate = Number(useWatch({ control, name: "rate" })) || 0;
  const measurementValue = useWatch({ control, name: "measurement" });
  const measurement = Number(measurementValue) || 0;
  const rateUnit = useWatch({ control, name: "rateUnit" });
  const scopesIncluded = useWatch({ control, name: "scopeIncluded" });
  const scopesExcluded = useWatch({ control, name: "scopeExcluded" });
  const startDate = useWatch({ control, name: "startDate" });

  useEffect(() => {
    reset(
      contract
        ? {
            vendorId: contract.vendorId,
            contractType: contract.contractType,
            rate: contract.rate,
            rateUnit: contract.rateUnit,
            measurement: contract.measurement ?? "",
            advanceAmount: contract.advanceAmount,
            scopeIncluded: contract.scopeIncluded,
            scopeExcluded: contract.scopeExcluded,
            startDate: contract.startDate.slice(0, 10),
            status: contract.status,
            notes: contract.notes ?? "",
          }
        : {
            vendorId: "",
            contractType: "CONSTRUCTION",
            rate: 0,
            rateUnit: "SQUARE",
            measurement: "",
            advanceAmount: 0,
            scopeIncluded: [],
            scopeExcluded: [],
            startDate: "",
            status: "ACTIVE",
            notes: "",
          },
    );
  }, [contract, reset]);

  const addScope = (
    kind: "scopeIncluded" | "scopeExcluded",
    value: string,
    current: string[],
    clear: () => void,
  ) => {
    const item = value.trim();
    if (item && !current.includes(item) && current.length < 100) {
      setValue(kind, [...current, item], { shouldDirty: true });
      clear();
    }
  };

  const activeVendors = vendors.filter((v) => v.status === "ACTIVE" && !v.isDeleted);
  const estimatedTotal = rateUnit === "LUMP_SUM" ? rate : rate * measurement;

  return (
    <form className="space-y-5" onSubmit={handleSubmit(onSubmit)} noValidate>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FormField
          label="Vendor"
          htmlFor="contract-vendor"
          required
          error={errors.vendorId?.message}
        >
          <select
            id="contract-vendor"
            {...register("vendorId")}
            className={fieldInputClass}
          >
            <option value="">Select active vendor</option>
            {vendors
              .filter((v) => v.status === "ACTIVE" && !v.isDeleted)
              .map((v) => (
                <option key={v._id} value={v._id}>
                  {v.name}
                </option>
              ))}
          </select>
        </FormField>

        <FormField label="Contract type" htmlFor="contract-type" required>
          <select
            id="contract-type"
            {...register("contractType")}
            className={fieldInputClass}
          >
            {Object.values(CONTRACT_TYPE).map((value) => (
              <option key={value} value={value}>
                {CONTRACT_TYPE_LABELS[value]}
              </option>
            ))}
          </select>
        </FormField>

        <FormField
          label="Rate (₹)"
          htmlFor="contract-rate"
          required
          error={errors.rate?.message}
        >
          <input
            id="contract-rate"
            type="number"
            min="0.01"
            step="0.01"
            {...register("rate")}
            className={fieldInputClass}
          />
        </FormField>

        <FormField label="Rate unit" htmlFor="contract-rate-unit" required>
          <select
            id="contract-rate-unit"
            {...register("rateUnit", {
              onChange: (event) => {
                if (event.target.value === "LUMP_SUM") {
                  setValue("measurement", "", { shouldValidate: true, shouldDirty: true });
                }
              },
            })}
            className={fieldInputClass}
          >
            {Object.values(CONTRACT_RATE_UNIT).map((value) => (
              <option key={value} value={value}>
                {CONTRACT_RATE_UNIT_LABELS[value]}
              </option>
            ))}
          </select>
        </FormField>

        {rateUnit !== "LUMP_SUM" && (
          <FormField
            label="Measurement"
            htmlFor="contract-measurement"
            required
            error={errors.measurement?.message}
          >
            <input
              id="contract-measurement"
              type="number"
              min="0.01"
              step="any"
              {...register("measurement")}
              className={fieldInputClass}
            />
          </FormField>
        )}

        <FormField
          label="Advance (₹)"
          htmlFor="contract-advance"
          error={errors.advanceAmount?.message}
        >
          <input
            id="contract-advance"
            type="number"
            min="0"
            step="0.01"
            {...register("advanceAmount")}
            className={fieldInputClass}
          />
        </FormField>

        <FormField
          label="Start date"
          labelId="contract-start-date-label"
          required
          error={errors.startDate?.message}
        >
          <DatePicker
            value={startDate}
            onChange={(value) =>
              setValue("startDate", value, { shouldValidate: true })
            }
            ariaLabelledBy="contract-start-date-label"
          />
        </FormField>

        <FormField label="Status" htmlFor="contract-status" required>
          <select
            id="contract-status"
            {...register("status")}
            className={fieldInputClass}
          >
            {Object.values(CONTRACT_STATUS).map((value) => (
              <option key={value} value={value}>
                {CONTRACT_STATUS_LABELS[value]}
              </option>
            ))}
          </select>
        </FormField>
      </div>

      <div className="rounded-xl border border-border/70 bg-muted/40 p-4">
        <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
          Estimated contract value preview
        </p>
        <p className="mt-1 text-lg font-bold tracking-tight text-foreground tabular-nums">
          {formatContractCurrency(estimatedTotal)}
        </p>
        <p className="mt-0.5 text-xs text-muted-foreground">
          The authoritative contract value is calculated and returned by the server.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {(
          [
            [
              "scopeIncluded",
              "Included scope",
              included,
              setIncluded,
              scopesIncluded,
            ],
            [
              "scopeExcluded",
              "Excluded scope",
              excluded,
              setExcluded,
              scopesExcluded,
            ],
          ] as const
        ).map(([field, title, text, setText, values]) => (
          <fieldset
            key={field}
            className="min-w-0 space-y-2 rounded-xl border border-border/70 bg-muted/20 p-3"
          >
            <legend className="px-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              {title} ({values.length})
            </legend>
            <div className="flex gap-2">
              <input
                value={text}
                aria-label={`${title} item`}
                onChange={(e) => setText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addScope(field, text, values, () => setText(""));
                  }
                }}
                className="h-9 min-w-0 flex-1 rounded-lg border border-border bg-background px-3 text-sm"
                placeholder="Add scope item"
              />
              <Button
                type="button"
                variant="outline"
                size="icon-sm"
                aria-label={`Add ${title.toLowerCase()}`}
                onClick={() =>
                  addScope(field, text, values, () => setText(""))
                }
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
            {values.length > 0 && (
              <ul className="max-h-40 space-y-1.5 overflow-y-auto pr-0.5">
                {values.map((value, index) => (
                  <li
                    key={`${value}-${index}`}
                    className="flex items-center justify-between gap-2 rounded-lg border border-border/60 bg-card px-2.5 py-1.5 text-xs sm:text-sm"
                  >
                    <span className="break-words">{value}</span>
                    <button
                      type="button"
                      aria-label={`Remove ${value}`}
                      onClick={() =>
                        setValue(
                          field,
                          values.filter((_, i) => i !== index),
                          { shouldDirty: true },
                        )
                      }
                      className="shrink-0 rounded p-1 text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
                    >
                      <X className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </fieldset>
        ))}
      </div>

      <FormField
        label="Notes"
        htmlFor="contract-notes"
        error={errors.notes?.message}
      >
        <textarea
          id="contract-notes"
          rows={3}
          maxLength={5000}
          {...register("notes")}
          className={fieldTextareaClass}
          placeholder="Terms, milestone notes, or special conditions..."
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
        <Button type="submit" disabled={submitting || activeVendors.length === 0}>
          {submitting && (
            <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />
          )}
          {submitting
            ? "Saving…"
            : contract
              ? "Save changes"
              : "Create contract"}
        </Button>
      </div>
    </form>
  );
}
