import { useEffect, useMemo } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm, useWatch } from "react-hook-form";
import { Loader2 } from "lucide-react";

import { DatePicker } from "@/components/ui/date-picker";
import {
  FormField,
  fieldInputClass,
  fieldTextareaClass,
} from "@/components/ui/form-controls";
import type { Contract } from "@/features/contracts/contract.types";
import type { Payment } from "@/features/payments/payment.types";
import { paymentSchema, type PaymentFormValues } from "@/features/payments/payment.schema";
import {
  formatPaymentAmount,
  formatPaymentDate,
  PAYMENT_METHOD_LABELS,
  PAYMENT_TYPE_LABELS,
} from "@/features/payments/payment.utils";
import { getLocalDateIso } from "@/lib/date";
import type { SupplierAgreement } from "@/features/supplier-agreements/supplier-agreement.types";

interface PaymentOption {
  id: string;
  name: string;
  status?: string;
  isDeleted?: boolean;
}

interface PaymentFormProps {
  payment: Payment | null;
  vendors: PaymentOption[];
  stages: PaymentOption[];
  contracts?: Contract[];
  supplierAgreements?: SupplierAgreement[];
  vendorNames?: Map<string, string>;
  currentUserId: string;
  prefill?: Partial<PaymentFormValues>;
  isSubmitting: boolean;
  optionsLoading: boolean;
  optionsError?: string;
  onCancel: () => void;
  onSubmit: (values: PaymentFormValues) => void | Promise<void>;
}

function initialValues(
  payment: Payment | null,
  currentUserId: string,
  prefill?: Partial<PaymentFormValues>,
): PaymentFormValues {
  return {
    date: payment?.date.slice(0, 10) ?? prefill?.date ?? getLocalDateIso(),
    amount: payment?.amount ?? prefill?.amount ?? 0,
    paidByUserId: payment?.paidByUserId ?? prefill?.paidByUserId ?? currentUserId,
    paidToVendorId: payment?.paidToVendorId ?? prefill?.paidToVendorId ?? "",
    stageId: payment?.stageId ?? prefill?.stageId ?? "",
    paymentType: payment?.paymentType ?? prefill?.paymentType ?? "ADVANCE",
    method: payment?.method ?? prefill?.method ?? "CASH",
    upiApp: payment?.upiApp ?? prefill?.upiApp ?? undefined,
    transactionReference:
      payment?.transactionReference ?? prefill?.transactionReference ?? undefined,
    relatedContractId: payment?.relatedContractId ?? prefill?.relatedContractId ?? "",
    relatedSupplierAgreementId:
      payment?.relatedSupplierAgreementId ?? prefill?.relatedSupplierAgreementId ?? "",
    notes: payment?.notes ?? prefill?.notes ?? "",
  };
}

