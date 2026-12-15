import { useEffect, useState } from "react";
import { MotionConfig } from "motion/react";

import AppRoutes from "@/routes/AppRoutes";
import { initializeAuth } from "@/features/auth/authSlice";
import { loadUiPreferences } from "@/lib/preferences";
import { useAppDispatch } from "@/store/hooks";

function App() {
  const dispatch = useAppDispatch();
  const [compactAnimations, setCompactAnimations] = useState(
    () => loadUiPreferences().compactAnimations,
  );

  useEffect(() => {
    void dispatch(initializeAuth());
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
      <AppRoutes />
    </MotionConfig>
  );
}

export default App;
