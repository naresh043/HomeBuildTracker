import { useEffect, useState } from "react";
import { MotionConfig } from "motion/react";
import { useLocation } from "react-router-dom";
import { toast } from "sonner";

import AppRoutes from "@/routes/AppRoutes";
import { PwaProvider } from "@/components/pwa/PwaContext";
import { PwaStatusDock } from "@/components/pwa/PwaStatusDock";
import { initializeAuth, resetAuthState } from "@/features/auth/authSlice";
import { loadUiPreferences } from "@/lib/preferences";
import { queryClient } from "@/lib/queryClient";
import { useAppDispatch } from "@/store/hooks";

const APP_SHELL_PREFIXES = [
  "/dashboard",
  "/house",
  "/payments",
  "/materials",
  "/material-receipts",
  "/receipts",
  "/vendors",
  "/expenses",
  "/contracts",
  "/supplier-agreements",
  "/construction",
  "/settings",
];

function App() {
  const dispatch = useAppDispatch();
  const { pathname } = useLocation();
  const [compactAnimations, setCompactAnimations] = useState(
    () => loadUiPreferences().compactAnimations,
  );

  const hasBottomNav = APP_SHELL_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );

  useEffect(() => {
    void dispatch(initializeAuth());
  }, [dispatch]);

  useEffect(() => {
    const handleAuthExpired = () => {
      dispatch(resetAuthState());
      queryClient.clear();
      toast.info("Your session has expired. Please sign in again.");
    };
    window.addEventListener("hbt-auth-expired", handleAuthExpired);
    return () => {
      window.removeEventListener("hbt-auth-expired", handleAuthExpired);
    };
  }, [dispatch]);

  useEffect(() => {
    const handlePrefChange = () => {
      setCompactAnimations(loadUiPreferences().compactAnimations);
    };
    window.addEventListener("hbt-preferences-changed", handlePrefChange);
    return () => {
      window.removeEventListener("hbt-preferences-changed", handlePrefChange);
    };
  }, []);

  return (
    <MotionConfig reducedMotion={compactAnimations ? "always" : "user"}>
      <PwaProvider>
        <AppRoutes />
        <PwaStatusDock hasBottomNav={hasBottomNav} />
      </PwaProvider>
    </MotionConfig>
  );
}

export default App;
