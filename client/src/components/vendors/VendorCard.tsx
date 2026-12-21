import { Eye, Mail, MapPin, Pencil, Phone, RotateCcw, Trash2, UserRound } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useIsGuest } from "@/features/auth/useIsGuest";
import type { Vendor } from "@/features/vendors/vendor.types";
import {
  getVendorStatusDescription,
  getVendorTypeLabel,
  isVendorActive,
} from "@/features/vendors/vendor.utils";
import { cn } from "@/lib/utils";

interface VendorCardProps {
  vendor: Vendor;
  onDetails?: (vendor: Vendor) => void;
  onEdit: (vendor: Vendor) => void;
  onDelete: (vendor: Vendor) => void;
  onRestore: (vendor: Vendor) => void;
}

export default function VendorCard({
  vendor,
  onDetails,
  onEdit,
  onDelete,
  onRestore,
}: VendorCardProps) {
  const isGuest = useIsGuest();
  const isDeleted = vendor.isDeleted;
  const active = isVendorActive(vendor);
  const statusLabel = getVendorStatusDescription(vendor);

  return (
    <article
      className={cn(
        "flex h-full w-full flex-col rounded-2xl border border-border bg-card p-4 shadow-card transition-all duration-150 hover:-translate-y-0.5 hover:shadow-card-hover sm:p-5",
        isDeleted && "border-destructive/30 bg-muted/35 opacity-80",
      )}
    >
      <div className="flex flex-wrap items-start justify-between gap-2.5 min-[360px]:flex-nowrap min-[360px]:gap-3">
        <div className="flex min-w-0 items-start gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand">
            <UserRound className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <h3 className="truncate text-base font-semibold text-foreground">
              {vendor.name}
            </h3>
            <p className="mt-0.5 truncate text-xs font-medium text-muted-foreground sm:text-sm">
              {getVendorTypeLabel(vendor.type)}
            </p>
          </div>
        </div>

        <Badge variant={isDeleted ? "danger" : active ? "success" : "neutral"}>
          {isDeleted ? "Deleted" : statusLabel}
        </Badge>
      </div>

      <div className="mt-4 space-y-2 text-sm">
        {vendor.phone && (
          <a
            href={`tel:${vendor.phone}`}
            className="flex min-h-8 min-w-0 items-center gap-2.5 text-foreground transition-colors hover:text-brand"
          >
            <Phone className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
            <span className="truncate">{vendor.phone}</span>
          </a>
        )}

        {vendor.email && (
          <a
            href={`mailto:${vendor.email}`}
            className="flex min-h-8 min-w-0 items-center gap-2.5 text-foreground transition-colors hover:text-brand"
          >
            <Mail className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
            <span className="truncate">{vendor.email}</span>
          </a>
        )}

        {vendor.address && (
          <div className="flex min-w-0 items-start gap-2.5 text-muted-foreground">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="line-clamp-2 text-xs leading-5 sm:text-sm">
              {vendor.address}
            </span>
          </div>
        )}
      </div>

      {vendor.notes && (
        <div className="mt-3 rounded-xl bg-muted/45 px-3 py-2.5">
          <p className="line-clamp-2 text-xs leading-5 text-muted-foreground">
            {vendor.notes}
          </p>
        </div>
      )}

      <div className="mt-auto pt-4">
        <div className="flex items-center justify-between gap-2 border-t border-border pt-3">
          {onDetails ? (
            <button
              type="button"
              onClick={() => onDetails(vendor)}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground sm:min-h-9"
            >
              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
              Details
            </button>
          ) : (
            <span />
          )}

          {isGuest ? null : !isDeleted ? (
            <div className="flex items-center gap-1">
              <button
                type="button"
                aria-label={`Edit ${vendor.name}`}
                title="Edit"
                onClick={() => onEdit(vendor)}
                className="flex h-10 w-10 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground sm:h-9 sm:w-9"
              >
                <Pencil className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label={`Delete ${vendor.name}`}
                title="Delete"
                onClick={() => onDelete(vendor)}
                className="flex h-10 w-10 items-center justify-center rounded-lg text-destructive transition-colors hover:bg-destructive-soft sm:h-9 sm:w-9"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => onRestore(vendor)}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-lg px-3 text-xs font-semibold text-success-foreground transition-colors hover:bg-success-soft sm:min-h-9"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Restore
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
