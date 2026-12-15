import {
  ClipboardCheck,
  FolderKanban,
  Hammer,
  IndianRupee,
} from "lucide-react";
import { motion } from "motion/react";

import {
  LANDING_VIEWPORT,
  revealUpVariant,
  staggerGridVariant,
  staggerItemVariant,
} from "@/lib/animations";

const BENEFITS = [
  {
    title: "Complete Financial Visibility",
    description:
      "Monitor verified payments, site expenses, advance commitments, and unpaid contractor or supplier balances in one view.",
    icon: IndianRupee,
    toneClass: "bg-primary-soft text-primary",
  },
  {
    title: "Construction Progress Tracking",
    description:
      "Follow every construction stage from excavation to handover with ordered milestones, notes, and completion metrics.",
    icon: Hammer,
    toneClass: "bg-gold-soft text-gold-foreground",
  },
  {
    title: "Organized Project Records",
    description:
      "Keep bills, invoices, PDFs, and delivery receipts stored alongside the exact transactions and stages they support.",
    icon: FolderKanban,
    toneClass: "bg-primary-soft text-primary",
  },
  {
    title: "Better Vendor Coordination",
    description:
      "Separate contracts from supplier material agreements so installments, deliveries, and remaining dues never get mixed up.",
    icon: ClipboardCheck,
    toneClass: "bg-gold-soft text-gold-foreground",
  },
] as const;

export default function ValueProposition() {
  return (
    <section
      id="benefits"
      className="border-y border-border/70 bg-card py-16 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          variants={revealUpVariant}
          initial="hidden"
          whileInView="visible"
          viewport={LANDING_VIEWPORT}
          className="mx-auto max-w-2xl text-center"
        >
          <span className="inline-flex items-center rounded-full border border-gold/55 bg-gold-soft px-3.5 py-1 text-xs font-semibold tracking-wider text-gold-foreground uppercase">
            Why HomeBuild Tracker
          </span>
          <h2 className="mt-4 text-[28px] leading-[1.2] font-bold tracking-tight text-foreground sm:text-4xl">
            Everything You Need to Manage Your Home Construction.
          </h2>
          <p className="mt-3.5 text-[15px] leading-relaxed text-muted-foreground sm:text-base">
            Keep every important part of your construction project connected,
            organized, and easy to monitor.
          </p>
        </motion.div>

        <motion.div
          variants={staggerGridVariant}
          initial="hidden"
          whileInView="visible"
          viewport={LANDING_VIEWPORT}
          className="mt-10 grid grid-cols-1 gap-5 sm:mt-12 sm:grid-cols-2 lg:grid-cols-4"
        >
          {BENEFITS.map((benefit) => {
            const Icon = benefit.icon;
            return (
              <motion.article
                key={benefit.title}
                variants={staggerItemVariant}
                className="group flex h-full flex-col rounded-2xl border border-border bg-background/60 p-6 shadow-card transition-all duration-200 hover:-translate-y-1 hover:border-primary/35 hover:bg-card hover:shadow-card-hover"
              >
                <span
                  className={`flex h-11 w-11 items-center justify-center rounded-xl transition-transform duration-200 group-hover:scale-105 ${benefit.toneClass}`}
                >
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="mt-4 text-lg font-semibold leading-snug text-foreground">
                  {benefit.title}
                </h3>
                <p className="mt-2 text-[15px] leading-relaxed text-muted-foreground">
                  {benefit.description}
                </p>
              </motion.article>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}
