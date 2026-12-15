import { CreditCard, Plus } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { useIsGuest } from "@/features/auth/useIsGuest";

interface PaymentHeaderProps {
  count: number;
  onAdd: () => void;
}

export default function PaymentHeader({ count, onAdd }: PaymentHeaderProps) {
  const isGuest = useIsGuest();

  return (
    <PageHeader
      title="Payments"
      description="Track payments made to contractors, suppliers, and service providers."
      icon={CreditCard}
      countLabel={`${count} ${count === 1 ? "payment" : "payments"}`}
      breadcrumbs={[{ label: "Dashboard", to: "/dashboard" }, { label: "Payments" }]}
      actions={
        isGuest ? undefined : (
          <button
            type="button"
            onClick={onAdd}
            className="inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-medium text-primary-foreground shadow-xs transition-colors hover:bg-tertiary sm:w-auto"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Add payment
          </button>
        )
      }
    />
  );
}
