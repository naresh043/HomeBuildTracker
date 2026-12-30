import { useEffect, useState } from "react";
import { ArrowRight, Home, Loader2, Menu, X } from "lucide-react";
import { AnimatePresence, motion, useScroll, useSpring } from "motion/react";
import { Link } from "react-router-dom";

import { Button } from "@/components/ui/button";
import { EASE_LUXURY } from "@/lib/animations";
import { cn } from "@/lib/utils";

interface LandingNavbarProps {
  isGuestLoading: boolean;
  onExploreGuest: () => void;
  onNavigateSection: (sectionId: string) => void;
}

const NAV_LINKS = [
  { id: "home", label: "Home" },
  { id: "features", label: "Features" },
  { id: "how-it-works", label: "How It Works" },
  { id: "benefits", label: "Benefits" },
  { id: "faq", label: "FAQ" },
] as const;

export default function LandingNavbar({
  isGuestLoading,
  onExploreGuest,
  onNavigateSection,
}: LandingNavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 32,
    restDelta: 0.001,
  });

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleNavClick = (sectionId: string) => {
    setMobileOpen(false);
    onNavigateSection(sectionId);
  };

  return (
    <header
      className={cn(
        "sticky top-0 z-50 w-full transition-all duration-200 safe-area-top",
        scrolled
          ? "border-b border-border bg-card/92 shadow-card backdrop-blur-md"
          : "border-b border-transparent bg-background/80 backdrop-blur-xs",
      )}
    >
      {/* Reading Scroll Progress Indicator */}
      <motion.div
        aria-hidden="true"
        style={{ scaleX: smoothProgress, transformOrigin: "0% 50%" }}
        className="h-[2.5px] w-full bg-gradient-to-r from-[#6F1029] via-[#7B1530] to-[#B9A17D]"
      />

      <div className="mx-auto flex h-[64px] max-w-7xl items-center justify-between gap-2.5 px-3 sm:h-[68px] sm:gap-4 sm:px-6 lg:px-8">
        {/* Left Branding */}
        <button
          type="button"
          onClick={() => handleNavClick("home")}
          className="flex min-w-0 items-center gap-3 rounded-xl text-left focus-visible:ring-2 focus-visible:ring-ring"
        >
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#6F1029] to-[#7B1530] text-white shadow-xs">
            <Home className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="min-w-0">
            <span className="block truncate text-base font-bold tracking-tight text-foreground sm:text-[17px]">
              HomeBuild Tracker
            </span>
            <span className="hidden truncate text-xs font-medium text-muted-foreground sm:block">
              Sanjeev&apos;s HomeTracker
            </span>
          </span>
        </button>

        {/* Center Anchor Navigation */}
        <nav aria-label="Landing sections" className="hidden items-center gap-1 lg:flex">
          {NAV_LINKS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNavClick(item.id)}
              className="min-h-10 rounded-xl px-3.5 py-2 text-[15px] font-medium text-foreground/85 transition-colors hover:bg-primary-soft/75 hover:text-primary"
            >
              {item.label}
            </button>
          ))}
        </nav>

        {/* Right Actions */}
        <div className="hidden items-center gap-3 lg:flex">
          <Link
            to="/login"
            className="inline-flex min-h-11 items-center justify-center rounded-xl border border-border bg-card px-4.5 text-[15px] font-semibold text-foreground shadow-xs transition-colors hover:border-primary/40 hover:bg-primary-soft hover:text-primary"
          >
            Login
          </Link>
          <Button
            type="button"
            size="default"
            disabled={isGuestLoading}
            onClick={onExploreGuest}
          >
            {isGuestLoading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                Opening…
              </>
            ) : (
              <>
                Get Started
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </>
            )}
          </Button>
        </div>

        {/* Mobile Menu Trigger */}
        <button
          type="button"
          aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={mobileOpen}
          onClick={() => setMobileOpen((current) => !current)}
          className="flex h-11 w-11 items-center justify-center rounded-xl border border-border bg-card text-foreground shadow-xs transition-colors hover:bg-muted lg:hidden"
        >
          {mobileOpen ? (
            <X className="h-5 w-5" aria-hidden="true" />
          ) : (
            <Menu className="h-5 w-5" aria-hidden="true" />
          )}
        </button>
      </div>

      {/* Animated Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.24, ease: EASE_LUXURY }}
            className="overflow-hidden border-t border-border bg-card shadow-dialog lg:hidden"
          >
            <nav
              aria-label="Mobile landing navigation"
              className="mx-auto flex max-w-7xl flex-col gap-1 px-4 py-4 sm:px-6"
            >
              {NAV_LINKS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  className="flex min-h-11 items-center rounded-xl px-3.5 text-left text-base font-medium text-foreground transition-colors hover:bg-primary-soft hover:text-primary"
                >
                  {item.label}
                </button>
              ))}

              <div className="mt-3 grid grid-cols-1 gap-2.5 border-t border-border pt-3 min-[360px]:grid-cols-2">
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex min-h-12 items-center justify-center rounded-xl border border-primary/50 bg-card px-4 text-[15px] font-semibold text-primary transition-colors hover:bg-primary-soft"
                >
                  Login
                </Link>
                <Button
                  type="button"
                  size="lg"
                  disabled={isGuestLoading}
                  onClick={() => {
                    setMobileOpen(false);
                    onExploreGuest();
                  }}
                >
                  {isGuestLoading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      Opening…
                    </>
                  ) : (
                    "Get Started"
                  )}
                </Button>
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
