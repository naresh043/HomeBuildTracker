import {
  BrickWall,
  Droplets,
  HardHat,
  House,
  Package,
  Paintbrush,
  Pencil,
  RotateCcw,
  Settings2,
  Trash2,
  TreePine,
  Truck,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { Link } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { useIsGuest } from "@/features/auth/useIsGuest";
import type { Material } from "@/features/materials/material.types";
import { getMaterialUnitLabel } from "@/features/materials/material.utils";
import { cn } from "@/lib/utils";

interface MaterialCardProps {
  material: Material;
  onSelect?: (material: Material) => void;
  onCategoryClick?: (category: string) => void;
  onEdit?: (material: Material) => void;
  onDelete?: (material: Material) => void;
  onRestore?: (material: Material) => void;
}

interface MaterialCategoryStyle {
  icon: LucideIcon;
  iconWrapperClassName: string;
  iconClassName: string;
  accentClassName: string;
}

const DEFAULT_CATEGORY_STYLE: MaterialCategoryStyle = {
  icon: Package,
  iconWrapperClassName: "bg-muted",
  iconClassName: "text-muted-foreground",
  accentClassName: "border-l-gold",
};

const MATERIAL_CATEGORY_STYLES: Record<string, MaterialCategoryStyle> = {
  "building materials": {
    icon: BrickWall,
    iconWrapperClassName: "bg-amber-500/10",
    iconClassName: "text-amber-700",
    accentClassName: "border-l-amber-500",
  },
  "construction material": {
    icon: HardHat,
    iconWrapperClassName: "bg-orange-500/10",
    iconClassName: "text-orange-600",
    accentClassName: "border-l-orange-500",
  },
  electrical: {
    icon: Zap,
    iconWrapperClassName: "bg-yellow-500/10",
    iconClassName: "text-yellow-600",
    accentClassName: "border-l-yellow-500",
  },
  paint: {
    icon: Paintbrush,
    iconWrapperClassName: "bg-pink-500/10",
    iconClassName: "text-pink-600",
    accentClassName: "border-l-pink-500",
  },
  plumbing: {
    icon: Droplets,
    iconWrapperClassName: "bg-sky-500/10",
    iconClassName: "text-sky-600",
    accentClassName: "border-l-sky-500",
  },
  roofing: {
    icon: House,
    iconWrapperClassName: "bg-emerald-500/10",
    iconClassName: "text-emerald-600",
    accentClassName: "border-l-emerald-500",
  },
  steel: {
    icon: Settings2,
    iconWrapperClassName: "bg-gold-soft",
    iconClassName: "text-gold-foreground",
    accentClassName: "border-l-gold",
  },
  wood: {
    icon: TreePine,
    iconWrapperClassName: "bg-green-500/10",
    iconClassName: "text-green-700",
    accentClassName: "border-l-green-600",
  },
};

const getCategoryStyle = (category: string): MaterialCategoryStyle => {
  return (
    MATERIAL_CATEGORY_STYLES[category.trim().toLowerCase()] ??
    DEFAULT_CATEGORY_STYLE
  );
};

export default function MaterialCard({
  material,
  onSelect,
  onCategoryClick,
  onEdit,
  onDelete,
  onRestore,
}: MaterialCardProps) {
  const isGuest = useIsGuest();
  const isDeleted = material.isDeleted;
  const categoryStyle = getCategoryStyle(material.category);
  const CategoryIcon = categoryStyle.icon;

  return (
    <article
      className={cn(
        "flex h-full flex-col rounded-2xl border border-border border-l-4 bg-card p-4 shadow-card transition-all duration-150 hover:-translate-y-0.5 hover:shadow-card-hover sm:p-5",
        categoryStyle.accentClassName,
        isDeleted && "opacity-75",
        onSelect && "cursor-pointer",
      )}
      onClick={onSelect ? () => onSelect(material) : undefined}
      onKeyDown={(event) => {
        if (onSelect && (event.key === "Enter" || event.key === " ")) {
          if (event.target !== event.currentTarget) return;
          event.preventDefault();
          onSelect(material);
        }
      }}
      tabIndex={onSelect ? 0 : undefined}
      role={onSelect ? "button" : undefined}
    >
      <div className="flex min-w-0 flex-wrap items-start justify-between gap-2.5 min-[460px]:flex-nowrap sm:gap-3">
        <div className="flex min-w-0 flex-1 items-start gap-3">
          <div
            className={cn(
              "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl",
              categoryStyle.iconWrapperClassName,
            )}
          >
            <CategoryIcon
              className={cn("h-5 w-5", categoryStyle.iconClassName)}
              aria-hidden="true"
            />
          </div>

          <div className="min-w-0 flex-1">
            <h3 className="line-clamp-2 break-words text-base font-semibold leading-snug text-foreground">
              {material.name}
            </h3>
            {onCategoryClick ? (
              <button
                type="button"
                onClick={(event) => {
                  event.stopPropagation();
                  onCategoryClick(material.category);
                }}
                className="mt-0.5 break-words text-left text-xs font-medium text-brand hover:underline sm:text-sm"
              >
                {material.category}
              </button>
            ) : (
              <p className="mt-0.5 break-words text-xs font-medium text-muted-foreground sm:text-sm">
                {material.category}
              </p>
            )}
          </div>
        </div>

        <Badge variant={isDeleted ? "danger" : "success"} className="shrink-0">
          {isDeleted ? "Deleted" : "Active"}
        </Badge>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border/70 bg-muted/35 px-3.5 py-2.5">
        <span className="text-xs font-medium text-muted-foreground">Default unit</span>
        <span className="text-sm font-semibold text-foreground">
          {getMaterialUnitLabel(material.defaultUnit)}
        </span>
      </div>

      <div className="mt-auto pt-4">
        <div className="flex flex-wrap items-center justify-end gap-2 border-t border-border pt-3">
          <Link
            to={`/material-receipts?materialId=${encodeURIComponent(material._id)}`}
            onClick={(event) => event.stopPropagation()}
            className="inline-flex min-h-10 w-full items-center justify-center gap-1.5 rounded-xl border border-border bg-background px-3 text-xs font-medium text-foreground transition-colors hover:bg-muted min-[380px]:w-auto sm:min-h-9"
          >
            <Truck className="h-3.5 w-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
            Deliveries
          </Link>
          {!isGuest && (
            isDeleted ? (
              <button
                type="button"
                onClick={(event) => {
                  event.stopPropagation();
                  onRestore?.(material);
                }}
                disabled={!onRestore}
                className="inline-flex min-h-10 flex-1 items-center justify-center gap-1.5 rounded-xl border border-emerald-200 bg-success-soft/60 px-4 text-xs font-semibold text-success-foreground transition-colors hover:bg-success-soft disabled:opacity-50 sm:min-h-9"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Restore
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={(event) => {
                    event.stopPropagation();
                    onEdit?.(material);
                  }}
                  disabled={!onEdit}
                  className="inline-flex min-h-10 flex-1 items-center justify-center gap-1.5 rounded-xl border border-border bg-background px-3 text-xs font-medium text-foreground transition-colors hover:bg-muted disabled:opacity-50 sm:min-h-9"
                >
                  <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                  Edit
                </button>
                <button
                  type="button"
                  onClick={(event) => {
                    event.stopPropagation();
                    onDelete?.(material);
                  }}
                  disabled={!onDelete}
                  className="inline-flex min-h-10 flex-1 items-center justify-center gap-1.5 rounded-xl border border-destructive/20 bg-destructive-soft/60 px-3 text-xs font-medium text-destructive transition-colors hover:bg-destructive-soft disabled:opacity-50 sm:min-h-9"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Delete
                </button>
              </>
            )
          )}
        </div>
      </div>
    </article>
  );
}
