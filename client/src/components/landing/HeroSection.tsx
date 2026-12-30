import { useEffect, useRef } from "react";
import gsap from "gsap";
import {
  ArrowRight,
  CheckCircle2,
  Compass,
  CreditCard,
  Hammer,
  Loader2,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { motion, useScroll, useTransform } from "motion/react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  heroLineVariant,
  heroStaggerContainer,
  prefersReducedMotion,
} from "@/lib/animations";
import {
  LANDING_RECENT_TRANSACTIONS,
  formatInr,
} from "./demoData";

interface HeroSectionProps {
  isGuestLoading: boolean;
  isAuthenticated: boolean;
  onExploreGuest: () => void;
  onDiscoverFeatures: () => void;
}

export default function HeroSection({
  isGuestLoading,
  isAuthenticated,
  onExploreGuest,
  onDiscoverFeatures,
}: HeroSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const previewCardRef = useRef<HTMLDivElement | null>(null);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });

  const floatCardY = useTransform(scrollYProgress, [0, 1], [0, -32]);
  const floatCardSecondaryY = useTransform(scrollYProgress, [0, 1], [0, 26]);
  const bgShapeY = useTransform(scrollYProgress, [0, 1], [0, 48]);

  useEffect(() => {
    const el = previewCardRef.current;
    if (!el || prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        { opacity: 0.92, y: 18, scale: 0.985 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.65,
          delay: 0.08,
          ease: "power3.out",
        },
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="home"
      ref={sectionRef}
      className="relative overflow-x-clip border-b border-border/70 bg-background py-14 sm:py-20 lg:py-24"
    >
      {/* Subtle Background Architectural Grid & Burgundy / Gold Ambient Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.45]"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(111, 16, 41, 0.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(111, 16, 41, 0.04) 1px, transparent 1px)",
          backgroundSize: "44px 44px",
        }}
      />
      <motion.div
        aria-hidden="true"
        style={{ y: bgShapeY }}
        className="pointer-events-none absolute -top-28 right-[-8%] h-[420px] w-[420px] rounded-full bg-[radial-gradient(circle,rgba(111,16,41,0.12)_0%,rgba(185,161,125,0.08)_45%,transparent_72%)] blur-2xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-28 left-[-6%] h-[320px] w-[320px] rounded-full bg-[radial-gradient(circle,rgba(185,161,125,0.18)_0%,transparent_70%)] blur-2xl"
      />

      <div className="relative mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:gap-10 lg:px-8">
        {/* Left Copy Column */}
        <motion.div
          variants={heroStaggerContainer}
          initial="hidden"
          animate="visible"
          className="lg:col-span-6"
        >
          <motion.div variants={heroLineVariant}>
            <span className="inline-flex max-w-full flex-wrap items-center gap-2 rounded-full border border-gold/55 bg-gold-soft px-3.5 py-1.5 text-left text-xs font-semibold leading-snug tracking-wider text-gold-foreground uppercase sm:px-4">
              <Sparkles className="h-3.5 w-3.5 shrink-0 text-primary" aria-hidden="true" />
              SMART HOME CONSTRUCTION MANAGEMENT
            </span>
          </motion.div>

          <motion.h1
            variants={heroLineVariant}
            className="mt-5 break-words text-[30px] leading-[1.14] font-bold tracking-tight text-foreground min-[360px]:text-[34px] sm:text-5xl sm:leading-[1.1] lg:text-[54px] lg:leading-[1.08]"
          >
            Your Home Construction Journey.{" "}
            <span className="text-primary">
              Under Control.
            </span>
          </motion.h1>

          <motion.p
            variants={heroLineVariant}
            className="mt-5 max-w-xl text-base leading-[1.65] text-muted-foreground sm:text-[17px]"
          >
            From construction progress to every payment and expense, manage your entire
            home-building journey with one beautifully organized platform.
          </motion.p>

          <motion.div
            variants={heroLineVariant}
            className="mt-8 flex flex-col gap-3.5 sm:flex-row sm:items-center"
          >
            <Button
              type="button"
              size="lg"
              disabled={isGuestLoading}
              onClick={onExploreGuest}
              className="w-full sm:w-auto"
            >
              {isGuestLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  Launching Workspace…
                </>
              ) : (
                <>
                  <Compass className="h-4 w-4" aria-hidden="true" />
                  {isAuthenticated ? "Open Dashboard" : "Explore the Dashboard"}
                </>
              )}
            </Button>

            <Button
              type="button"
              variant="outline"
              size="lg"
              onClick={onDiscoverFeatures}
              className="w-full sm:w-auto"
            >
              Discover Features
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </motion.div>

          <motion.p
            variants={heroLineVariant}
            className="mt-4 flex items-center gap-2 text-sm font-medium text-muted-foreground"
          >
            <CheckCircle2 className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
            Explore the platform with read-only guest access.
          </motion.p>
        </motion.div>

        {/* Right Interactive Product Preview Column */}
        <div className="relative min-w-0 lg:col-span-6">
          <div
            ref={previewCardRef}
            className="relative rounded-3xl border border-border bg-card p-3.5 shadow-dialog min-[360px]:p-5 sm:p-6"
          >
            {/* Preview Top Header */}
            <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-2xl bg-gradient-to-r from-[#292626] via-[#6F1029] to-[#7B1530] p-3.5 text-white sm:gap-3 sm:p-5">
              <div className="min-w-0">
                <p className="text-[11px] font-semibold tracking-wider text-gold-soft uppercase sm:text-xs">
                  Sample House Project
                </p>
                <p className="mt-0.5 break-words text-base font-bold tracking-tight text-white sm:text-xl">
                  Lotus Courtyard Residence
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/15 px-3 py-1 text-xs font-semibold text-white">
                <span className="h-2 w-2 rounded-full bg-emerald-400" />
                In Progress · Stage 4 of 7
              </span>
            </div>

            {/* KPI Row */}
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="rounded-2xl border border-border bg-surface-secondary p-4">
                <p className="text-xs font-semibold text-muted-foreground uppercase">
                  Total Spending
                </p>
                <p className="mt-1.5 text-lg font-bold text-foreground tabular-nums">
                  {formatInr(3080000)}
                </p>
              </div>
              <div className="rounded-2xl border border-border bg-surface-secondary p-4">
                <p className="text-xs font-semibold text-muted-foreground uppercase">
                  Total Paid
                </p>
                <p className="mt-1.5 text-lg font-bold text-primary tabular-nums">
                  {formatInr(2820000)}
                </p>
              </div>
              <div className="rounded-2xl border border-gold/45 bg-gold-soft/80 p-4">
                <p className="text-xs font-semibold text-gold-foreground uppercase">
                  Outstanding
                </p>
                <p className="mt-1.5 text-lg font-bold text-foreground tabular-nums">
                  {formatInr(485000)}
                </p>
              </div>
            </div>

            {/* Construction Progress Meter */}
            <div className="mt-4 rounded-2xl border border-border bg-card p-4">
              <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 text-sm">
                <span className="inline-flex items-center gap-2 font-semibold text-foreground">
                  <Hammer className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                  Overall Construction Progress
                </span>
                <span className="font-bold text-primary tabular-nums">57% Completed</span>
              </div>
              <div className="mt-2.5 h-2.5 w-full overflow-hidden rounded-full bg-primary-soft">
                <div className="h-full w-[57%] rounded-full bg-gradient-to-r from-[#6F1029] to-[#B9A17D]" />
              </div>
            </div>

            {/* Recent Transactions Preview */}
            <div className="mt-4 space-y-2.5">
              <p className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                Recent Transactions (Sample)
              </p>
              {LANDING_RECENT_TRANSACTIONS.map((tx) => (
                <div
                  key={tx.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border/80 bg-surface-secondary/75 px-3.5 py-2.5 text-sm"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold text-foreground">{tx.title}</p>
                    <p className="truncate text-xs text-muted-foreground">
                      {tx.reference} · {tx.date}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2.5">
                    <Badge
                      variant={tx.status === "VERIFIED" ? "success" : "warning"}
                    >
                      {tx.status === "VERIFIED" ? "Verified" : "Pending"}
                    </Badge>
                    <span className="font-bold text-foreground tabular-nums">
                      {formatInr(tx.amount)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Non-overlapping Supporting Highlight Cards Below Preview */}
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <motion.div
              style={{ y: floatCardY }}
              className="flex items-center gap-3 rounded-2xl border border-gold/50 bg-card px-4 py-3.5 shadow-card"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gold-soft text-gold-foreground">
                <TrendingUp className="h-4.5 w-4.5 text-primary" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="text-xs font-medium text-muted-foreground">
                  Budget Utilization
                </p>
                <p className="text-sm font-bold text-foreground tabular-nums">
                  68.4% of Target Range
                </p>
              </div>
            </motion.div>

            <motion.div
              style={{ y: floatCardSecondaryY }}
              className="flex items-center gap-3 rounded-2xl border border-primary/25 bg-card px-4 py-3.5 shadow-card"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary">
                <CreditCard className="h-4.5 w-4.5" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="text-xs font-medium text-muted-foreground">
                  Active Vendors &amp; Contracts
                </p>
                <p className="text-sm font-bold text-foreground">
                  Verified Ledger Synced
                </p>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
