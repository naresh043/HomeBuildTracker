import { selectIsGuest } from "./auth.selectors";
import { useAppSelector } from "@/store/hooks";

export const useIsGuest = (): boolean => useAppSelector(selectIsGuest);
