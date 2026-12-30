import { Eye, Loader2, Pencil, Plus, RotateCcw, Trash2 } from "lucide-react";
import { Link } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useIsGuest } from "@/features/auth/useIsGuest";
import type {
  SupplierAgreement,
  SupplierAgreementStatus,
} from "@/features/supplier-agreements/supplier-agreement.types";
import {
  SUPPLIER_AGREEMENT_STATUS_LABELS,
  formatSupplierAgreementCurrency,
  formatSupplierAgreementDate,
} from "@/features/supplier-agreements/supplier-agreement.utils";
import { cn } from "@/lib/utils";

interface Props {
  agreement: SupplierAgreement;
  vendorName: string;
  materialNames: string[];
  isRestoring?: boolean;
  onDetails: (agreement: SupplierAgreement) => void;
  onEdit: (agreement: SupplierAgreement) => void;
  onDelete: (agreement: SupplierAgreement) => void;
  onRestore: (agreement: SupplierAgreement) => void;
}

const STATUS_BADGE_VARIANT: Record<
  SupplierAgreementStatus,
  "success" | "info" | "danger"
> = {
  ACTIVE: "success",
  COMPLETED: "info",
  CANCELLED: "danger",
};

export default function SupplierAgreementCard({
  agreement,
  vendorName,
  materialNames,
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
        agreement.isDeleted && "border-destructive/30 bg-muted/35 opacity-85",
      )}
      onClick={() => onDetails(agreement)}
      onKeyDown={(event) => {
        if (event.target !== event.currentTarget) return;
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onDetails(agreement);
        }
      }}
      role="button"
      tabIndex={0}
    >
      <div className="flex min-w-0 flex-wrap items-start justify-between gap-2.5 min-[460px]:flex-nowrap sm:gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-xs font-medium text-muted-foreground">
            Started {formatSupplierAgreementDate(agreement.startDate)}
          </p>
          <h2 className="mt-1 line-clamp-2 break-words text-base font-semibold leading-snug text-foreground">
            <Link
              to={`/vendors?open=${encodeURIComponent(agreement.vendorId)}`}
              onClick={(event) => event.stopPropagation()}
              className="hover:text-brand hover:underline"
            >
              {vendorName}
            </Link>
          </h2>
        </div>

        <Badge
          variant={
            agreement.isDeleted
              ? "danger"
              : STATUS_BADGE_VARIANT[agreement.status]
          }
          className="shrink-0"
        >
          {agreement.isDeleted
            ? "Archived"
            : SUPPLIER_AGREEMENT_STATUS_LABELS[agreement.status]}
        </Badge>
      </div>

      <div className="mt-3 flex flex-wrap gap-1.5">
        {materialNames.length > 0 ? (
          materialNames.slice(0, 4).map((name) => (
            <Badge key={name} variant="outline">
              {name}
            </Badge>
          ))
        ) : (
          <span className="text-xs text-muted-foreground">
            Materials no longer active
          </span>
        )}
        {materialNames.length > 4 && (
          <Badge variant="neutral">
            +{materialNames.length - 4} more
          </Badge>
        )}
      </div>

      <div className="mt-4 flex-1 rounded-xl border border-border/70 bg-muted/35 p-3.5 sm:p-4">
        <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
          Advance commitment
        </p>
        <p className="mt-1 break-words text-lg font-bold tracking-tight text-foreground tabular-nums min-[360px]:text-xl">
          {formatSupplierAgreementCurrency(agreement.advanceAmount)}
        </p>
        {agreement.notes && (
          <p className="mt-2 line-clamp-2 break-words text-xs text-muted-foreground sm:text-sm">
            {agreement.notes}
          </p>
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
              onDetails(agreement);
            }}
          >
            <Eye className="h-4 w-4" aria-hidden="true" />
            Details
          </Button>
          {!isGuest && !agreement.isDeleted && (
            <Link
              to={`/material-receipts?action=new&vendorId=${encodeURIComponent(agreement.vendorId)}&agreementId=${encodeURIComponent(agreement.id)}`}
              onClick={(event) => event.stopPropagation()}
              className="inline-flex min-h-9 items-center gap-1 rounded-lg px-2.5 text-xs font-semibold text-brand transition-colors hover:bg-brand-soft/60"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              Delivery
            </Link>
          )}
        </div>

        {isGuest ? null : agreement.isDeleted ? (
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={isRestoring}
            onClick={(event) => {
              event.stopPropagation();
              onRestore(agreement);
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
                onEdit(agreement);
              }}
              aria-label={`Edit supplier agreement for ${vendorName}`}
            >
              <Pencil className="h-4 w-4" aria-hidden="true" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              onClick={(event) => {
                event.stopPropagation();
                onDelete(agreement);
              }}
              aria-label={`Delete supplier agreement for ${vendorName}`}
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