export default function PaymentForm({
  payment,
  vendors,
  stages,
  contracts = [],
  supplierAgreements = [],
  vendorNames,
  currentUserId,
  prefill,
  isSubmitting,
  optionsLoading,
  optionsError,
  onCancel,
  onSubmit,
}: PaymentFormProps) {
  const form = useForm<PaymentFormValues>({
    resolver: zodResolver(paymentSchema),
    defaultValues: initialValues(payment, currentUserId, prefill),
  });
  const { reset } = form;

  useEffect(() => {
    reset(initialValues(payment, currentUserId, prefill));
  }, [reset, payment, currentUserId, prefill]);

  const selectedMethod = useWatch({ control: form.control, name: "method" });
  const selectedType = useWatch({ control: form.control, name: "paymentType" });
  const selectedVendorId = useWatch({ control: form.control, name: "paidToVendorId" });
  const errors = form.formState.errors;

  const requiresVendor =
    selectedType === "MATERIAL_PAYMENT" || selectedType === "SERVICE_PAYMENT";
  const showSupplierAgreement =
    selectedType === "ADVANCE" ||
    selectedType === "MATERIAL_PAYMENT" ||
    Boolean(payment?.relatedSupplierAgreementId);

  const visibleContracts = useMemo(() => {
    const active = contracts.filter(
      (c) => !c.isDeleted || c.id === payment?.relatedContractId,
    );
    if (!selectedVendorId) return active;
    return active.filter(
      (c) => c.vendorId === selectedVendorId || c.id === payment?.relatedContractId,
    );
  }, [contracts, payment?.relatedContractId, selectedVendorId]);

  const visibleAgreements = useMemo(() => {
    const active = supplierAgreements.filter(
      (a) => !a.isDeleted || a.id === payment?.relatedSupplierAgreementId,
    );
    if (!selectedVendorId) return active;
    return active.filter(
      (a) =>
        a.vendorId === selectedVendorId ||
        a.id === payment?.relatedSupplierAgreementId,
    );
  }, [supplierAgreements, payment?.relatedSupplierAgreementId, selectedVendorId]);

  const vendorLabel = (vendorId: string) =>
    vendorNames?.get(vendorId) ??
    vendors.find((v) => v.id === vendorId)?.name ??
    "Vendor";

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4" noValidate>
      <input type="hidden" {...form.register("paidByUserId")} />

      {optionsError && (
        <p
          role="alert"
          className="rounded-xl border border-destructive/30 bg-destructive-soft p-3 text-sm text-destructive"
        >
          {optionsError}
        </p>
      )}

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <FormField label="Date" labelId="payment-date-label" required error={errors.date?.message}>
          <Controller
            name="date"
            control={form.control}
            render={({ field }) => (
              <DatePicker
                value={field.value}
                onChange={field.onChange}
                disabled={isSubmitting}
                placeholder="Choose payment date"
                ariaLabelledBy="payment-date-label"
              />
            )}
          />
        </FormField>

        <FormField label="Amount (₹)" htmlFor="payment-amount" required error={errors.amount?.message}>
          <input
            id="payment-amount"
            type="number"
            min="0.01"
            max="100000000"
            step="0.01"
            inputMode="decimal"
            disabled={isSubmitting}
            className={fieldInputClass}
            {...form.register("amount", { valueAsNumber: true })}
          />
        </FormField>

        <FormField
          label="Vendor"
          htmlFor="payment-vendor"
          required={requiresVendor}
          error={errors.paidToVendorId?.message}
        >
          <select
            id="payment-vendor"
            disabled={isSubmitting || optionsLoading}
            className={fieldInputClass}
            {...form.register("paidToVendorId", {
              onChange: (event) => {
                const nextVendorId = event.target.value;
                const currentContractId = form.getValues("relatedContractId");
                if (currentContractId) {
                  const match = contracts.find((c) => c.id === currentContractId);
                  if (match && match.vendorId !== nextVendorId) {
                    form.setValue("relatedContractId", "", { shouldDirty: true, shouldValidate: true });
                  }
                }
                const currentAgreementId = form.getValues("relatedSupplierAgreementId");
                if (currentAgreementId) {
                  const match = supplierAgreements.find((a) => a.id === currentAgreementId);
                  if (match && match.vendorId !== nextVendorId) {
                    form.setValue("relatedSupplierAgreementId", "", {
                      shouldDirty: true,
                      shouldValidate: true,
                    });
                  }
                }
              },
            })}
          >
            <option value="">
              {optionsLoading ? "Loading vendors…" : "No vendor selected"}
            </option>
            {vendors.map((vendor) => (
              <option key={vendor.id} value={vendor.id}>
                {vendor.name}
                {vendor.isDeleted
                  ? " (deleted)"
                  : vendor.status === "INACTIVE"
                    ? " (inactive)"
                    : ""}
              </option>
            ))}
          </select>
        </FormField>

        <FormField
          label="Construction stage (optional)"
          htmlFor="payment-stage"
          error={errors.stageId?.message}
        >
          <select
            id="payment-stage"
            disabled={isSubmitting || optionsLoading}
            className={fieldInputClass}
            {...form.register("stageId")}
          >
            <option value="">
              {optionsLoading ? "Loading stages…" : "No stage selected"}
            </option>
            {stages.map((stage) => (
              <option key={stage.id} value={stage.id}>
                {stage.name}
                {stage.isDeleted ? " (deleted)" : ""}
              </option>
            ))}
          </select>
        </FormField>

        <FormField
          label="Payment type"
          htmlFor="payment-type"
          required
          error={errors.paymentType?.message}
        >
          <select
            id="payment-type"
            disabled={isSubmitting}
            className={fieldInputClass}
            {...form.register("paymentType", {
              onChange: (event) => {
                const nextType = event.target.value;
                if (nextType !== "CONTRACT_PAYMENT") {
                  form.setValue("relatedContractId", "", { shouldValidate: true });
                }
                if (nextType !== "ADVANCE" && nextType !== "MATERIAL_PAYMENT") {
                  form.setValue("relatedSupplierAgreementId", "", { shouldValidate: true });
                }
              },
            })}
          >
            {Object.entries(PAYMENT_TYPE_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </FormField>

        <FormField
          label="Payment method"
          htmlFor="payment-method"
          required
          error={errors.method?.message}
        >
          <select
            id="payment-method"
            disabled={isSubmitting}
            className={fieldInputClass}
            {...form.register("method", {
              onChange: (event) => {
                const nextMethod = event.target.value;
                if (nextMethod !== "UPI") {
                  form.setValue("upiApp", undefined, { shouldValidate: true });
                }
                if (nextMethod === "CASH") {
                  form.setValue("transactionReference", undefined, {
                    shouldValidate: true,
                  });
                }
              },
            })}
          >
            {Object.entries(PAYMENT_METHOD_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </FormField>
      </div>

      {selectedType === "CONTRACT_PAYMENT" && (
        <section className="space-y-3 rounded-xl border border-primary/25 bg-brand-soft/45 p-4">
          <div>
            <h3 className="text-sm font-semibold text-foreground">Contract reference</h3>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Select the contractor agreement this payment belongs to.
            </p>
          </div>
          <FormField
            label="Related contract"
            htmlFor="payment-contract"
            required
            error={errors.relatedContractId?.message}
          >
            <select
              id="payment-contract"
              disabled={isSubmitting || optionsLoading}
              className={fieldInputClass}
              {...form.register("relatedContractId")}
            >
              <option value="">
                {visibleContracts.length
                  ? "Select a contract"
                  : selectedVendorId
                    ? "No contracts found for this vendor"
                    : "No contracts available"}
              </option>
              {visibleContracts.map((contract) => (
                <option key={contract.id} value={contract.id}>
                  {vendorLabel(contract.vendorId)} · {contract.contractType} ·{" "}
                  {formatPaymentAmount(contract.estimatedAmount)} ({contract.status})
                </option>
              ))}
              {payment?.relatedContractId &&
                !visibleContracts.some((c) => c.id === payment.relatedContractId) && (
                  <option value={payment.relatedContractId}>
                    Current contract ({payment.relatedContractId})
                  </option>
                )}
            </select>
          </FormField>
        </section>
      )}

      {showSupplierAgreement && selectedType !== "CONTRACT_PAYMENT" && (
        <section className="space-y-3 rounded-xl border border-border bg-muted/25 p-4">
          <div>
            <h3 className="text-sm font-semibold text-foreground">
              Supplier agreement (optional)
            </h3>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Link an advance or material payment to a supplier agreement for ledger tracking.
            </p>
          </div>
          <FormField
            label="Related supplier agreement"
            htmlFor="payment-supplier-agreement"
            error={errors.relatedSupplierAgreementId?.message}
          >
            <select
              id="payment-supplier-agreement"
              disabled={isSubmitting || optionsLoading}
              className={fieldInputClass}
              {...form.register("relatedSupplierAgreementId")}
            >
              <option value="">No supplier agreement linked</option>
              {visibleAgreements.map((agreement) => (
                <option key={agreement.id} value={agreement.id}>
                  {vendorLabel(agreement.vendorId)} ·{" "}
                  {formatPaymentDate(agreement.startDate)} · Advance{" "}
                  {formatPaymentAmount(agreement.advanceAmount)} ({agreement.status})
                </option>
              ))}
              {payment?.relatedSupplierAgreementId &&
                !visibleAgreements.some(
                  (a) => a.id === payment.relatedSupplierAgreementId,
                ) && (
                  <option value={payment.relatedSupplierAgreementId}>
                    Current agreement ({payment.relatedSupplierAgreementId})
                  </option>
                )}
            </select>
          </FormField>
        </section>
      )}

      {selectedMethod !== "UPI" && selectedMethod !== "CASH" && (
        <FormField
          label="Transaction / cheque reference (optional)"
          htmlFor="payment-transaction-reference-optional"
          error={errors.transactionReference?.message}
        >
          <input
            id="payment-transaction-reference-optional"
            maxLength={200}
            disabled={isSubmitting}
            className={fieldInputClass}
            placeholder="NEFT / RTGS / IMPS / cheque number"
            {...form.register("transactionReference")}
          />
        </FormField>
      )}

      {selectedMethod === "UPI" && (
        <section className="space-y-3 rounded-xl border border-border bg-muted/25 p-4">
          <div>
            <h3 className="text-sm font-semibold text-foreground">UPI details</h3>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Add the UPI app and transaction reference number.
            </p>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <FormField label="UPI app" htmlFor="payment-upi-app" required error={errors.upiApp?.message}>
              <select
                id="payment-upi-app"
                disabled={isSubmitting}
                className={fieldInputClass}
                {...form.register("upiApp")}
              >
                <option value="">Select UPI app</option>
                <option value="PHONEPE">PhonePe</option>
                <option value="GOOGLE_PAY">Google Pay</option>
                <option value="PAYTM">Paytm</option>
                <option value="BHIM">BHIM</option>
                <option value="OTHER">Other</option>
              </select>
            </FormField>

            <FormField
              label="Transaction reference"
              htmlFor="payment-transaction-reference"
              required
              error={errors.transactionReference?.message}
            >
              <input
                id="payment-transaction-reference"
                maxLength={200}
                disabled={isSubmitting}
                className={fieldInputClass}
                placeholder="Enter UTR / reference ID"
                {...form.register("transactionReference")}
              />
            </FormField>
          </div>
        </section>
      )}

      <FormField label="Notes (optional)" htmlFor="payment-notes" error={errors.notes?.message}>
        <textarea
          id="payment-notes"
          rows={3}
          maxLength={1000}
          disabled={isSubmitting}
          className={fieldTextareaClass}
          placeholder="Add details about this payment"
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
          disabled={isSubmitting || optionsLoading}
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-tertiary disabled:opacity-55"
        >
          {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
          {isSubmitting ? "Saving…" : payment ? "Save changes" : "Add payment"}
        </button>
      </div>
    </form>
  );
}
