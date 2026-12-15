import VendorCard from "./VendorCard";
import type { Vendor } from "@/features/vendors/vendor.types";
import { MotionCardItem, MotionGrid } from "@/lib/motion";

interface VendorListProps {
  vendors: Vendor[];
  onDetails?: (vendor: Vendor) => void;
  onEdit: (vendor: Vendor) => void;
  onDelete: (vendor: Vendor) => void;
  onRestore: (vendor: Vendor) => void;
}

export default function VendorList({
  vendors,
  onDetails,
  onEdit,
  onDelete,
  onRestore,
}: VendorListProps) {
  if (vendors.length === 0) return null;

  return (
    <MotionGrid className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
      {vendors.map((vendor) => (
        <MotionCardItem key={vendor._id}>
          <VendorCard
            vendor={vendor}
            onDetails={onDetails}
            onEdit={onEdit}
            onDelete={onDelete}
            onRestore={onRestore}
          />
        </MotionCardItem>
      ))}
    </MotionGrid>
  );
}
