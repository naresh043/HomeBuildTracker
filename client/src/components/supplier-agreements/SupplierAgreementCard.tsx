import { Eye, Loader2, Pencil, RotateCcw, Trash2 } from "lucide-react";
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
        "flex h-full min-w-0 flex-col rounded-2xl border border-border bg-card p-4 shadow-card transition-all duration-150 hover:-translate-y-0.5 hover:shadow-card-hover sm:p-5",
        agreement.isDeleted && "border-destructive/30 bg-muted/35 opacity-85",
      )}
    >
      <div className="flex min-w-0 items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-xs font-medium text-muted-foreground">
            Started {formatSupplierAgreementDate(agreement.startDate)}
          </p>
          <h2 className="mt-1 truncate text-base font-semibold text-foreground">
            {vendorName}
          </h2>
        </div>

        <Badge
          variant={
            agreement.isDeleted
              ? "danger"
              : STATUS_BADGE_VARIANT[agreement.status]
          }
        >
          {agreement.isDeleted
            ? "Archived"
            : SUPPLIER_AGREEMENT_STATUS_LABELS[agreement.status]}
        </Badge>
      </div>

      <div className="mt-3 flex flex-wrap gap-1.5">
        {materialNames.length > 0 ? (
          materialNames.slice(0, 4).map((name) => (
            <Badge key={name} variant="outline" className="text-[11px]">
              {name}
            </Badge>
          ))
        ) : (
          <span className="text-xs text-muted-foreground">
            Materials no longer active
          </span>
        )}
        {materialNames.length > 4 && (
          <Badge variant="neutral" className="text-[11px]">
            +{materialNames.length - 4} more
          </Badge>
        )}
      </div>

      <div className="mt-4 flex-1 rounded-xl border border-border/70 bg-muted/35 p-3.5">
        <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
          Advance commitment
        </p>
        <p className="mt-1 text-xl font-bold tracking-tight text-foreground tabular-nums">
          {formatSupplierAgreementCurrency(agreement.advanceAmount)}
        </p>
        {agreement.notes && (
          <p className="mt-2 line-clamp-2 break-words text-xs text-muted-foreground sm:text-sm">
            {agreement.notes}
          </p>
        )}
      </div>

      <div className="mt-4 flex items-center justify-between gap-2 border-t border-border/70 pt-3">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => onDetails(agreement)}
        >
          <Eye className="h-4 w-4" aria-hidden="true" />
          Details
        </Button>

        {isGuest ? null : agreement.isDeleted ? (
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={isRestoring}
            onClick={() => onRestore(agreement)}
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
              onClick={() => onEdit(agreement)}
              aria-label={`Edit supplier agreement for ${vendorName}`}
            >
              <Pencil className="h-4 w-4" aria-hidden="true" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              onClick={() => onDelete(agreement)}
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
