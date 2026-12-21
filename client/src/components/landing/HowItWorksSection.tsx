import {
  BarChart3,
  FolderPlus,
  Home,
  ReceiptIndianRupee,
} from "lucide-react";
import { motion } from "motion/react";

import {
  EASE_LUXURY,
  LANDING_VIEWPORT,
  revealUpVariant,
  staggerGridVariant,
  staggerItemVariant,
} from "@/lib/animations";

const STEPS = [
  {
    step: "01",
    title: "Set Up Your House",
    description:
      "Create your house profile with start date, target budget bounds, floor layout, and rooms.",
    icon: Home,
  },
  {
    step: "02",
    title: "Organize Your Project",
    description:
      "Configure ordered construction stages, vendors, material catalog items, and contracts.",
    icon: FolderPlus,
  },
  {
    step: "03",
    title: "Track Every Transaction",
    description:
      "Record contractor payments, site expenses, material deliveries, and attach uploaded bills.",
    icon: ReceiptIndianRupee,
  },
  {
    step: "04",
    title: "Monitor Your Progress",
    description:
      "Review stage completion, budget utilization, supplier balances, and pending verifications.",
    icon: BarChart3,
  },
] as const;

export default function HowItWorksSection() {
  return (
    <section
      id="how-it-works"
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
            How It Works
          </span>
          <h2 className="mt-4 text-[28px] leading-[1.2] font-bold tracking-tight text-foreground sm:text-4xl">
            Your Construction Journey, Simplified.
          </h2>
          <p className="mt-3.5 text-[15px] leading-relaxed text-muted-foreground sm:text-base">
            Four structured steps from initial house setup to transparent milestone
            and budget tracking.
          </p>
        </motion.div>

        <div className="relative mt-12">
          {/* Connecting Line — Desktop Horizontal */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-[12.5%] right-[12.5%] top-8 hidden h-0.5 overflow-hidden bg-border lg:block"
          >
            <motion.div
              initial={{ scaleX: 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={LANDING_VIEWPORT}
              transition={{ duration: 0.9, ease: EASE_LUXURY }}
              style={{ transformOrigin: "0% 50%" }}
              className="h-full w-full bg-gradient-to-r from-[#6F1029] via-[#7B1530] to-[#B9A17D]"
            />
          </div>

          <motion.div
            variants={staggerGridVariant}
            initial="hidden"
            whileInView="visible"
            viewport={LANDING_VIEWPORT}
            className="grid grid-cols-1 gap-6 lg:grid-cols-4 lg:gap-5"
          >
            {STEPS.map((item, idx) => {
              const Icon = item.icon;
              return (
                <motion.article
                  key={item.step}
                  variants={staggerItemVariant}
                  className="relative flex gap-4 lg:flex-col lg:items-center lg:text-center"
                >
                  {/* Vertical connecting line on mobile/tablet */}
                  {idx < STEPS.length - 1 && (
                    <span
                      aria-hidden="true"
                      className="absolute left-7 top-16 h-[calc(100%-2.5rem)] w-0.5 bg-border lg:hidden"
                    />
                  )}

                  <div className="relative z-10 flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-primary/25 bg-card text-primary shadow-card lg:h-16 lg:w-16">
                    <Icon className="h-6 w-6" aria-hidden="true" />
                    <span className="absolute -right-2 -top-2 flex h-6.5 min-w-6.5 items-center justify-center rounded-full bg-primary px-1.5 text-xs font-bold text-primary-foreground shadow-xs">
                      {item.step}
                    </span>
                  </div>

                  <div className="min-w-0 flex-1 rounded-2xl border border-border bg-surface-secondary/75 p-4 sm:p-5 lg:mt-2 lg:p-6">
                    <h3 className="text-lg font-semibold text-foreground">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-[15px] leading-relaxed text-muted-foreground">
                      {item.description}
                    </p>
                  </div>
                </motion.article>
              );
            })}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
