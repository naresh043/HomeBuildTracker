import { useCallback, useEffect, useRef, useState } from "react";
import { buildHealthCheckUrl } from "@/lib/pwa";

export type ReconnectResult =
  | "connected"
  | "offline"
  | "server-unreachable"
  | "online-unverified";

export function useOnlineStatus() {
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator === "undefined" ? true : navigator.onLine,
  );
  const [reconnected, setReconnected] = useState(false);
  const [isChecking, setIsChecking] = useState(false);
  const [lastCheckMessage, setLastCheckMessage] = useState<string | null>(null);

  const wasOfflineRef = useRef<boolean>(
    typeof navigator === "undefined" ? false : !navigator.onLine,
  );
  const reconnectTimerRef = useRef<number | null>(null);

  const clearReconnectTimer = useCallback(() => {
    if (reconnectTimerRef.current !== null) {
      window.clearTimeout(reconnectTimerRef.current);
      reconnectTimerRef.current = null;
    }
  }, []);

  const dismissReconnected = useCallback(() => {
    clearReconnectTimer();
    setReconnected(false);
  }, [clearReconnectTimer]);

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      setLastCheckMessage(null);
      if (wasOfflineRef.current) {
        wasOfflineRef.current = false;
        setReconnected(true);
        clearReconnectTimer();
        reconnectTimerRef.current = window.setTimeout(() => {
          setReconnected(false);
          reconnectTimerRef.current = null;
        }, 6000);
      }
    };

    const handleOffline = () => {
      wasOfflineRef.current = true;
      setIsOnline(false);
      setReconnected(false);
      clearReconnectTimer();
      setLastCheckMessage(null);
    };

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
      clearReconnectTimer();
    };
  }, [clearReconnectTimer]);

  const retryConnection = useCallback(async (): Promise<ReconnectResult> => {
    if (typeof navigator !== "undefined" && !navigator.onLine) {
      wasOfflineRef.current = true;
      setIsOnline(false);
      setLastCheckMessage("Your device is still offline. Check Wi-Fi or mobile data and try again.");
      return "offline";
    }

    setIsChecking(true);
    setLastCheckMessage(null);

    const healthUrl = buildHealthCheckUrl(import.meta.env.VITE_API_URL);
    if (!healthUrl) {
      setIsOnline(true);
      setIsChecking(false);
      setLastCheckMessage("Network reports online, but API health URL is not configured.");
      return "online-unverified";
    }

    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 5000);

    try {
      const response = await fetch(healthUrl, {
        method: "GET",
        cache: "no-store",
        signal: controller.signal,
      });

      if (response.ok) {
        const cameBackFromOffline = wasOfflineRef.current;
        wasOfflineRef.current = false;
        setIsOnline(true);
        if (cameBackFromOffline) {
          setReconnected(true);
          clearReconnectTimer();
          reconnectTimerRef.current = window.setTimeout(() => {
            setReconnected(false);
            reconnectTimerRef.current = null;
          }, 6000);
        }
        return "connected";
      }

      setIsOnline(true);
      setLastCheckMessage(
        "Your device appears online, but the backend server returned an error.",
      );
      return "server-unreachable";
    } catch {
      if (typeof navigator !== "undefined" && !navigator.onLine) {
        wasOfflineRef.current = true;
        setIsOnline(false);
        setLastCheckMessage("Still offline — unable to reach the server.");
        return "offline";
      }
      setLastCheckMessage(
        "Your device reports online, but the backend server could not be reached right now.",
      );
      return "server-unreachable";
    } finally {
      window.clearTimeout(timeoutId);
      setIsChecking(false);
    }
  }, [clearReconnectTimer]);

  return {
    isOnline,
    reconnected,
    isChecking,
    lastCheckMessage,
    retryConnection,
    dismissReconnected,
  };
}
