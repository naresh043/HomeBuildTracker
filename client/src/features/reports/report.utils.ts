import type { BadgeVariant } from "@/components/ui/badge";

export const formatReportCurrency = (amount: number): string =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);

export const formatReportDate = (iso: string): string =>
  new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(iso));

export const formatEnumLabel = (value: string | null | undefined): string => {
  if (!value) return "—";
  return value
    .toLowerCase()
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
};

export const getReportBudgetBadgeVariant = (status: string): BadgeVariant => {
  switch (status) {
    case "OVER_BUDGET":
      return "danger";
    case "NEAR_LIMIT":
      return "warning";
    case "ON_TRACK":
      return "success";
    case "UNASSIGNED":
      return "warning";
    default:
      return "neutral";
  }
};
