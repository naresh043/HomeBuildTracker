import {
  BarChart3,
  Building2,
  ChevronDown,
  ChevronRight,
  Compass,
  CreditCard,
  FileBarChart2,
  FileSignature,
  FileText,
  Handshake,
  Home,
  LogOut,
  Menu,
  Package,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  ReceiptText,
  Search,
  Settings,
  Truck,
  UserRound,
  UsersRound,
  Wallet,
  X,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import Lenis from "lenis";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";

import { CommandPalette } from "@/components/layout/CommandPalette";
import { QUICK_ADD_ACTIONS } from "@/components/layout/command-actions";
import { logout } from "@/features/auth/authSlice";
import { selectAuthUser, selectIsGuest } from "@/features/auth/auth.selectors";
import { loadUiPreferences, saveUiPreferences } from "@/lib/preferences";
import { EASE_SAAS } from "@/lib/motion";
import { queryClient } from "@/lib/queryClient";
import { cn } from "@/lib/utils";
import { useAppDispatch, useAppSelector } from "@/store/hooks";

interface NavItemConfig {
  label: string;
  shortLabel?: string;
  path: string;
  icon: typeof Home;
  group: "Primary" | "Construction" | "Business" | "Other";
  showInMobileBar?: boolean;
}

const navigationItems: NavItemConfig[] = [
  { label: "Dashboard", shortLabel: "Home", path: "/dashboard", icon: Home, group: "Primary" },
  { label: "Budgets", path: "/budgets", icon: Wallet, group: "Primary", showInMobileBar: false },
  { label: "Reports", path: "/reports", icon: FileBarChart2, group: "Primary", showInMobileBar: false },
  { label: "Payments", path: "/payments", icon: CreditCard, group: "Primary" },
  { label: "Receipts", path: "/receipts", icon: FileText, group: "Primary" },
  { label: "Expenses", path: "/expenses", icon: ReceiptText, group: "Primary" },

  { label: "Construction Stages", shortLabel: "Stages", path: "/construction", icon: BarChart3, group: "Construction" },
  { label: "House", path: "/house", icon: Building2, group: "Construction" },
  { label: "Materials", path: "/materials", icon: Package, group: "Construction" },
  { label: "Material Receipts", path: "/material-receipts", icon: Truck, group: "Construction" },

  { label: "Vendors", path: "/vendors", icon: UsersRound, group: "Business" },
  { label: "Contracts", path: "/contracts", icon: FileSignature, group: "Business" },
  { label: "Supplier Agreements", path: "/supplier-agreements", icon: Handshake, group: "Business" },

  { label: "Settings", path: "/settings", icon: Settings, group: "Other" },
];

const primaryMobileNav = navigationItems.filter(
  (item) => item.group === "Primary" && item.showInMobileBar !== false,
);

const navGroups: Array<{
  id: NavItemConfig["group"];
  label: string;
  items: NavItemConfig[];
}> = [
  { id: "Primary", label: "Overview & Finance", items: navigationItems.filter((i) => i.group === "Primary") },
  { id: "Construction", label: "Construction", items: navigationItems.filter((i) => i.group === "Construction") },
  { id: "Business", label: "Business", items: navigationItems.filter((i) => i.group === "Business") },
  { id: "Other", label: "System", items: navigationItems.filter((i) => i.group === "Other") },
];

function getPageContext(pathname: string): {
  title: string;
  subtitle: string;
  section: string;
  sectionPath: string;
} {
  if (pathname === "/dashboard" || pathname === "/") {
    return {
      title: "Dashboard",
      subtitle: "Home construction & financial command center",
      section: "Overview",
      sectionPath: "/dashboard",
    };
  }
  if (pathname.startsWith("/house")) {
    return { title: "House", subtitle: "Configuration, budget range, and layout", section: "Construction", sectionPath: "/construction" };
  }
  if (pathname.startsWith("/budgets")) {
    return { title: "Budgets", subtitle: "Stage-wise spending targets and variance tracking", section: "Finance", sectionPath: "/budgets" };
  }
  if (pathname.startsWith("/reports")) {
    return { title: "Reports & Exports", subtitle: "Financial statements, audits, and CSV/PDF exports", section: "Finance", sectionPath: "/reports" };
  }
  if (pathname.startsWith("/payments")) {
    return { title: "Payments", subtitle: "Track payments to contractors, suppliers, and services", section: "Finance", sectionPath: "/payments" };
  }
  if (pathname.startsWith("/materials")) {
    return { title: "Materials", subtitle: "Manage construction materials catalog", section: "Construction", sectionPath: "/construction" };
  }
  if (pathname.startsWith("/material-receipts")) {
    return { title: "Material Receipts", subtitle: "Track materials delivered to the site", section: "Construction", sectionPath: "/construction" };
  }
  if (pathname.startsWith("/receipts")) {
    return { title: "Receipts", subtitle: "Supporting bills, invoices, and transaction links", section: "Finance", sectionPath: "/payments" };
  }
  if (pathname.startsWith("/expenses")) {
    return { title: "Expenses", subtitle: "Track non-payment construction expenses", section: "Finance", sectionPath: "/payments" };
  }
  if (pathname.startsWith("/contracts")) {
    return { title: "Contracts", subtitle: "Manage contractor agreements, scope, and balances", section: "Business", sectionPath: "/vendors" };
  }
  if (pathname.startsWith("/supplier-agreements")) {
    return { title: "Supplier Agreements", subtitle: "Track supplier commitments and material advances", section: "Business", sectionPath: "/vendors" };
  }
  if (pathname.startsWith("/construction")) {
    return { title: "Construction Stages", subtitle: "Track stage progress, dates, and sequence", section: "Construction", sectionPath: "/construction" };
  }
  if (pathname.startsWith("/vendors")) {
    return { title: "Vendors", subtitle: "Manage contractors, suppliers, and service providers", section: "Business", sectionPath: "/vendors" };
  }
  if (pathname.startsWith("/settings")) {
    return { title: "Settings", subtitle: "Account, preferences, and application status", section: "System", sectionPath: "/settings" };
  }
  return { title: "HomeBuild Tracker", subtitle: "Home construction tracker", section: "App", sectionPath: "/dashboard" };
}

function SidebarNavItem({
  item,
  collapsed,
  onNavigate,
}: {
  item: NavItemConfig;
  collapsed?: boolean;
  onNavigate?: () => void;
}) {
  const Icon = item.icon;
  return (
    <NavLink
      to={item.path}
      title={collapsed ? item.label : undefined}
      onClick={onNavigate}
      className={({ isActive }) =>
        cn(
          "group relative flex min-w-0 items-center rounded-xl text-sm font-medium transition-all duration-150",
          collapsed ? "justify-center p-2.5" : "gap-3 px-3 py-2",
          isActive
            ? "bg-brand-soft/80 font-semibold text-primary shadow-xs"
            : "text-muted-foreground hover:bg-muted/70 hover:text-foreground",
        )
      }
    >
      {({ isActive }) => (
        <>
          {!collapsed && isActive && (
            <span
              aria-hidden="true"
              className="absolute left-0 top-1/2 h-5 w-1 -translate-y-1/2 rounded-r-full bg-brand"
            />
          )}

          <span
            className={cn(
              "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-colors duration-150",
              isActive
                ? "bg-primary text-primary-foreground shadow-xs"
                : "text-muted-foreground group-hover:bg-card group-hover:text-foreground",
            )}
          >
            <Icon className="h-[17px] w-[17px]" aria-hidden="true" />
          </span>

          {!collapsed && (
            <span className="block min-w-0 flex-1 truncate">{item.label}</span>
          )}
        </>
      )}
    </NavLink>
  );
}

function MobileBottomNavItem({ item }: { item: NavItemConfig }) {
  const Icon = item.icon;
  return (
    <NavLink
      to={item.path}
      className={({ isActive }) =>
        cn(
          "group relative flex min-w-0 flex-1 flex-col items-center justify-center gap-0.5 rounded-xl px-0.5 py-1.5 text-[10px] font-medium transition-colors min-[360px]:gap-1 min-[360px]:text-[11px]",
          isActive ? "text-primary" : "text-muted-foreground hover:text-foreground",
        )
      }
    >
      {({ isActive }) => (
        <>
          <span
            className={cn(
              "flex h-7 w-10 items-center justify-center rounded-full transition-colors duration-150 min-[360px]:h-8 min-[360px]:w-11",
              isActive ? "bg-brand-soft text-brand" : "bg-transparent",
            )}
          >
            <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
          </span>
          <span className={cn("max-w-full truncate leading-tight", isActive && "font-semibold")}>
            {item.shortLabel ?? item.label}
          </span>
        </>
      )}
    </NavLink>
  );
}

export default function AppShell() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const user = useAppSelector(selectAuthUser);
  const isGuest = useAppSelector(selectIsGuest);
  const visibleNavGroups = isGuest
    ? navGroups.filter((group) => group.id !== "Other")
    : navGroups;

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [quickAddOpen, setQuickAddOpen] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);
  const [prevPathname, setPrevPathname] = useState(location.pathname);

  if (prevPathname !== location.pathname) {
    setPrevPathname(location.pathname);
    setMobileMenuOpen(false);
    setProfileMenuOpen(false);
    setQuickAddOpen(false);
  }
  const [sidebarCollapsed, setSidebarCollapsed] = useState(
    () => loadUiPreferences().sidebarCollapsed,
  );
  const [smoothScrolling, setSmoothScrolling] = useState(
    () => loadUiPreferences().smoothScrolling,
  );

  const mainRef = useRef<HTMLElement | null>(null);
  const profileMenuRef = useRef<HTMLDivElement | null>(null);
  const quickAddRef = useRef<HTMLDivElement | null>(null);

  const pageContext = getPageContext(location.pathname);

  // Global Ctrl+K / Cmd+K shortcut for Quick Jump command palette
  useEffect(() => {
    const handleGlobalKey = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setQuickAddOpen(false);
        setProfileMenuOpen(false);
        setCommandOpen((open) => !open);
      }
    };
    window.addEventListener("keydown", handleGlobalKey);
    return () => window.removeEventListener("keydown", handleGlobalKey);
  }, []);

  // Close quick add menu on outside click / Escape
  useEffect(() => {
    if (!quickAddOpen) return;
    const handleOutside = (event: MouseEvent) => {
      if (
        quickAddRef.current &&
        event.target instanceof Node &&
        !quickAddRef.current.contains(event.target)
      ) {
        setQuickAddOpen(false);
      }
    };
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setQuickAddOpen(false);
    };
    document.addEventListener("mousedown", handleOutside);
    window.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      window.removeEventListener("keydown", handleKey);
    };
  }, [quickAddOpen]);

  // Listen for UI preferences updates (e.g. from SettingsPage)
  useEffect(() => {
    const syncPrefs = () => {
      const prefs = loadUiPreferences();
      setSmoothScrolling(prefs.smoothScrolling);
      setSidebarCollapsed(prefs.sidebarCollapsed);
    };
    window.addEventListener("hbt-preferences-changed", syncPrefs);
    return () => window.removeEventListener("hbt-preferences-changed", syncPrefs);
  }, []);

  // Single Lenis smooth-scroll instance scoped to the main scroll container (desktop pointer only)
  useEffect(() => {
    const container = mainRef.current;
    if (!container || !smoothScrolling) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const isTouchDevice = window.matchMedia("(pointer: coarse)").matches;
    if (prefersReducedMotion || isTouchDevice) return;

    const lenis = new Lenis({
      wrapper: container,
      content: container.firstElementChild as HTMLElement | undefined,
      duration: 0.9,
      smoothWheel: true,
      touchMultiplier: 1.1,
    });

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = window.requestAnimationFrame(raf);
    };
    rafId = window.requestAnimationFrame(raf);

    return () => {
      window.cancelAnimationFrame(rafId);
      lenis.destroy();
    };
  }, [smoothScrolling]);

  // Reset scroll on route change
  useEffect(() => {
    if (mainRef.current) {
      mainRef.current.scrollTop = 0;
    }
  }, [location.pathname]);

  // Close mobile drawer on Escape or resize to desktop
  useEffect(() => {
    if (!mobileMenuOpen) return;
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobileMenuOpen(false);
    };
    const mq = window.matchMedia("(min-width: 1024px)");
    const handleResize = () => {
      if (mq.matches) setMobileMenuOpen(false);
    };
    window.addEventListener("keydown", handleKey);
    mq.addEventListener("change", handleResize);
    return () => {
      window.removeEventListener("keydown", handleKey);
      mq.removeEventListener("change", handleResize);
    };
  }, [mobileMenuOpen]);

  // Close profile menu on outside click / Escape
  useEffect(() => {
    if (!profileMenuOpen) return;
    const handleOutside = (event: MouseEvent) => {
      if (
        profileMenuRef.current &&
        event.target instanceof Node &&
        !profileMenuRef.current.contains(event.target)
      ) {
        setProfileMenuOpen(false);
      }
    };
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setProfileMenuOpen(false);
    };
    document.addEventListener("mousedown", handleOutside);
    window.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      window.removeEventListener("keydown", handleKey);
    };
  }, [profileMenuOpen]);

  const toggleSidebar = () => {
    const next = !sidebarCollapsed;
    setSidebarCollapsed(next);
    const current = loadUiPreferences();
    saveUiPreferences({ ...current, sidebarCollapsed: next });
  };

  const handleLogout = async () => {
    setMobileMenuOpen(false);
    setProfileMenuOpen(false);
    try {
      await dispatch(logout()).unwrap();
    } finally {
      queryClient.clear();
      navigate("/login", { replace: true });
    }
  };

  const userInitials = (user?.name || "U")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");

  return (
    <div className="h-app-shell overflow-hidden bg-background">
      <div className="flex h-app-shell min-h-0">
        {/* Desktop Collapsible Sidebar */}
        <aside
          aria-label="Sidebar"
          className={cn(
            "hidden h-app-shell shrink-0 flex-col border-r border-border bg-card transition-[width] duration-200 ease-out lg:flex",
            sidebarCollapsed ? "w-[76px]" : "w-64",
          )}
        >
          <div
            className={cn(
              "flex h-[68px] shrink-0 items-center border-b border-border",
              sidebarCollapsed ? "justify-center px-2" : "justify-between px-4",
            )}
          >
            <Link
              to="/dashboard"
              className="flex min-w-0 items-center gap-3 rounded-xl focus-visible:ring-2 focus-visible:ring-ring"
            >
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#6F1029] to-[#7B1530] text-white shadow-sm">
                <Home className="h-[18px] w-[18px]" aria-hidden="true" />
              </div>
              {!sidebarCollapsed && (
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold tracking-tight text-foreground">
                    HomeBuild
                  </p>
                  <p className="truncate text-xs font-medium text-muted-foreground">
                    Sanjeev&apos;s Tracker
                  </p>
                </div>
              )}
            </Link>

            {!sidebarCollapsed && (
              <button
                type="button"
                onClick={toggleSidebar}
                aria-label="Collapse sidebar"
                title="Collapse sidebar"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                <PanelLeftClose className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>

          {sidebarCollapsed && (
            <div className="flex justify-center border-b border-border py-2">
              <button
                type="button"
                onClick={toggleSidebar}
                aria-label="Expand sidebar"
                title="Expand sidebar"
                className="flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                <PanelLeftOpen className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          )}

          <nav
            aria-label="Main navigation"
            className="min-h-0 flex-1 space-y-5 overflow-y-auto px-3 py-4"
          >
            {visibleNavGroups.map((group) => (
              <div key={group.id} className="space-y-1">
                {!sidebarCollapsed ? (
                  <p className="px-3 pb-1 text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                    {group.label}
                  </p>
                ) : (
                  <div className="mx-2 my-1 border-t border-border/60" aria-hidden="true" />
                )}

                {group.items.map((item) => (
                  <SidebarNavItem
                    key={item.path}
                    item={item}
                    collapsed={sidebarCollapsed}
                  />
                ))}
              </div>
            ))}
          </nav>

          {/* User Profile & Logout */}
          <div className="shrink-0 border-t border-border p-3">
            <div
              className={cn(
                "flex items-center rounded-xl bg-muted/45 p-2",
                sidebarCollapsed ? "flex-col gap-2" : "gap-2.5",
              )}
            >
              <div
                aria-hidden="true"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary text-xs font-semibold text-primary-foreground"
              >
                {userInitials}
              </div>

              {!sidebarCollapsed && (
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <p className="truncate text-sm font-semibold text-foreground">
                      {user?.name || "Signed in"}
                    </p>
                    {isGuest && (
                      <span className="shrink-0 rounded-full border border-gold/55 bg-gold-soft px-2 py-0.5 text-xs font-semibold text-gold-foreground">
                        Guest
                      </span>
                    )}
                  </div>
                  {user?.email && (
                    <p className="truncate text-xs text-muted-foreground">
                      {isGuest ? "Read-only demo" : user.email}
                    </p>
                  )}
                </div>
              )}

              <button
                type="button"
                onClick={() => void handleLogout()}
                aria-label="Log out of your account"
                title="Log out"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-destructive transition-colors hover:bg-destructive-soft focus-visible:ring-2 focus-visible:ring-ring"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </aside>

        {/* Right Application Area */}
        <div className="flex h-app-shell min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
          <header className="z-40 flex h-[calc(4rem+var(--safe-area-top))] shrink-0 items-center justify-between gap-2 border-b border-border bg-card/90 px-3 pt-[var(--safe-area-top)] backdrop-blur-md safe-area-x sm:gap-3 sm:px-4 lg:h-[calc(4.25rem+var(--safe-area-top))] lg:px-6">
            <div className="flex min-w-0 flex-1 items-center gap-2.5 sm:gap-3">
              {/* Mobile Brand */}
              <Link to="/dashboard" className="flex min-w-0 items-center gap-2 sm:gap-2.5 lg:hidden">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#6F1029] to-[#7B1530] text-white shadow-xs">
                  <Home className="h-[18px] w-[18px]" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold leading-tight tracking-tight text-foreground">
                    HomeBuild<span className="hidden min-[380px]:inline"> Tracker</span>
                  </p>
                  <p className="truncate text-[11px] leading-tight text-muted-foreground min-[360px]:text-xs">
                    {pageContext.title}
                  </p>
                </div>
              </Link>

              {/* Desktop Context & Breadcrumb */}
              <div className="hidden min-w-0 lg:block">
                <div className="flex items-center gap-1.5 text-xs sm:text-[13px] text-muted-foreground">
                  <Link
                    to={pageContext.sectionPath}
                    className="rounded transition-colors hover:text-foreground hover:underline"
                  >
                    {pageContext.section}
                  </Link>
                  <ChevronRight className="h-3.5 w-3.5 opacity-60" aria-hidden="true" />
                  <span className="font-semibold text-foreground">{pageContext.title}</span>
                </div>
                <p className="truncate text-xs text-muted-foreground">
                  {pageContext.subtitle}
                </p>
              </div>
            </div>

            {/* Desktop Quick Actions & User Profile Menu */}
            <div className="hidden items-center gap-2.5 lg:flex" ref={profileMenuRef}>
              <button
                type="button"
                onClick={() => setCommandOpen(true)}
                aria-label="Open quick jump search"
                className="flex min-h-10 items-center gap-2 rounded-xl border border-border bg-background px-3 text-xs font-medium text-muted-foreground transition-colors hover:border-primary/40 hover:bg-muted/70 hover:text-foreground"
              >
                <Search className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Quick jump…</span>
                <kbd className="rounded border border-border bg-muted px-1.5 py-0.5 text-[11px] font-semibold text-muted-foreground">
                  Ctrl K
                </kbd>
              </button>

              {!isGuest && (
                <div className="relative" ref={quickAddRef}>
                  <button
                    type="button"
                    aria-expanded={quickAddOpen}
                    aria-haspopup="menu"
                    onClick={() => {
                      setProfileMenuOpen(false);
                      setQuickAddOpen((open) => !open);
                    }}
                    className="flex min-h-10 items-center gap-1.5 rounded-xl bg-primary px-3.5 text-xs font-semibold text-primary-foreground shadow-xs transition-colors hover:bg-tertiary"
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    Quick add
                  </button>

                  <AnimatePresence>
                    {quickAddOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: 6, scale: 0.98 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 4, scale: 0.98 }}
                        transition={{ duration: 0.16, ease: EASE_SAAS }}
                        role="menu"
                        className="absolute right-0 top-12 z-50 w-64 overflow-hidden rounded-2xl border border-border bg-card p-1.5 shadow-dialog"
                      >
                        {QUICK_ADD_ACTIONS.map((action) => (
                          <Link
                            key={action.id}
                            to={action.path}
                            role="menuitem"
                            onClick={() => setQuickAddOpen(false)}
                            className="flex min-h-9 items-center justify-between gap-2 rounded-xl px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-brand-soft hover:text-brand"
                          >
                            <span>{action.label}</span>
                            <Plus className="h-3.5 w-3.5 opacity-65" aria-hidden="true" />
                          </Link>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              )}

              {isGuest && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-gold/55 bg-gold-soft px-3 py-1 text-xs font-semibold text-gold-foreground">
                  <Compass className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                  Guest Mode
                </span>
              )}
              <div className="relative">
                <button
                  type="button"
                  aria-expanded={profileMenuOpen}
                  aria-haspopup="menu"
                  onClick={() => {
                  setQuickAddOpen(false);
                  setProfileMenuOpen((open) => !open);
                }}
                  className="flex min-h-10 items-center gap-2.5 rounded-xl border border-border bg-background px-2.5 py-1.5 text-left transition-colors hover:bg-muted/70"
                >
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary text-xs font-semibold text-primary-foreground">
                    {userInitials}
                  </span>
                  <span className="max-w-[140px] truncate text-sm font-medium text-foreground">
                    {user?.name || "Account"}
                  </span>
                  <ChevronDown
                    className={cn(
                      "h-3.5 w-3.5 text-muted-foreground transition-transform duration-150",
                      profileMenuOpen && "rotate-180",
                    )}
                    aria-hidden="true"
                  />
                </button>

                <AnimatePresence>
                  {profileMenuOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 6, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 4, scale: 0.98 }}
                      transition={{ duration: 0.16, ease: EASE_SAAS }}
                      role="menu"
                      className="absolute right-0 top-12 z-50 w-56 overflow-hidden rounded-2xl border border-border bg-card p-1.5 shadow-dialog"
                    >
                      <div className="border-b border-border px-3 py-2">
                        <p className="truncate text-xs font-semibold text-foreground">
                          {user?.name || "Signed in"}
                        </p>
                        {user?.email && (
                          <p className="truncate text-xs text-muted-foreground">
                            {user.email}
                          </p>
                        )}
                      </div>

                      <div className="pt-1">
                        {!isGuest && (
                          <Link
                            to="/settings"
                            role="menuitem"
                            onClick={() => setProfileMenuOpen(false)}
                            className="flex min-h-9 items-center gap-2.5 rounded-xl px-3 text-xs font-medium text-foreground transition-colors hover:bg-muted"
                          >
                            <Settings className="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
                            Settings
                          </Link>
                        )}
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => void handleLogout()}
                          className="flex min-h-9 w-full items-center gap-2.5 rounded-xl px-3 text-xs font-medium text-destructive transition-colors hover:bg-destructive-soft"
                        >
                          <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                          {isGuest ? "Exit Guest Mode" : "Log out"}
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* Mobile Guest Indicator + Quick Search + Hamburger Button */}
            <div className="flex shrink-0 items-center gap-1 sm:gap-1.5 lg:hidden">
              {isGuest && (
                <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-gold/55 bg-gold-soft px-2 py-0.5 text-[11px] font-semibold text-gold-foreground sm:px-2.5 sm:py-1 sm:text-xs">
                  <Compass className="h-3 w-3 text-primary sm:h-3.5 sm:w-3.5" aria-hidden="true" />
                  <span className="hidden min-[340px]:inline">Guest</span>
                </span>
              )}
              <button
                type="button"
                aria-label="Open quick jump search"
                onClick={() => setCommandOpen(true)}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border bg-background text-foreground shadow-xs transition-colors hover:bg-muted active:scale-95"
              >
                <Search className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
                aria-expanded={mobileMenuOpen}
                onClick={() => setMobileMenuOpen((current) => !current)}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border bg-background text-foreground shadow-xs transition-colors hover:bg-muted active:scale-95 sm:h-11 sm:w-11"
              >
                {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>
            </div>
          </header>

          {/* Mobile Drawer */}
          <AnimatePresence>
            {mobileMenuOpen && (
              <>
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.18 }}
                  className="fixed inset-0 top-[calc(4rem+var(--safe-area-top))] z-30 bg-[#292626]/35 backdrop-blur-[1px] lg:hidden"
                  onClick={() => setMobileMenuOpen(false)}
                />
                <motion.div
                  initial={{ opacity: 0, y: -12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.22, ease: EASE_SAAS }}
                  className="fixed inset-x-0 top-[calc(4rem+var(--safe-area-top))] z-40 border-b border-border bg-card shadow-dialog safe-area-x lg:hidden"
                >
                  <nav
                    aria-label="Mobile menu"
                    className="max-h-[calc(100dvh-4rem-var(--safe-area-top)-var(--mobile-nav-height)-var(--safe-area-bottom))] space-y-4 overflow-y-auto p-4"
                  >
                    {visibleNavGroups.map((group) => (
                      <div key={group.id} className="space-y-1">
                        <p className="px-3 pb-1 text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                          {group.label}
                        </p>
                        {group.items.map((item) => (
                          <SidebarNavItem
                            key={item.path}
                            item={item}
                            onNavigate={() => setMobileMenuOpen(false)}
                          />
                        ))}
                      </div>
                    ))}

                    <div className="border-t border-border pt-3">
                      <div
                        className="flex min-w-0 items-center gap-3 rounded-xl bg-muted/50 px-3 py-2.5"
                        aria-label="Current account"
                      >
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary text-xs font-semibold text-primary-foreground">
                          <UserRound className="h-4 w-4" aria-hidden="true" />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-medium text-foreground">
                            {user?.name || "Signed in"}
                          </span>
                          {user?.email && (
                            <span className="block truncate text-xs text-muted-foreground">
                              {user.email}
                            </span>
                          )}
                        </span>
                      </div>

                      <button
                        type="button"
                        aria-label="Log out of your account"
                        onClick={() => void handleLogout()}
                        className="mt-2 flex min-h-11 w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-destructive transition-colors hover:bg-destructive-soft"
                      >
                        <LogOut className="h-4 w-4" aria-hidden="true" />
                        <span>Log out</span>
                      </button>
                    </div>
                  </nav>
                </motion.div>
              </>
            )}
          </AnimatePresence>

          {/* Main Scroll Container */}
          <main
            ref={mainRef}
            className="min-h-0 min-w-0 flex-1 overflow-y-auto pb-[calc(var(--mobile-nav-height)+var(--safe-area-bottom)+1.25rem)] safe-area-x lg:pb-6"
          >
            <div>
              {isGuest && (
                <div
                  role="status"
                  aria-live="polite"
                  className="mx-auto w-full max-w-7xl px-3 pt-3 sm:px-6 sm:pt-4 lg:px-8"
                >
                  <div className="flex flex-col gap-2.5 rounded-2xl border border-gold/55 bg-gold-soft/90 px-3.5 py-2.5 text-xs text-foreground shadow-xs sm:flex-row sm:items-center sm:justify-between sm:px-4 sm:py-3 sm:text-sm">
                    <div className="flex min-w-0 flex-wrap items-center gap-2">
                      <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-primary px-2.5 py-0.5 text-[11px] font-semibold text-primary-foreground sm:text-xs">
                        <Compass className="h-3 w-3 sm:h-3.5 sm:w-3.5" aria-hidden="true" />
                        Guest Mode
                      </span>
                      <span className="min-w-0 break-words text-foreground">
                        You are exploring HomeBuild Tracker in read-only guest mode.
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => void handleLogout()}
                      className="inline-flex min-h-9 w-full shrink-0 items-center justify-center rounded-lg border border-primary/45 bg-card px-3.5 text-xs font-semibold text-primary transition-colors hover:bg-primary-soft sm:w-auto sm:text-sm"
                    >
                      Sign in as owner
                    </button>
                  </div>
                </div>
              )}
              <Outlet />
            </div>
          </main>

          {/* Fixed Mobile Bottom Navigation */}
          <nav
            aria-label="Mobile bottom navigation"
            className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card/95 px-[max(0.375rem,var(--safe-area-left))] pb-[var(--safe-area-bottom)] shadow-[0_-6px_24px_rgba(41,38,38,0.08)] backdrop-blur-md lg:hidden"
          >
            <div className="mx-auto flex h-[var(--mobile-nav-height)] max-w-lg items-center justify-around gap-0.5 sm:gap-1">
              {primaryMobileNav.map((item) => (
                <MobileBottomNavItem key={item.path} item={item} />
              ))}

              <button
                type="button"
                aria-label="Open all modules menu"
                onClick={() => setMobileMenuOpen((open) => !open)}
                className={cn(
                  "flex min-w-0 flex-1 flex-col items-center justify-center gap-0.5 rounded-xl px-0.5 py-1.5 text-[10px] font-medium transition-colors min-[360px]:gap-1 min-[360px]:text-[11px]",
                  mobileMenuOpen ? "text-brand" : "text-muted-foreground hover:text-foreground",
                )}
              >
                <span
                  className={cn(
                    "flex h-7 w-10 items-center justify-center rounded-full transition-colors min-[360px]:h-8 min-[360px]:w-11",
                    mobileMenuOpen ? "bg-brand-soft text-brand" : "bg-transparent",
                  )}
                >
                  <Menu className="h-[18px] w-[18px]" aria-hidden="true" />
                </span>
                <span className="truncate leading-tight">More</span>
              </button>
            </div>
          </nav>
        </div>
      </div>
      <CommandPalette
        open={commandOpen}
        isGuest={isGuest}
        onClose={() => setCommandOpen(false)}
      />
    </div>
  );
}
