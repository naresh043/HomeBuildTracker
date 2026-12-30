import {
  ArrowRight,
  CreditCard,
  FileSignature,
  Handshake,
  Mail,
  MapPin,
  Pencil,
  Phone,
  Plus,
  RotateCcw,
  Trash2,
  Truck,
} from "lucide-react";
import { Link } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { CopyButton } from "@/components/ui/copy-button";
import { Dialog } from "@/components/ui/dialog";
import { useIsGuest } from "@/features/auth/useIsGuest";
import type { Vendor } from "@/features/vendors/vendor.types";
import {
  getVendorStatusDescription,
  getVendorTypeLabel,
  isVendorActive,
} from "@/features/vendors/vendor.utils";

interface VendorDetailsDialogProps {
  vendor: Vendor | null;
  onClose: () => void;
  onEdit: (vendor: Vendor) => void;
  onDelete: (vendor: Vendor) => void;
  onRestore: (vendor: Vendor) => void;
}

export default function VendorDetailsDialog({
  vendor,
  onClose,
  onEdit,
  onDelete,
  onRestore,
}: VendorDetailsDialogProps) {
  const isGuest = useIsGuest();

  return (
    <Dialog
      open={Boolean(vendor)}
      onClose={onClose}
      title={vendor?.name ?? "Vendor details"}
      description={vendor ? getVendorTypeLabel(vendor.type) : undefined}
      titleId="vendor-details-title"
      size="lg"
      footer={
        vendor ? (
          <>
            <button
              type="button"
              onClick={onClose}
              className="min-h-11 rounded-xl border border-border bg-card px-4 text-sm font-medium text-foreground transition-colors hover:bg-muted"
            >
              Close
            </button>
            {isGuest ? null : vendor.isDeleted ? (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onRestore(vendor);
                }}
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-tertiary"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                Restore vendor
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onEdit(vendor);
                  }}
                  className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-border bg-card px-4 text-sm font-medium hover:bg-muted"
                >
                  <Pencil className="h-4 w-4" aria-hidden="true" />
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onDelete(vendor);
                  }}
                  className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-destructive/25 bg-destructive-soft px-4 text-sm font-medium text-destructive hover:bg-destructive/15"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                  Delete
                </button>
              </>
            )}
          </>
        ) : undefined
      }
    >
      {vendor && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <Badge
              variant={
                vendor.isDeleted
                  ? "danger"
                  : isVendorActive(vendor)
                    ? "success"
                    : "neutral"
              }
            >
              {vendor.isDeleted ? "Deleted" : getVendorStatusDescription(vendor)}
            </Badge>
            <Badge variant="outline">{getVendorTypeLabel(vendor.type)}</Badge>
          </div>

          <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-xl bg-muted/40 p-3">
              <dt className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                Phone
              </dt>
              <dd className="mt-1 flex min-w-0 items-center justify-between gap-2 text-sm font-medium text-foreground">
                {vendor.phone ? (
                  <>
                    <a href={`tel:${vendor.phone}`} className="min-w-0 break-all hover:text-brand hover:underline">
                      {vendor.phone}
                    </a>
                    <CopyButton value={vendor.phone} label="Phone copied" />
                  </>
                ) : (
                  "Not provided"
                )}
              </dd>
            </div>

            <div className="rounded-xl bg-muted/40 p-3">
              <dt className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                Email
              </dt>
              <dd className="mt-1 flex min-w-0 items-center justify-between gap-2 text-sm font-medium text-foreground">
                {vendor.email ? (
                  <>
                    <a href={`mailto:${vendor.email}`} className="min-w-0 break-all hover:text-brand hover:underline">
                      {vendor.email}
                    </a>
                    <CopyButton value={vendor.email} label="Email copied" />
                  </>
                ) : (
                  "Not provided"
                )}
              </dd>
            </div>

            <div className="rounded-xl bg-muted/40 p-3 sm:col-span-2">
              <dt className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                Address
              </dt>
              <dd className="mt-1 flex items-start justify-between gap-2 whitespace-pre-wrap break-words text-sm text-foreground">
                <span>{vendor.address || "Not provided"}</span>
                {vendor.address && <CopyButton value={vendor.address} label="Address copied" />}
              </dd>
            </div>
          </dl>

          <div className="space-y-2 border-t border-border pt-3">
            <h3 className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
              Related activity
            </h3>
            <div className="grid grid-cols-1 gap-2 min-[380px]:grid-cols-2">
              <Link
                to={`/payments?vendorId=${encodeURIComponent(vendor._id)}`}
                onClick={onClose}
                className="flex min-h-10 items-center justify-between gap-1.5 rounded-xl border border-border bg-background px-3 text-xs font-semibold text-foreground transition-colors hover:border-brand/40 hover:bg-muted/50"
              >
                <span className="flex items-center gap-1.5">
                  <CreditCard className="h-3.5 w-3.5 text-brand" aria-hidden="true" />
                  Payments
                </span>
                <ArrowRight className="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
              </Link>
              <Link
                to={`/contracts?vendorId=${encodeURIComponent(vendor._id)}`}
                onClick={onClose}
                className="flex min-h-10 items-center justify-between gap-1.5 rounded-xl border border-border bg-background px-3 text-xs font-semibold text-foreground transition-colors hover:border-brand/40 hover:bg-muted/50"
              >
                <span className="flex items-center gap-1.5">
                  <FileSignature className="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
                  Contracts
                </span>
                <ArrowRight className="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
              </Link>
              <Link
                to={`/supplier-agreements?vendorId=${encodeURIComponent(vendor._id)}`}
                onClick={onClose}
                className="flex min-h-10 items-center justify-between gap-1.5 rounded-xl border border-border bg-background px-3 text-xs font-semibold text-foreground transition-colors hover:border-brand/40 hover:bg-muted/50"
              >
                <span className="flex items-center gap-1.5">
                  <Handshake className="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
                  Agreements
                </span>
                <ArrowRight className="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
              </Link>
              <Link
                to={`/material-receipts?vendorId=${encodeURIComponent(vendor._id)}`}
                onClick={onClose}
                className="flex min-h-10 items-center justify-between gap-1.5 rounded-xl border border-border bg-background px-3 text-xs font-semibold text-foreground transition-colors hover:border-brand/40 hover:bg-muted/50"
              >
                <span className="flex items-center gap-1.5">
                  <Truck className="h-3.5 w-3.5 text-success" aria-hidden="true" />
                  Deliveries
                </span>
                <ArrowRight className="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
              </Link>
            </div>
            {!isGuest && !vendor.isDeleted && (
              <div className="flex flex-wrap gap-2 pt-1">
                <Link
                  to={`/payments?action=new&vendorId=${encodeURIComponent(vendor._id)}`}
                  onClick={onClose}
                  className="inline-flex min-h-9 items-center gap-1 rounded-lg bg-brand-soft px-3 text-xs font-semibold text-brand hover:opacity-85"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  Record payment
                </Link>
                <Link
                  to={`/material-receipts?action=new&vendorId=${encodeURIComponent(vendor._id)}`}
                  onClick={onClose}
                  className="inline-flex min-h-9 items-center gap-1 rounded-lg bg-muted px-3 text-xs font-medium text-foreground hover:bg-muted/70"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  Log delivery
                </Link>
              </div>
            )}
          </div>

          {vendor.notes && (
            <div>
              <h3 className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                Notes
              </h3>
              <p className="mt-1.5 whitespace-pre-wrap break-words rounded-xl bg-muted/40 p-3 text-sm text-foreground">
                {vendor.notes}
              </p>
            </div>
          )}

          <dl className="grid grid-cols-1 gap-3 border-t border-border pt-3 text-xs text-muted-foreground sm:grid-cols-2">
            <div>
              <dt>Created</dt>
              <dd className="mt-0.5 font-medium text-foreground">
                {new Date(vendor.createdAt).toLocaleString()}
              </dd>
            </div>
            <div>
              <dt>Last updated</dt>
              <dd className="mt-0.5 font-medium text-foreground">
                {new Date(vendor.updatedAt).toLocaleString()}
              </dd>
            </div>
          </dl>
        </div>
      )}
    </Dialog>
  );
}
