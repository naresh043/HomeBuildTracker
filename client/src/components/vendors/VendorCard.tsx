import { CreditCard, Eye, Mail, MapPin, Pencil, Phone, RotateCcw, Trash2, UserRound } from "lucide-react";
import { Link } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { CopyButton } from "@/components/ui/copy-button";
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
        onDetails && "cursor-pointer",
      )}
      onClick={onDetails ? () => onDetails(vendor) : undefined}
      onKeyDown={(event) => {
        if (onDetails && (event.key === "Enter" || event.key === " ")) {
          if (event.target !== event.currentTarget) return;
          event.preventDefault();
          onDetails(vendor);
        }
      }}
      role={onDetails ? "button" : undefined}
      tabIndex={onDetails ? 0 : undefined}
    >
      <div className="flex min-w-0 flex-wrap items-start justify-between gap-2.5 min-[460px]:flex-nowrap sm:gap-3">
        <div className="flex min-w-0 flex-1 items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand sm:h-11 sm:w-11">
            <UserRound className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="min-w-0 flex-1">
            <h3 className="line-clamp-2 break-words text-base font-semibold leading-snug text-foreground">
              {vendor.name}
            </h3>
            <p className="mt-0.5 break-words text-xs font-medium text-muted-foreground sm:text-sm">
              {getVendorTypeLabel(vendor.type)}
            </p>
          </div>
        </div>

        <Badge variant={isDeleted ? "danger" : active ? "success" : "neutral"} className="shrink-0">
          {isDeleted ? "Deleted" : statusLabel}
        </Badge>
      </div>

      <div className="mt-4 space-y-1.5 text-sm">
        {vendor.phone && (
          <div className="flex min-h-8 min-w-0 items-center justify-between gap-1">
            <a
              href={`tel:${vendor.phone}`}
              onClick={(event) => event.stopPropagation()}
              className="flex min-w-0 items-center gap-2.5 text-foreground transition-colors hover:text-brand"
            >
              <Phone className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
              <span className="truncate">{vendor.phone}</span>
            </a>
            <CopyButton value={vendor.phone} label="Phone copied" />
          </div>
        )}

        {vendor.email && (
          <div className="flex min-h-8 min-w-0 items-center justify-between gap-1">
            <a
              href={`mailto:${vendor.email}`}
              onClick={(event) => event.stopPropagation()}
              className="flex min-w-0 items-center gap-2.5 text-foreground transition-colors hover:text-brand"
            >
              <Mail className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
              <span className="truncate">{vendor.email}</span>
            </a>
            <CopyButton value={vendor.email} label="Email copied" />
          </div>
        )}

        {vendor.address && (
          <div className="flex min-w-0 items-start justify-between gap-1 text-muted-foreground">
            <div className="flex min-w-0 items-start gap-2.5">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="line-clamp-2 text-xs leading-5 sm:text-sm">
                {vendor.address}
              </span>
            </div>
            <CopyButton value={vendor.address} label="Address copied" />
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
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
          <div className="flex items-center gap-1">
            {onDetails && (
              <button
                type="button"
                onClick={(event) => {
                  event.stopPropagation();
                  onDetails(vendor);
                }}
                className="inline-flex min-h-10 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground sm:min-h-9"
              >
                <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                Details
              </button>
            )}
            <Link
              to={`/payments?vendorId=${encodeURIComponent(vendor._id)}`}
              onClick={(event) => event.stopPropagation()}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium text-brand transition-colors hover:bg-brand-soft/60 sm:min-h-9"
            >
              <CreditCard className="h-3.5 w-3.5" aria-hidden="true" />
              Payments
            </Link>
          </div>

          {isGuest ? null : !isDeleted ? (
            <div className="flex items-center gap-1">
              <button
                type="button"
                aria-label={`Edit ${vendor.name}`}
                title="Edit"
                onClick={(event) => {
                  event.stopPropagation();
                  onEdit(vendor);
                }}
                className="flex h-10 w-10 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground sm:h-9 sm:w-9"
              >
                <Pencil className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label={`Delete ${vendor.name}`}
                title="Delete"
                onClick={(event) => {
                  event.stopPropagation();
                  onDelete(vendor);
                }}
                className="flex h-10 w-10 items-center justify-center rounded-lg text-destructive transition-colors hover:bg-destructive-soft sm:h-9 sm:w-9"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                onRestore(vendor);
              }}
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
