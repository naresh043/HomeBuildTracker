import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import {
  Activity,
  ArrowRight,
  CheckCircle2,
  Home,
  Layers,
  LogOut,
  Monitor,
  RefreshCw,
  Settings,
  ShieldCheck,
  Sliders,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import apiClient from "@/api/client";
import { API_ENDPOINTS } from "@/api/endpoints";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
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
import { useAppDispatch, useAppSelector } from "@/store/hooks";

interface HealthResponse {
  success: boolean;
  message: string;
}

export default function SettingsPage() {
  const dispatch = useAppDispatch();
  const { user, isLoading: authLoading } = useAppSelector((state) => state.auth);
  const isGuest = useAppSelector(selectIsGuest);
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

  const isStandalonePwa =
    typeof window !== "undefined" &&
    (window.matchMedia("(display-mode: standalone)").matches ||
      ("standalone" in window.navigator &&
        Boolean(
          (window.navigator as Navigator & { standalone?: boolean }).standalone,
        )));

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
    await dispatch(logout());
    toast.success("Signed out");
  };

  const houseConfigured = Boolean(houseQuery.data?.data);
  const stagesCount = stagesQuery.data?.data?.length ?? 0;

  if (isGuest) {
    return (
      <MotionPage className="space-y-6">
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
              onClick={() => void handleLogout()}
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              Exit Guest Mode
            </Button>
          </CardContent>
        </Card>
      </MotionPage>
    );
  }

  return (
    <MotionPage className="space-y-6">
      <PageHeader
        title="Settings"
        description="Manage your session, workspace display preferences, and inspect live construction setup and system status."
        icon={Settings}
      />

      <div className="grid gap-5 lg:grid-cols-2">
        <MotionSection>
          <Card>
            <CardHeader>
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-soft text-brand-foreground">
                    <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div>
                    <CardTitle>Account & session</CardTitle>
                    <CardDescription>
                      Authenticated via secure HTTP-only JWT cookie.
                    </CardDescription>
                  </div>
                </div>
                {user?.phone && <Badge variant="brand">{user.phone}</Badge>}
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-border/70 bg-muted/35 p-3">
                  <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                    Signed-in user
                  </p>
                  <p className="mt-1 truncate text-sm font-semibold text-foreground">
                    {user?.name ?? "Unavailable"}
                  </p>
                </div>
                <div className="rounded-xl border border-border/70 bg-muted/35 p-3">
                  <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                    Email address
                  </p>
                  <p className="mt-1 truncate text-sm font-semibold text-foreground">
                    {user?.email ?? "Unavailable"}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border/70 pt-3">
                <p className="text-xs text-muted-foreground">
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
              <div className="flex items-center justify-between gap-3 rounded-xl border border-border/70 bg-muted/25 p-3.5">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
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
                  <p className="mt-0.5 truncate text-xs text-muted-foreground">
                    {houseQuery.data?.data?.name ??
                      "Configure house name, budget range, and current stage."}
                  </p>
                </div>
                <Link
                  to="/house"
                  className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-xl border border-border bg-card px-3 text-xs font-medium text-foreground transition-colors hover:bg-muted"
                >
                  Open
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>

              <div className="flex items-center justify-between gap-3 rounded-xl border border-border/70 bg-muted/25 p-3.5">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <Layers
                      className="h-4 w-4 text-muted-foreground"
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
                  className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-xl border border-border bg-card px-3 text-xs font-medium text-foreground transition-colors hover:bg-muted"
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
              <div className="flex items-start justify-between gap-3">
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
                  disabled={healthQuery.isFetching}
                  onClick={() => void healthQuery.refetch()}
                >
                  <RefreshCw
                    className={`h-3.5 w-3.5 ${healthQuery.isFetching ? "animate-spin" : ""}`}
                    aria-hidden="true"
                  />
                  Check
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-border/70 bg-muted/35 p-3">
                  <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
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

                <div className="rounded-xl border border-border/70 bg-muted/35 p-3">
                  <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                    Display mode
                  </p>
                  <div className="mt-1.5 flex items-center gap-2">
                    <Monitor
                      className="h-4 w-4 text-muted-foreground"
                      aria-hidden="true"
                    />
                    <span className="text-sm font-semibold text-foreground">
                      {isStandalonePwa ? "Installed PWA (Standalone)" : "Web Browser"}
                    </span>
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-border/70 bg-muted/20 p-3.5 text-xs text-muted-foreground">
                <div className="flex items-center gap-1.5 font-semibold text-foreground">
                  <Sparkles className="h-3.5 w-3.5 text-brand" aria-hidden="true" />
                  Module availability note
                </div>
                <p className="mt-1 leading-relaxed">
                  Dedicated Budgets and Reports endpoints are not yet active on the backend server; budget utilization and spending charts remain available on the main Dashboard using verified backend data.
                </p>
              </div>
            </CardContent>
          </Card>
        </MotionSection>
      </div>
    </MotionPage>
  );
}
