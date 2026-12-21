import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useRegisterSW } from "virtual:pwa-register/react";

import { useOnlineStatus } from "@/hooks/useOnlineStatus";
import {
  isIosSafariDevice,
  isStandaloneDisplayMode,
  type BeforeInstallPromptEvent,
  type SwLifecycleStatus,
} from "@/lib/pwa";
import {
  PwaContext,
  type InstallPromptOutcome,
  type PwaContextValue,
  type UpdateCheckOutcome,
} from "./pwa-context";

const UPDATE_CHECK_INTERVAL_MS = 60 * 60 * 1000;

function deriveRegistrationStatus(
  registration: ServiceWorkerRegistration,
): SwLifecycleStatus {
  if (registration.waiting) return "waiting";
  if (registration.installing) return "installing";
  if (registration.active) {
    return typeof navigator !== "undefined" && navigator.serviceWorker.controller
      ? "active"
      : "registered";
  }
  return "registered";
}

export function PwaProvider({ children }: { children: ReactNode }) {
  const network = useOnlineStatus();

  const swSupported =
    typeof navigator !== "undefined" && "serviceWorker" in navigator;
  const isProdBuild = import.meta.env.PROD;

  const [swStatus, setSwStatus] = useState<SwLifecycleStatus>(() => {
    if (!swSupported) return "unsupported";
    if (!isProdBuild) return "disabled-in-dev";
    return "registering";
  });
  const [swScope, setSwScope] = useState<string | null>(null);
  const [swError, setSwError] = useState<string | null>(null);
  const [isUpdating, setIsUpdating] = useState(false);
  const [isCheckingUpdates, setIsCheckingUpdates] = useState(false);
  const [lastUpdateCheckAt, setLastUpdateCheckAt] = useState<number | null>(
    null,
  );
  const [isStandalone, setIsStandalone] = useState<boolean>(() =>
    isStandaloneDisplayMode(),
  );
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [justInstalled, setJustInstalled] = useState(false);

  const isIosSafari = useMemo(() => isIosSafariDevice(), []);
  const registrationRef = useRef<ServiceWorkerRegistration | null>(null);
  const updatingRef = useRef(false);
  const updateTimerRef = useRef<number | null>(null);

  const {
    offlineReady: [offlineReady, setOfflineReady],
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW({
    immediate: isProdBuild && swSupported,
    onRegisteredSW(_swScriptUrl, registration) {
      if (!registration) return;
      registrationRef.current = registration;
      setSwScope(registration.scope);
      setSwError(null);
      setSwStatus(deriveRegistrationStatus(registration));

      if (registration.waiting) {
        setNeedRefresh(true);
      }

      if (updateTimerRef.current !== null) {
        window.clearInterval(updateTimerRef.current);
      }
      updateTimerRef.current = window.setInterval(() => {
        if (typeof navigator !== "undefined" && !navigator.onLine) return;
        if (registration.installing) return;
        void registration.update().catch(() => {
          // Ignore transient offline/background update check errors.
        });
      }, UPDATE_CHECK_INTERVAL_MS);
    },
    onRegisterError(error) {
      setSwStatus("error");
      setSwError(
        error instanceof Error
          ? error.message
          : "Service worker registration failed",
      );
    },
    onNeedRefresh() {
      setSwStatus("waiting");
    },
    onOfflineReady() {
      setSwStatus((current) =>
        current === "waiting" ? current : "active",
      );
    },
  });

  // Track controller changes and existing SW registration lifecycle cleanly
  useEffect(() => {
    if (!swSupported || !isProdBuild) return;

    const handleControllerChange = () => {
      const reg = registrationRef.current;
      if (reg) {
        setSwStatus(deriveRegistrationStatus(reg));
      } else {
        setSwStatus("active");
      }
    };

    navigator.serviceWorker.addEventListener(
      "controllerchange",
      handleControllerChange,
    );

    return () => {
      navigator.serviceWorker.removeEventListener(
        "controllerchange",
        handleControllerChange,
      );
      if (updateTimerRef.current !== null) {
        window.clearInterval(updateTimerRef.current);
        updateTimerRef.current = null;
      }
    };
  }, [isProdBuild, swSupported]);

  // Watch standalone display mode changes
  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
      return;
    }

    const mediaQuery = window.matchMedia("(display-mode: standalone)");
    const handleChange = () => {
      setIsStandalone(isStandaloneDisplayMode());
    };

    mediaQuery.addEventListener("change", handleChange);
    return () => {
      mediaQuery.removeEventListener("change", handleChange);
    };
  }, []);

  // Capture beforeinstallprompt and appinstalled events
  useEffect(() => {
    const handleBeforeInstallPrompt = (event: Event) => {
      event.preventDefault();
      setDeferredPrompt(event as BeforeInstallPromptEvent);
    };

    const handleAppInstalled = () => {
      setDeferredPrompt(null);
      setIsStandalone(true);
      setJustInstalled(true);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    window.addEventListener("appinstalled", handleAppInstalled);
    return () => {
      window.removeEventListener(
        "beforeinstallprompt",
        handleBeforeInstallPrompt,
      );
      window.removeEventListener("appinstalled", handleAppInstalled);
    };
  }, []);

  const dismissOfflineReady = useCallback(() => {
    setOfflineReady(false);
  }, [setOfflineReady]);

  const dismissUpdate = useCallback(() => {
    setNeedRefresh(false);
  }, [setNeedRefresh]);

  const dismissJustInstalled = useCallback(() => {
    setJustInstalled(false);
  }, []);

  const applyUpdate = useCallback(async () => {
    if (updatingRef.current) return;
    updatingRef.current = true;
    setIsUpdating(true);
    try {
      await updateServiceWorker(true);
    } catch {
      updatingRef.current = false;
      setIsUpdating(false);
      setSwError("Could not apply update. Please refresh the page manually.");
    }
  }, [updateServiceWorker]);

  const checkForUpdates = useCallback(async (): Promise<UpdateCheckOutcome> => {
    if (!swSupported || !isProdBuild) {
      return "unavailable";
    }
    setIsCheckingUpdates(true);
    setSwError(null);
    try {
      const registration =
        registrationRef.current ??
        (await navigator.serviceWorker.getRegistration());
      if (!registration) {
        setSwStatus("registering");
        return "unavailable";
      }

      registrationRef.current = registration;
      setSwScope(registration.scope);

      await registration.update();
      setLastUpdateCheckAt(Date.now());

      if (registration.waiting) {
        setSwStatus("waiting");
        setNeedRefresh(true);
        return "update-available";
      }

      if (registration.installing) {
        setSwStatus("installing");
        await new Promise<void>((resolve) => {
          const worker = registration.installing;
          if (!worker) {
            resolve();
            return;
          }
          const handleState = () => {
            if (worker.state === "installed" || worker.state === "redundant") {
              worker.removeEventListener("statechange", handleState);
              resolve();
            }
          };
          worker.addEventListener("statechange", handleState);
          window.setTimeout(() => {
            worker.removeEventListener("statechange", handleState);
            resolve();
          }, 8000);
        });
        if (registration.waiting) {
          setSwStatus("waiting");
          setNeedRefresh(true);
          return "update-available";
        }
      }

      setSwStatus(deriveRegistrationStatus(registration));
      return "up-to-date";
    } catch (error) {
      setSwError(
        error instanceof Error ? error.message : "Update check failed",
      );
      return "error";
    } finally {
      setIsCheckingUpdates(false);
    }
  }, [isProdBuild, setNeedRefresh, swSupported]);

  const promptInstall = useCallback(async (): Promise<InstallPromptOutcome> => {
    if (!deferredPrompt || isStandalone) {
      return "unavailable";
    }

    try {
      await deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      setDeferredPrompt(null);
      if (outcome === "accepted") {
        setJustInstalled(true);
        return "accepted";
      }
      return "dismissed";
    } catch {
      setDeferredPrompt(null);
      return "unavailable";
    }
  }, [deferredPrompt, isStandalone]);

  const value = useMemo<PwaContextValue>(
    () => ({
      isOnline: network.isOnline,
      reconnected: network.reconnected,
      isCheckingConnection: network.isChecking,
      connectionCheckMessage: network.lastCheckMessage,
      retryConnection: network.retryConnection,
      dismissReconnected: network.dismissReconnected,
      swSupported,
      swStatus,
      swScope,
      swError,
      offlineReady,
      needRefresh,
      isUpdating,
      isCheckingUpdates,
      lastUpdateCheckAt,
      dismissOfflineReady,
      dismissUpdate,
      applyUpdate,
      checkForUpdates,
      isStandalone,
      isIosSafari,
      installPromptAvailable: Boolean(deferredPrompt) && !isStandalone,
      justInstalled,
      dismissJustInstalled,
      promptInstall,
    }),
    [
      network.isOnline,
      network.reconnected,
      network.isChecking,
      network.lastCheckMessage,
      network.retryConnection,
      network.dismissReconnected,
      swSupported,
      swStatus,
      swScope,
      swError,
      offlineReady,
      needRefresh,
      isUpdating,
      isCheckingUpdates,
      lastUpdateCheckAt,
      dismissOfflineReady,
      dismissUpdate,
      applyUpdate,
      checkForUpdates,
      isStandalone,
      isIosSafari,
      deferredPrompt,
      justInstalled,
      dismissJustInstalled,
      promptInstall,
    ],
  );

  return <PwaContext.Provider value={value}>{children}</PwaContext.Provider>;
}
