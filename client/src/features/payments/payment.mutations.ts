import { useMutation, useQueryClient } from "@tanstack/react-query";

import {
  createPayment,
  updatePayment,
  verifyPayment,
  deletePayment,
  restorePayment,
} from "@/api/payments.api";

import type {
  CreatePaymentRequest,
  UpdatePaymentRequest,
} from "./payment.types";

import { paymentQueryKeys } from "./payment.queries";
import { dashboardQueryKeys } from "@/features/dashboard/dashboard.queries";
import { contractQueryKeys } from "@/features/contracts/contract.queries";
import { supplierAgreementQueryKeys } from "@/features/supplier-agreements/supplier-agreement.queries";
import { receiptQueryKeys } from "@/features/receipts/receipt.queries";
import { budgetQueryKeys } from "@/features/budgets/budget.queries";

const invalidateRelatedPaymentCaches = (
  queryClient: ReturnType<typeof useQueryClient>,
  paymentId?: string,
) => {
  void queryClient.invalidateQueries({ queryKey: paymentQueryKeys.all });
  if (paymentId) {
    void queryClient.invalidateQueries({ queryKey: paymentQueryKeys.detail(paymentId) });
  }
  void queryClient.invalidateQueries({ queryKey: dashboardQueryKeys.all });
  void queryClient.invalidateQueries({ queryKey: contractQueryKeys.all });
  void queryClient.invalidateQueries({ queryKey: supplierAgreementQueryKeys.all });
  void queryClient.invalidateQueries({ queryKey: receiptQueryKeys.all });
  void queryClient.invalidateQueries({ queryKey: budgetQueryKeys.all });
};

export const useCreatePaymentMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreatePaymentRequest) => createPayment(payload),
    onSuccess: () => invalidateRelatedPaymentCaches(queryClient),
  });
};

export const useUpdatePaymentMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      paymentId,
      payload,
    }: {
      paymentId: string;
      payload: UpdatePaymentRequest;
    }) => updatePayment(paymentId, payload),
    onSuccess: (_data, variables) =>
      invalidateRelatedPaymentCaches(queryClient, variables.paymentId),
  });
};

export const useVerifyPaymentMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (paymentId: string) => verifyPayment(paymentId),
    onSuccess: (_data, paymentId) =>
      invalidateRelatedPaymentCaches(queryClient, paymentId),
  });
};

export const useDeletePaymentMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (paymentId: string) => deletePayment(paymentId),
    onSuccess: (_data, paymentId) =>
      invalidateRelatedPaymentCaches(queryClient, paymentId),
  });
};

export const useRestorePaymentMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (paymentId: string) => restorePayment(paymentId),
    onSuccess: (_data, paymentId) =>
      invalidateRelatedPaymentCaches(queryClient, paymentId),
  });
};
