import { createContext, useContext } from "react";
import type { SwLifecycleStatus } from "@/lib/pwa";
import type { ReconnectResult } from "@/hooks/useOnlineStatus";

export type UpdateCheckOutcome =
  | "update-available"
  | "up-to-date"
  | "unavailable"
  | "error";

export type InstallPromptOutcome = "accepted" | "dismissed" | "unavailable";

export interface PwaContextValue {
  // Network
  isOnline: boolean;
  reconnected: boolean;
  isCheckingConnection: boolean;
  connectionCheckMessage: string | null;
  retryConnection: () => Promise<ReconnectResult>;
  dismissReconnected: () => void;

  // Service worker lifecycle
  swSupported: boolean;
  swStatus: SwLifecycleStatus;
  swScope: string | null;
  swError: string | null;
  offlineReady: boolean;
  needRefresh: boolean;
  isUpdating: boolean;
  isCheckingUpdates: boolean;
  lastUpdateCheckAt: number | null;
  dismissOfflineReady: () => void;
  dismissUpdate: () => void;
  applyUpdate: () => Promise<void>;
  checkForUpdates: () => Promise<UpdateCheckOutcome>;

  // Installation
  isStandalone: boolean;
  isIosSafari: boolean;
  installPromptAvailable: boolean;
  justInstalled: boolean;
  dismissJustInstalled: () => void;
  promptInstall: () => Promise<InstallPromptOutcome>;
}

export const PwaContext = createContext<PwaContextValue | null>(null);

export function usePwa(): PwaContextValue {
  const ctx = useContext(PwaContext);
  if (!ctx) {
    throw new Error("usePwa must be used within a PwaProvider");
  }
  return ctx;
}
