import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link, useNavigate } from "react-router-dom";
import {
  Activity,
  ArrowRight,
  CheckCircle2,
  Download,
  Home,
  Layers,
  LogOut,
  Monitor,
  RefreshCw,
  Settings,
  ShieldCheck,
  Sliders,
  Sparkles,
  Wifi,
  WifiOff,
} from "lucide-react";
import { toast } from "sonner";
import apiClient from "@/api/client";
import { API_ENDPOINTS } from "@/api/endpoints";
import { usePwa } from "@/components/pwa/pwa-context";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { CopyButton } from "@/components/ui/copy-button";
import { PageHeader } from "@/components/ui/page-header";
import { logout } from "@/features/auth/authSlice";
import { selectIsGuest } from "@/features/auth/auth.selectors";
import { useHouseQuery } from "@/features/house/house.queries";
import { useStagesQuery } from "@/features/stages/stage.queries";
import { MotionPage, MotionSection } from "@/lib/motion";
import {
  loadUiPreferences,
  saveUiPreferences,
  type UiPreferences,
} from "@/lib/preferences";
import {
  PWA_MANIFEST_PATH,
  validateManifestPayload,
  type ManifestValidationResult,
} from "@/lib/pwa";
import { queryClient } from "@/lib/queryClient";
import { useAppDispatch, useAppSelector } from "@/store/hooks";

interface HealthResponse {
  success: boolean;
  message: string;
}

const SW_STATUS_META = {
  unsupported: { label: "Unsupported", variant: "neutral" as const },
  "disabled-in-dev": { label: "Disabled in dev", variant: "neutral" as const },
  registering: { label: "Registering…", variant: "warning" as const },
  registered: { label: "Registered (reload needed)", variant: "warning" as const },
  active: { label: "Active & controlling", variant: "success" as const },
  installing: { label: "Installing…", variant: "warning" as const },
  waiting: { label: "Update waiting", variant: "warning" as const },
  error: { label: "Registration failed", variant: "danger" as const },
};

export default function SettingsPage() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { isLoading: authLoading } = useAppSelector((state) => state.auth);
  const isGuest = useAppSelector(selectIsGuest);

  const handleGuestExit = async () => {
    try {
      await dispatch(logout()).unwrap();
    } finally {
      queryClient.clear();
      toast.success("Exited guest mode");
      navigate("/login", { replace: true });
    }
  };

  if (isGuest) {
    return (
      <MotionPage className="mx-auto w-full max-w-7xl space-y-5 px-3 py-4 sm:space-y-6 sm:px-6 sm:py-6 lg:px-8">
        <PageHeader
          title="Settings"
          description="Administrative settings are unavailable in read-only Guest Mode."
          icon={Settings}
        />
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gold-soft text-gold-foreground">
                <ShieldCheck className="h-4 w-4 text-primary" aria-hidden="true" />
              </span>
              <div>
                <CardTitle>Guest Mode Restriction</CardTitle>
                <CardDescription>
                  Read-only demo sessions cannot access administrative settings or system configuration.
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-muted-foreground">
              Sign in with an owner account to manage workspace settings and diagnostics.
            </p>
            <Button
              type="button"
              disabled={authLoading}
              onClick={() => void handleGuestExit()}
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              Exit Guest Mode
            </Button>
          </CardContent>
        </Card>
      </MotionPage>
    );
  }

  return <OwnerSettingsContent />;
}

