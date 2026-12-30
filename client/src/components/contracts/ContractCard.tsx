import { Eye, Loader2, Pencil, Plus, RotateCcw, Trash2 } from "lucide-react";
import { Link } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useIsGuest } from "@/features/auth/useIsGuest";
import type { Contract, ContractStatus } from "@/features/contracts/contract.types";
import {
  CONTRACT_RATE_UNIT_LABELS,
  CONTRACT_STATUS_LABELS,
  CONTRACT_TYPE_LABELS,
  formatContractCurrency,
  formatContractDate,
} from "@/features/contracts/contract.utils";
import { cn } from "@/lib/utils";

interface Props {
  contract: Contract;
  vendorName: string;
  isRestoring?: boolean;
  onDetails: (contract: Contract) => void;
  onEdit: (contract: Contract) => void;
  onDelete: (contract: Contract) => void;
  onRestore: (contract: Contract) => void;
}

const STATUS_BADGE_VARIANT: Record<
  ContractStatus,
  "neutral" | "success" | "info" | "danger"
> = {
  DRAFT: "neutral",
  ACTIVE: "success",
  COMPLETED: "info",
  CANCELLED: "danger",
};

export default function ContractCard({
  contract,
  vendorName,
  isRestoring = false,
  onDetails,
  onEdit,
  onDelete,
  onRestore,
}: Props) {
  const isGuest = useIsGuest();

  return (
    <article
      className={cn(
        "flex h-full min-w-0 cursor-pointer flex-col rounded-2xl border border-border bg-card p-4 shadow-card transition-all duration-150 hover:-translate-y-0.5 hover:shadow-card-hover sm:p-5",
        contract.isDeleted && "border-destructive/30 bg-muted/35 opacity-85",
      )}
      onClick={() => onDetails(contract)}
      onKeyDown={(event) => {
        if (event.target !== event.currentTarget) return;
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onDetails(contract);
        }
      }}
      role="button"
      tabIndex={0}
    >
      <div className="flex min-w-0 flex-wrap items-start justify-between gap-2.5 min-[460px]:flex-nowrap sm:gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-xs font-medium text-muted-foreground">
            Started {formatContractDate(contract.startDate)}
          </p>
          <h2 className="mt-1 line-clamp-2 break-words text-base font-semibold leading-snug text-foreground">
            <Link
              to={`/vendors?open=${encodeURIComponent(contract.vendorId)}`}
              onClick={(event) => event.stopPropagation()}
              className="hover:text-brand hover:underline"
            >
              {vendorName}
            </Link>
          </h2>
          <p className="mt-0.5 break-words text-xs text-muted-foreground sm:text-sm">
            {CONTRACT_TYPE_LABELS[contract.contractType]} ·{" "}
            {CONTRACT_RATE_UNIT_LABELS[contract.rateUnit]}
          </p>
        </div>

        <Badge
          variant={
            contract.isDeleted
              ? "danger"
              : STATUS_BADGE_VARIANT[contract.status]
          }
          className="shrink-0"
        >
          {contract.isDeleted
            ? "Archived"
            : CONTRACT_STATUS_LABELS[contract.status]}
        </Badge>
      </div>

      <div className="mt-4 flex-1 rounded-xl border border-border/70 bg-muted/35 p-3.5 sm:p-4">
        <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
          Estimated contract value
        </p>
        <p className="mt-1 break-words text-lg font-bold tracking-tight text-foreground tabular-nums min-[360px]:text-xl">
          {formatContractCurrency(contract.estimatedAmount)}
        </p>
        <p className="mt-1.5 break-words text-xs text-muted-foreground tabular-nums sm:text-[13px]">
          Rate {formatContractCurrency(contract.rate)}
          {contract.measurement === null ? " fixed" : ` × ${contract.measurement}`}{" "}
          · Advance {formatContractCurrency(contract.advanceAmount)}
        </p>
        {(contract.scopeIncluded.length > 0 || contract.scopeExcluded.length > 0) && (
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {contract.scopeIncluded.length > 0 && (
              <Badge variant="outline">
                {contract.scopeIncluded.length} included
              </Badge>
            )}
            {contract.scopeExcluded.length > 0 && (
              <Badge variant="outline">
                {contract.scopeExcluded.length} excluded
              </Badge>
            )}
          </div>
        )}
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-border/70 pt-3">
        <div className="flex items-center gap-1">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={(event) => {
              event.stopPropagation();
              onDetails(contract);
            }}
            aria-label={`View ${vendorName} contract details`}
          >
            <Eye className="h-4 w-4" aria-hidden="true" />
            Details
          </Button>
          {!isGuest && !contract.isDeleted && (
            <Link
              to={`/payments?action=new&paymentType=CONTRACT_PAYMENT&vendorId=${encodeURIComponent(contract.vendorId)}&relatedContractId=${encodeURIComponent(contract.id)}`}
              onClick={(event) => event.stopPropagation()}
              className="inline-flex min-h-9 items-center gap-1 rounded-lg px-2.5 text-xs font-semibold text-brand transition-colors hover:bg-brand-soft/60"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              Pay
            </Link>
          )}
        </div>

        {isGuest ? null : contract.isDeleted ? (
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={isRestoring}
            onClick={(event) => {
              event.stopPropagation();
              onRestore(contract);
            }}
          >
            {isRestoring ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
            )}
            {isRestoring ? "Restoring…" : "Restore"}
          </Button>
        ) : (
          <div className="flex items-center gap-1">
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              onClick={(event) => {
                event.stopPropagation();
                onEdit(contract);
              }}
              aria-label={`Edit ${vendorName} contract`}
            >
              <Pencil className="h-4 w-4" aria-hidden="true" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              onClick={(event) => {
                event.stopPropagation();
                onDelete(contract);
              }}
              aria-label={`Delete ${vendorName} contract`}
              className="text-destructive hover:bg-destructive/10 hover:text-destructive"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>
        )}
      </div>
    </article>
  );
}
