import { CheckCircle2, RefreshCw, Wifi, WifiOff, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { usePwa } from "./pwa-context";

export function PwaStatusDock({ hasBottomNav }: { hasBottomNav: boolean }) {
  const {
    isOnline,
    reconnected,
    isCheckingConnection,
    connectionCheckMessage,
    retryConnection,
    dismissReconnected,
    needRefresh,
    offlineReady,
    isUpdating,
    applyUpdate,
    dismissUpdate,
    dismissOfflineReady,
    justInstalled,
    dismissJustInstalled,
  } = usePwa();

  // Avoid stacking transient notices on top of higher-priority offline/update banners on compact mobile screens
  const showReconnected = isOnline && reconnected && !needRefresh;
  const showOfflineReady = offlineReady && !needRefresh && isOnline;
  const showJustInstalled = justInstalled && !needRefresh && isOnline;

  const hasVisibleBanner =
    !isOnline ||
    showReconnected ||
    needRefresh ||
    showOfflineReady ||
    showJustInstalled;

  if (!hasVisibleBanner) return null;

  const positionClass = hasBottomNav
    ? "bottom-[calc(var(--mobile-nav-height)+var(--safe-area-bottom)+0.75rem)] lg:bottom-5"
    : "bottom-[calc(var(--safe-area-bottom)+0.75rem)] sm:bottom-5";

  return (
    <div
      className={`pointer-events-none fixed inset-x-3 z-[38] flex flex-col gap-2.5 sm:left-auto sm:right-5 sm:w-full sm:max-w-md ${positionClass}`}
    >
      {/* Offline banner */}
      {!isOnline && (
        <div
          role="status"
          aria-live="polite"
          className="pointer-events-auto rounded-2xl border border-warning/40 bg-card p-4 text-foreground shadow-dialog"
        >
          <div className="flex items-start gap-3">
            <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-warning-soft text-warning-foreground">
              <WifiOff className="h-4 w-4" aria-hidden="true" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-foreground">
                You&apos;re offline
              </p>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                Cached interface shell screens can still open, but live
                construction and financial records require an internet
                connection. Changes are not queued offline.
              </p>
              {connectionCheckMessage && (
                <p className="mt-2 rounded-lg bg-warning-soft px-2.5 py-1.5 text-xs font-medium text-warning-foreground">
                  {connectionCheckMessage}
                </p>
              )}
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={isCheckingConnection}
                  onClick={() => void retryConnection()}
                >
                  <RefreshCw
                    className={`h-3.5 w-3.5 ${isCheckingConnection ? "animate-spin" : ""}`}
                    aria-hidden="true"
                  />
                  {isCheckingConnection ? "Checking…" : "Retry connection"}
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Reconnected notice */}
      {showReconnected && (
        <div
          role="status"
          aria-live="polite"
          className="pointer-events-auto flex items-center justify-between gap-3 rounded-2xl border border-success/35 bg-card p-3.5 text-foreground shadow-dialog"
        >
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-success-soft text-success-foreground">
              <Wifi className="h-4 w-4" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-foreground">
                Back online
              </p>
              <p className="text-xs text-muted-foreground">
                Connection restored. Refresh views if you need the latest data.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={dismissReconnected}
            aria-label="Dismiss back online notification"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      )}

      {/* Update waiting banner */}
      {needRefresh && (
        <div
          role="status"
          aria-live="polite"
          className="pointer-events-auto rounded-2xl border border-primary/35 bg-card p-4 text-foreground shadow-dialog"
        >
          <div className="flex items-start gap-3">
            <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand">
              <RefreshCw
                className={`h-4 w-4 ${isUpdating ? "animate-spin" : ""}`}
                aria-hidden="true"
              />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-foreground">
                Update available
              </p>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                A newer version of HomeBuild Tracker is ready. Update once you
                finish any edits or uploads so nothing is interrupted.
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <Button
                  type="button"
                  size="sm"
                  disabled={isUpdating}
                  onClick={() => void applyUpdate()}
                >
                  {isUpdating ? "Updating…" : "Update now"}
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  disabled={isUpdating}
                  onClick={dismissUpdate}
                >
                  Later
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* First-install offline shell ready notice */}
      {showOfflineReady && (
        <div
          role="status"
          aria-live="polite"
          className="pointer-events-auto flex items-start justify-between gap-3 rounded-2xl border border-border bg-card p-3.5 text-foreground shadow-dialog"
        >
          <div className="flex min-w-0 items-start gap-2.5">
            <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand">
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-foreground">
                App shell cached
              </p>
              <p className="text-xs leading-relaxed text-muted-foreground">
                Static app files are ready for faster launch. Live financial
                data always requires a network connection.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={dismissOfflineReady}
            aria-label="Dismiss offline shell ready notice"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      )}

      {/* App installed confirmation */}
      {showJustInstalled && (
        <div
          role="status"
          aria-live="polite"
          className="pointer-events-auto flex items-center justify-between gap-3 rounded-2xl border border-success/35 bg-card p-3.5 text-foreground shadow-dialog"
        >
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-success-soft text-success-foreground">
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            </span>
            <p className="text-sm font-semibold text-foreground">
              App installed on this device
            </p>
          </div>
          <button
            type="button"
            onClick={dismissJustInstalled}
            aria-label="Dismiss installed confirmation"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}
