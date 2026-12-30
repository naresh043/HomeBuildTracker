import {
  ArrowRight,
  Package,
  Pencil,
  Plus,
  RotateCcw,
  Trash2,
  Truck,
} from "lucide-react";
import { Link } from "react-router-dom";

import { Badge } from "@/components/ui/badge";
import { Dialog } from "@/components/ui/dialog";
import { useIsGuest } from "@/features/auth/useIsGuest";
import type { Material } from "@/features/materials/material.types";
import { getMaterialUnitLabel } from "@/features/materials/material.utils";

interface MaterialDetailsDialogProps {
  material: Material | null;
  onClose: () => void;
  onEdit: (material: Material) => void;
  onDelete: (material: Material) => void;
  onRestore: (material: Material) => void;
}

export default function MaterialDetailsDialog({
  material,
  onClose,
  onEdit,
  onDelete,
  onRestore,
}: MaterialDetailsDialogProps) {
  const isGuest = useIsGuest();

  return (
    <Dialog
      open={Boolean(material)}
      onClose={onClose}
      title={material?.name ?? "Material details"}
      description={material ? `${material.category} · Catalog item` : undefined}
      titleId="material-details-title"
      size="md"
      footer={
        material && !isGuest ? (
          material.isDeleted ? (
            <button
              type="button"
              onClick={() => {
                onClose();
                onRestore(material);
              }}
              className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-xl bg-success px-4 text-sm font-semibold text-white transition-opacity hover:opacity-90"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Restore material
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onDelete(material);
                }}
                className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-xl border border-destructive/30 bg-destructive-soft/70 px-4 text-sm font-medium text-destructive transition-colors hover:bg-destructive-soft"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
                Delete
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onEdit(material);
                }}
                className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground transition-colors hover:bg-tertiary"
              >
                <Pencil className="h-4 w-4" aria-hidden="true" />
                Edit material
              </button>
            </>
          )
        ) : undefined
      }
    >
      {material && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant={material.isDeleted ? "danger" : "success"}>
              {material.isDeleted ? "Deleted" : "Active"}
            </Badge>
            <Badge variant="neutral" icon={<Package className="h-3 w-3" aria-hidden="true" />}>
              {material.category}
            </Badge>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-border bg-muted/25 p-3">
              <p className="text-xs font-medium text-muted-foreground">Default unit</p>
              <p className="mt-1 text-sm font-semibold text-foreground">
                {getMaterialUnitLabel(material.defaultUnit)}
              </p>
            </div>
            <div className="rounded-xl border border-border bg-muted/25 p-3">
              <p className="text-xs font-medium text-muted-foreground">Category</p>
              <p className="mt-1 text-sm font-semibold text-foreground">
                {material.category}
              </p>
            </div>
          </div>

          <div className="space-y-2 border-t border-border pt-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Site deliveries
            </p>
            <div className="flex flex-wrap gap-2">
              <Link
                to={`/material-receipts?materialId=${encodeURIComponent(material._id)}`}
                onClick={onClose}
                className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-border bg-background px-3.5 text-xs font-semibold text-foreground transition-colors hover:border-brand/40 hover:bg-muted/60"
              >
                <Truck className="h-4 w-4 text-brand" aria-hidden="true" />
                View deliveries
                <ArrowRight className="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
              </Link>
              {!isGuest && !material.isDeleted && (
                <Link
                  to={`/material-receipts?action=new&materialId=${encodeURIComponent(material._id)}`}
                  onClick={onClose}
                  className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-brand-soft px-3.5 text-xs font-semibold text-brand transition-opacity hover:opacity-85"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  Log delivery
                </Link>
              )}
            </div>
          </div>
        </div>
      )}
    </Dialog>
  );
}
