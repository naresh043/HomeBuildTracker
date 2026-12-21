import { Compass, Loader2, LogIn, ShieldCheck } from "lucide-react";
import { motion } from "motion/react";
import { Link } from "react-router-dom";

import { LANDING_VIEWPORT, revealUpVariant } from "@/lib/animations";

interface GuestAccessSectionProps {
  isGuestLoading: boolean;
  onExploreGuest: () => void;
}

export default function GuestAccessSection({
  isGuestLoading,
  onExploreGuest,
}: GuestAccessSectionProps) {
  return (
    <section id="guest-access" className="py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          variants={revealUpVariant}
          initial="hidden"
          whileInView="visible"
          viewport={LANDING_VIEWPORT}
          className="relative overflow-hidden rounded-3xl border border-[#7B1530] bg-gradient-to-br from-[#6F1029] via-[#7B1530] to-[#540A1E] p-5 text-white shadow-dialog sm:p-10 lg:p-12"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-[#B9A17D]/20 blur-2xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-20 left-10 h-56 w-56 rounded-full bg-[#B9A17D]/12 blur-2xl"
          />

          <div className="relative mx-auto max-w-3xl text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#B9A17D]/55 bg-[#B9A17D]/20 px-4 py-1 text-xs font-semibold tracking-wider text-[#F3EBDD] uppercase">
              <ShieldCheck className="h-4 w-4 text-[#F3EBDD]" aria-hidden="true" />
              Read-Only Demo Workspace
            </span>

            <h2 className="mt-4 text-[28px] leading-[1.2] font-bold tracking-tight text-white sm:text-4xl">
              Take a Look Around Before You Get Started.
            </h2>

            <p className="mt-3.5 text-[15px] leading-relaxed text-[#F5EEEE] sm:text-base">
              Explore the HomeBuild Tracker experience using our read-only guest
              account and discover how construction management can become more
              organized.
            </p>

            <div className="mt-8 flex flex-col justify-center gap-3.5 sm:flex-row sm:items-center">
              <button
                type="button"
                disabled={isGuestLoading}
                onClick={onExploreGuest}
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#B9A17D] px-6 text-[15px] font-semibold text-[#292626] shadow-sm transition-all duration-150 hover:bg-[#cbb594] active:scale-[0.985] disabled:pointer-events-none disabled:opacity-60"
              >
                {isGuestLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    Opening Guest Session…
                  </>
                ) : (
                  <>
                    <Compass className="h-4 w-4" aria-hidden="true" />
                    Explore as Guest
                  </>
                )}
              </button>

              <Link
                to="/login"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-[#F3EBDD]/60 bg-white/15 px-6 text-[15px] font-semibold text-white transition-colors hover:bg-white/25"
              >
                <LogIn className="h-4 w-4" aria-hidden="true" />
                Login to Your Account
              </Link>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
