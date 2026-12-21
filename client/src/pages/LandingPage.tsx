import { useEffect, useRef, useState } from "react";
import Lenis from "lenis";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";

import ConstructionShowcase from "@/components/landing/ConstructionShowcase";
import DashboardShowcase from "@/components/landing/DashboardShowcase";
import FAQSection from "@/components/landing/FAQSection";
import FeaturesSection from "@/components/landing/FeaturesSection";
import FinalCTA from "@/components/landing/FinalCTA";
import FinancialShowcase from "@/components/landing/FinancialShowcase";
import GuestAccessSection from "@/components/landing/GuestAccessSection";
import HeroSection from "@/components/landing/HeroSection";
import HowItWorksSection from "@/components/landing/HowItWorksSection";
import InteractiveDemo from "@/components/landing/InteractiveDemo";
import LandingFooter from "@/components/landing/LandingFooter";
import LandingNavbar from "@/components/landing/LandingNavbar";
import SecuritySection from "@/components/landing/SecuritySection";
import ValueProposition from "@/components/landing/ValueProposition";
import { guestLogin } from "@/features/auth/authSlice";
import { selectIsAuthenticated } from "@/features/auth/auth.selectors";
import { prefersReducedMotion } from "@/lib/animations";
import { queryClient } from "@/lib/queryClient";
import { useAppDispatch, useAppSelector } from "@/store/hooks";

export default function LandingPage() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const isAuthenticated = useAppSelector(selectIsAuthenticated);
  const [isGuestLoading, setIsGuestLoading] = useState(false);

  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    if (prefersReducedMotion()) return;

    const lenis = new Lenis({
      duration: 1.0,
      smoothWheel: true,
      touchMultiplier: 1.05,
    });
    lenisRef.current = lenis;

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = window.requestAnimationFrame(raf);
    };
    rafId = window.requestAnimationFrame(raf);

    return () => {
      window.cancelAnimationFrame(rafId);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (!element) return;

    if (lenisRef.current && !prefersReducedMotion()) {
      lenisRef.current.scrollTo(element, { offset: -68 });
      return;
    }

    element.scrollIntoView({
      behavior: prefersReducedMotion() ? "auto" : "smooth",
      block: "start",
    });
  };

  const handleExploreGuest = async () => {
    if (isAuthenticated) {
      navigate("/dashboard");
      return;
    }

    setIsGuestLoading(true);
    try {
      const result = await dispatch(guestLogin());
      if (guestLogin.fulfilled.match(result)) {
        queryClient.clear();
        toast.success("Exploring HomeBuild Tracker in read-only Guest Mode");
        navigate("/dashboard");
        return;
      }

      if (guestLogin.rejected.match(result)) {
        toast.error(
          typeof result.payload === "string"
            ? result.payload
            : "Unable to start guest demo session.",
        );
      }
    } finally {
      setIsGuestLoading(false);
    }
  };

  return (
    <div className="min-h-app-shell bg-background text-foreground">
      <LandingNavbar
        isGuestLoading={isGuestLoading}
        onExploreGuest={() => void handleExploreGuest()}
        onNavigateSection={scrollToSection}
      />

      <main>
        <HeroSection
          isGuestLoading={isGuestLoading}
          isAuthenticated={isAuthenticated}
          onExploreGuest={() => void handleExploreGuest()}
          onDiscoverFeatures={() => scrollToSection("features")}
        />

        <DashboardShowcase />

        <ValueProposition />

        <FeaturesSection />

        <HowItWorksSection />

        <FinancialShowcase />

        <ConstructionShowcase />

        <SecuritySection />

        <InteractiveDemo />

        <GuestAccessSection
          isGuestLoading={isGuestLoading}
          onExploreGuest={() => void handleExploreGuest()}
        />

        <FAQSection />

        <FinalCTA
          isGuestLoading={isGuestLoading}
          onExploreGuest={() => void handleExploreGuest()}
        />
      </main>

      <LandingFooter
        onNavigateSection={scrollToSection}
        onExploreGuest={() => void handleExploreGuest()}
      />
    </div>
  );
}
