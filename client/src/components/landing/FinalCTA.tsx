import { ArrowRight, Compass, Loader2 } from "lucide-react";
import { motion } from "motion/react";
import { Link } from "react-router-dom";

import { LANDING_VIEWPORT, revealUpVariant } from "@/lib/animations";

interface FinalCTAProps {
  isGuestLoading: boolean;
  onExploreGuest: () => void;
}

export default function FinalCTA({
  isGuestLoading,
  onExploreGuest,
}: FinalCTAProps) {
  return (
    <section className="relative overflow-hidden border-t border-border bg-gradient-to-br from-[#6F1029] via-[#7B1530] to-[#4E091B] py-16 text-white sm:py-24">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-0 h-64 w-[520px] -translate-x-1/2 rounded-full bg-[#B9A17D]/15 blur-3xl"
      />

      <motion.div
        variants={revealUpVariant}
        initial="hidden"
        whileInView="visible"
        viewport={LANDING_VIEWPORT}
        className="relative mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8"
      >
        <span className="inline-flex items-center rounded-full border border-[#B9A17D]/55 bg-[#B9A17D]/20 px-3.5 py-1 text-xs font-semibold tracking-wider text-[#F3EBDD] uppercase">
          Ready When You Are
        </span>

        <h2 className="mt-4 text-[30px] leading-[1.15] font-bold tracking-tight text-white sm:text-5xl">
          Build With Confidence.{" "}
          <span className="text-[#F3EBDD]">Track With Clarity.</span>
        </h2>

        <p className="mx-auto mt-4 max-w-2xl text-[15px] leading-relaxed text-[#F5EEEE] sm:text-base">
          Bring your construction progress, finances, vendors, and important records
          together in one organized workspace.
        </p>

        <div className="mt-8 flex flex-col justify-center gap-3.5 sm:flex-row sm:items-center">
          <Link
            to="/login"
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-white px-6 text-[15px] font-semibold text-[#6F1029] shadow-sm transition-all duration-150 hover:bg-[#F3EBDD] active:scale-[0.985]"
          >
            Get Started
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>

          <button
            type="button"
            disabled={isGuestLoading}
            onClick={onExploreGuest}
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-[#F3EBDD]/65 bg-white/10 px-6 text-[15px] font-semibold text-white transition-colors hover:bg-white/20 disabled:pointer-events-none disabled:opacity-60"
          >
            {isGuestLoading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                Opening Guest Mode…
              </>
            ) : (
              <>
                <Compass className="h-4 w-4" aria-hidden="true" />
                Explore as Guest
              </>
            )}
          </button>
        </div>
      </motion.div>
    </section>
  );
}