function OwnerSettingsContent() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const pwa = usePwa();
  const { user, isLoading: authLoading } = useAppSelector((state) => state.auth);
  const [preferences, setPreferences] = useState<UiPreferences>(() =>
    loadUiPreferences(),
  );

  const houseQuery = useHouseQuery();
  const stagesQuery = useStagesQuery(false);
  const healthQuery = useQuery({
    queryKey: ["system", "health"],
    queryFn: async () => {
      const response = await apiClient.get<HealthResponse>(
        API_ENDPOINTS.health,
      );
      return response.data;
    },
    retry: false,
  });

  const manifestQuery = useQuery<ManifestValidationResult>({
    queryKey: ["system", "pwa-manifest"],
    queryFn: async () => {
      const response = await fetch(PWA_MANIFEST_PATH, { cache: "no-store" });
      if (!response.ok) {
        return {
          valid: false,
          issues: [`HTTP ${response.status}`],
          iconCount: 0,
          hasMaskable: false,
        };
      }
      const raw: unknown = await response.json();
      return validateManifestPayload(raw);
    },
    retry: false,
    staleTime: 60_000,
  });

  const updatePreference = <K extends keyof UiPreferences>(
    key: K,
    value: UiPreferences[K],
  ) => {
    const next = { ...preferences, [key]: value };
    setPreferences(next);
    saveUiPreferences(next);
    toast.success("Display preference updated");
  };

  const resetPreferences = () => {
    const defaults: UiPreferences = {
      smoothScrolling: true,
      compactAnimations: false,
      sidebarCollapsed: false,
    };
    setPreferences(defaults);
    saveUiPreferences(defaults);
    toast.success("Display preferences reset to defaults");
  };

  const handleLogout = async () => {
    try {
      await dispatch(logout()).unwrap();
    } finally {
      queryClient.clear();
      toast.success("Signed out");
      navigate("/login", { replace: true });
    }
  };

  const handleInstallApp = async () => {
    const outcome = await pwa.promptInstall();
    if (outcome === "accepted") {
      toast.success("HomeBuild Tracker installation started");
    } else if (outcome === "dismissed") {
      toast.info("Installation dismissed");
    } else {
      toast.info("Install prompt is not currently available in this browser");
    }
  };

  const handleCheckUpdates = async () => {
    const result = await pwa.checkForUpdates();
    if (result === "update-available") {
      toast.info("A new app version is ready to install");
    } else if (result === "up-to-date") {
      toast.success("You are on the latest cached app version");
    } else if (result === "unavailable") {
      toast.info("Service worker updates are only checked in production builds");
    } else {
      toast.error("Unable to check for app updates right now");
    }
  };

  const houseConfigured = Boolean(houseQuery.data?.data);
  const stagesCount = stagesQuery.data?.data?.length ?? 0;
  const swMeta = SW_STATUS_META[pwa.swStatus];

  return (
    <MotionPage className="mx-auto w-full max-w-7xl space-y-5 px-3 py-4 sm:space-y-6 sm:px-6 sm:py-6 lg:px-8">
      <PageHeader
        title="Settings"
        description="Manage your session, workspace display preferences, and inspect live construction setup and system status."
        icon={Settings}
      />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <MotionSection>
          <Card>
            <CardHeader>
              <div className="flex flex-wrap items-start justify-between gap-2.5">
                <div className="flex min-w-0 items-center gap-2.5">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand">
                    <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <CardTitle>Account & session</CardTitle>
                    <CardDescription>
                      Authenticated via secure HTTP-only JWT cookie.
                    </CardDescription>
                  </div>
                </div>
                {user?.phone && (
                  <div className="flex min-w-0 items-center gap-1">
                    <a
                      href={`tel:${user.phone}`}
                      className="min-w-0 transition-opacity hover:opacity-80"
                    >
                      <Badge variant="brand">
                        {user.phone}
                      </Badge>
                    </a>
                    <CopyButton value={user.phone} label="Phone copied" />
                  </div>
                )}
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
                <div className="rounded-xl border border-border/70 bg-muted/35 p-3.5">
                  <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                    Signed-in user
                  </p>
                  <p className="mt-1 truncate text-sm font-semibold text-foreground">
                    {user?.name ?? "Unavailable"}
                  </p>
                </div>
                <div className="rounded-xl border border-border/70 bg-muted/35 p-3.5">
                  <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                    Email address
                  </p>
                  <div className="mt-1 flex items-center justify-between gap-2">
                    <p className="min-w-0 truncate text-sm font-semibold text-foreground">
                      {user?.email ?? "Unavailable"}
                    </p>
                    {user?.email && <CopyButton value={user.email} label="Email copied" />}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border/70 pt-3.5">
                <p className="text-xs sm:text-sm text-muted-foreground">
                  Sign out to clear the session cookie on this device.
                </p>
                <Button
                  type="button"
                  variant="destructive"
                  size="sm"
                  disabled={authLoading}
                  onClick={() => void handleLogout()}
                >
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                  Sign out
                </Button>
              </div>
            </CardContent>
          </Card>
        </MotionSection>

        <MotionSection>
          <Card>
            <CardHeader>
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-muted text-foreground">
                    <Sliders className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div>
                    <CardTitle>Interface & motion</CardTitle>
                    <CardDescription>
                      Stored locally on this browser and applied immediately.
                    </CardDescription>
                  </div>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={resetPreferences}
                >
                  Reset
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              <label className="flex cursor-pointer items-start justify-between gap-4 rounded-xl border border-border/70 bg-muted/25 p-3.5 transition-colors hover:bg-muted/45">
                <div className="space-y-0.5">
                  <p className="text-sm font-medium text-foreground">
                    Smooth scrolling (Lenis)
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Enables damped inertia scrolling on desktop when reduced motion is off.
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={preferences.smoothScrolling}
                  onChange={(e) =>
                    updatePreference("smoothScrolling", e.target.checked)
                  }
                  className="mt-1 h-4 w-4 shrink-0 rounded border-border accent-primary"
                />
              </label>

              <label className="flex cursor-pointer items-start justify-between gap-4 rounded-xl border border-border/70 bg-muted/25 p-3.5 transition-colors hover:bg-muted/45">
                <div className="space-y-0.5">
                  <p className="text-sm font-medium text-foreground">
                    Compact / reduced animations
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Disables page and card entrance motion across all views.
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={preferences.compactAnimations}
                  onChange={(e) =>
                    updatePreference("compactAnimations", e.target.checked)
                  }
                  className="mt-1 h-4 w-4 shrink-0 rounded border-border accent-primary"
                />
              </label>

              <label className="flex cursor-pointer items-start justify-between gap-4 rounded-xl border border-border/70 bg-muted/25 p-3.5 transition-colors hover:bg-muted/45">
                <div className="space-y-0.5">
                  <p className="text-sm font-medium text-foreground">
                    Compact desktop sidebar
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Collapses sidebar labels into an icon-only rail on wide screens.
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={preferences.sidebarCollapsed}
                  onChange={(e) =>
                    updatePreference("sidebarCollapsed", e.target.checked)
                  }
                  className="mt-1 h-4 w-4 shrink-0 rounded border-border accent-primary"
                />
              </label>
            </CardContent>
          </Card>
        </MotionSection>

        <MotionSection>
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-success-soft text-success-foreground">
                  <Home className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <CardTitle>Project setup shortcuts</CardTitle>
                  <CardDescription>
                    Live status from your house and construction stage configuration.
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border/70 bg-muted/25 p-3.5">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-semibold text-foreground">
                      House configuration
                    </p>
                    <Badge variant={houseConfigured ? "success" : "warning"}>
                      {houseQuery.isLoading
                        ? "Checking…"
                        : houseConfigured
                          ? "Configured"
                          : "Setup needed"}
                    </Badge>
                  </div>
                  <p className="mt-0.5 break-words text-xs text-muted-foreground sm:truncate">
                    {houseQuery.data?.data?.name ??
                      "Configure house name, budget range, and current stage."}
                  </p>
                </div>
                <Link
                  to="/house"
                  className="inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-xl border border-border bg-card px-3.5 text-xs font-medium text-foreground transition-colors hover:bg-muted sm:min-h-9 sm:px-3"
                >
                  Open
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border/70 bg-muted/25 p-3.5">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Layers
                      className="h-4 w-4 shrink-0 text-muted-foreground"
                      aria-hidden="true"
                    />
                    <p className="text-sm font-semibold text-foreground">
                      Construction stages
                    </p>
                    <Badge variant={stagesCount > 0 ? "success" : "warning"}>
                      {stagesQuery.isLoading
                        ? "Checking…"
                        : `${stagesCount} stages`}
                    </Badge>
                  </div>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    Initialize defaults, reorder milestones, and update stage progress.
                  </p>
                </div>
                <Link
                  to="/construction"
                  className="inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-xl border border-border bg-card px-3.5 text-xs font-medium text-foreground transition-colors hover:bg-muted sm:min-h-9 sm:px-3"
                >
                  Open
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </CardContent>
          </Card>
        </MotionSection>

        <MotionSection>
          <Card>
            <CardHeader>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-info-soft text-info-foreground">
                    <Activity className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div>
                    <CardTitle>System & PWA diagnostics</CardTitle>
                    <CardDescription>
                      Live API connectivity and progressive web app state.
                    </CardDescription>
                  </div>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={healthQuery.isFetching || manifestQuery.isFetching}
                  onClick={() => {
                    void healthQuery.refetch();
                    void manifestQuery.refetch();
                  }}
                >
                  <RefreshCw
                    className={`h-3.5 w-3.5 ${healthQuery.isFetching || manifestQuery.isFetching ? "animate-spin" : ""}`}
                    aria-hidden="true"
                  />
                  Check
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
                <div className="rounded-xl border border-border/70 bg-muted/35 p-3.5">
                  <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                    Backend API health
                  </p>
                  <div className="mt-1.5 flex items-center gap-2">
                    {healthQuery.isSuccess ? (
                      <>
                        <CheckCircle2
                          className="h-4 w-4 text-success"
                          aria-hidden="true"
                        />
                        <span className="text-sm font-semibold text-foreground">
                          {healthQuery.data.message}
                        </span>
                      </>
                    ) : healthQuery.isError ? (
                      <Badge variant="danger">Unreachable</Badge>
                    ) : (
                      <span className="text-sm text-muted-foreground">
                        Checking…
                      </span>
                    )}
                  </div>
                </div>

                <div className="rounded-xl border border-border/70 bg-muted/35 p-3.5">
                  <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                    Network status
                  </p>
                  <div className="mt-1.5 flex items-center gap-2">
                    {pwa.isOnline ? (
                      <>
                        <Wifi
                          className="h-4 w-4 text-success"
                          aria-hidden="true"
                        />
                        <Badge variant="success">Online</Badge>
                      </>
                    ) : (
                      <>
                        <WifiOff
                          className="h-4 w-4 text-warning"
                          aria-hidden="true"
                        />
                        <Badge variant="warning">Offline</Badge>
                      </>
                    )}
                  </div>
                </div>

                <div className="rounded-xl border border-border/70 bg-muted/35 p-3.5">
                  <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                    Display mode
                  </p>
                  <div className="mt-1.5 flex items-center gap-2">
                    <Monitor
                      className="h-4 w-4 text-muted-foreground"
                      aria-hidden="true"
                    />
                    <span className="text-sm font-semibold text-foreground">
                      {pwa.isStandalone
                        ? "Installed PWA (Standalone)"
                        : "Web Browser"}
                    </span>
                  </div>
                </div>

                <div className="rounded-xl border border-border/70 bg-muted/35 p-3.5">
                  <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                    Service worker
                  </p>
                  <div className="mt-1.5 flex flex-wrap items-center gap-2">
                    <Badge variant={swMeta.variant}>{swMeta.label}</Badge>
                    {pwa.swSupported && pwa.swStatus === "active" && (
                      <span className="text-xs text-muted-foreground">
                        Scope: {pwa.swScope ?? "/"}
                      </span>
                    )}
                  </div>
                  {pwa.swError && (
                    <p className="mt-1.5 text-xs text-destructive">
                      {pwa.swError}
                    </p>
                  )}
                </div>

                <div className="rounded-xl border border-border/70 bg-muted/35 p-3.5">
                  <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                    Web manifest
                  </p>
                  <div className="mt-1.5 flex flex-wrap items-center gap-2">
                    {manifestQuery.isLoading ? (
                      <span className="text-sm text-muted-foreground">
                        Checking…
                      </span>
                    ) : manifestQuery.data?.valid ? (
                      <>
                        <Badge variant="success">Valid JSON</Badge>
                        <span className="text-xs text-muted-foreground">
                          {manifestQuery.data.iconCount} icons
                          {manifestQuery.data.hasMaskable
                            ? " (maskable)"
                            : " (no maskable)"}
                        </span>
                      </>
                    ) : (
                      <Badge variant="danger">
                        {manifestQuery.data?.issues[0] ?? "Unavailable"}
                      </Badge>
                    )}
                  </div>
                </div>

                <div className="rounded-xl border border-border/70 bg-muted/35 p-3.5">
                  <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                    App updates
                  </p>
                  <div className="mt-1.5 flex flex-wrap items-center gap-2">
                    {pwa.needRefresh ? (
                      <Badge variant="warning">Update ready</Badge>
                    ) : pwa.swStatus === "active" ||
                      pwa.swStatus === "registered" ? (
                      <Badge variant="neutral">Up to date</Badge>
                    ) : (
                      <Badge variant="neutral">Inactive</Badge>
                    )}
                    {pwa.needRefresh ? (
                      <Button
                        type="button"
                        size="sm"
                        disabled={pwa.isUpdating}
                        onClick={() => void pwa.applyUpdate()}
                      >
                        {pwa.isUpdating ? "Updating…" : "Update now"}
                      </Button>
                    ) : (
                      pwa.swStatus !== "unsupported" &&
                      pwa.swStatus !== "disabled-in-dev" && (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          disabled={pwa.isCheckingUpdates}
                          onClick={() => void handleCheckUpdates()}
                        >
                          {pwa.isCheckingUpdates
                            ? "Checking…"
                            : "Check updates"}
                        </Button>
                      )
                    )}
                  </div>
                </div>
              </div>

              {/* Installation section — only renders prompt button when supported & not installed */}
              <div className="rounded-xl border border-border/70 bg-muted/25 p-3.5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-foreground">
                      Install app
                    </p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {pwa.isStandalone
                        ? "Already running in standalone app mode on this device."
                        : pwa.installPromptAvailable
                          ? "Your browser supports installing HomeBuild Tracker directly to your home screen or desktop."
                          : pwa.isIosSafari
                            ? "On iPhone or iPad, tap Share in Safari and choose \"Add to Home Screen\"."
                            : "Install prompt is not currently offered by this browser or session."}
                    </p>
                  </div>
                  {pwa.isStandalone ? (
                    <Badge variant="success">Installed</Badge>
                  ) : pwa.installPromptAvailable ? (
                    <Button
                      type="button"
                      size="sm"
                      onClick={() => void handleInstallApp()}
                    >
                      <Download className="h-4 w-4" aria-hidden="true" />
                      Install app
                    </Button>
                  ) : (
                    <Badge variant="neutral">
                      {pwa.isIosSafari ? "Manual iOS step" : "Unavailable"}
                    </Badge>
                  )}
                </div>
              </div>

              <div className="rounded-xl border border-border/70 bg-muted/20 p-3.5 text-xs text-muted-foreground">
                <div className="flex items-center gap-1.5 font-semibold text-foreground">
                  <Sparkles className="h-3.5 w-3.5 text-brand" aria-hidden="true" />
                  Module &amp; offline note
                </div>
                <p className="mt-1 leading-relaxed">
                  Private API traffic, financial records, and receipt files are never cached persistently for offline use. Dedicated Budgets and Reports endpoints remain unimplemented on the backend server.
                </p>
              </div>
            </CardContent>
          </Card>
        </MotionSection>
      </div>
    </MotionPage>
  );
}
