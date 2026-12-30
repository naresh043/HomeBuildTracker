import MaterialCard from "./MaterialCard";
import type { Material } from "@/features/materials/material.types";
import { MotionCardItem, MotionGrid } from "@/lib/motion";

interface MaterialListProps {
  materials: Material[];
  onSelect?: (material: Material) => void;
  onCategoryClick?: (category: string) => void;
  onEdit?: (material: Material) => void;
  onDelete?: (material: Material) => void;
  onRestore?: (material: Material) => void;
}

export default function MaterialList({
  materials,
  onSelect,
  onCategoryClick,
  onEdit,
  onDelete,
  onRestore,
}: MaterialListProps) {
  if (materials.length === 0) return null;

  return (
    <MotionGrid className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
      {materials.map((material) => (
        <MotionCardItem key={material._id}>
          <MaterialCard
            material={material}
            onSelect={onSelect}
            onCategoryClick={onCategoryClick}
            onEdit={onEdit}
            onDelete={onDelete}
            onRestore={onRestore}
          />
        </MotionCardItem>
      ))}
    </MotionGrid>
  );
}
