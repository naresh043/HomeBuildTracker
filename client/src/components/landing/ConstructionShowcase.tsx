import { CalendarDays, CheckCircle2, Circle, Clock3, Hammer } from "lucide-react";
import { motion } from "motion/react";

import { Badge } from "@/components/ui/badge";
import {
  EASE_LUXURY,
  LANDING_VIEWPORT,
  revealUpVariant,
  staggerGridVariant,
  staggerItemVariant,
} from "@/lib/animations";
import { LANDING_STAGE_TIMELINE } from "./demoData";

export default function ConstructionShowcase() {
  return (
    <section className="border-y border-border/70 bg-card py-16 sm:py-24">
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
        {/* Left Timeline Showcase */}
        <motion.div
          variants={revealUpVariant}
          initial="hidden"
          whileInView="visible"
          viewport={LANDING_VIEWPORT}
          className="order-2 min-w-0 rounded-3xl border border-border bg-surface-secondary/75 p-5 shadow-dialog sm:p-7 lg:order-1 lg:col-span-7"
        >
          <div className="rounded-2xl border border-border bg-card p-4 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="inline-flex items-center gap-2 text-sm font-semibold text-foreground">
                <Hammer className="h-4 w-4 text-primary" aria-hidden="true" />
                Construction Stage Completion
              </span>
              <Badge variant="brand">3 Completed · 2 Active</Badge>
            </div>

            <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-primary-soft">
              <motion.div
                initial={{ width: 0 }}
                whileInView={{ width: "57%" }}
                viewport={LANDING_VIEWPORT}
                transition={{ duration: 0.9, ease: EASE_LUXURY }}
                className="h-full rounded-full bg-gradient-to-r from-[#6F1029] to-[#B9A17D]"
              />
            </div>

            <div className="mt-2.5 flex flex-wrap items-center justify-between text-xs text-muted-foreground">
              <span>Illustrative stage schedule</span>
              <span className="font-semibold text-foreground tabular-nums">57% Complete</span>
            </div>
          </div>

          <motion.div
            variants={staggerGridVariant}
            initial="hidden"
            whileInView="visible"
            viewport={LANDING_VIEWPORT}
            className="mt-4 space-y-2.5"
          >
            {LANDING_STAGE_TIMELINE.map((stage) => {
              const isCompleted = stage.status === "COMPLETED";
              const isActive = stage.status === "IN_PROGRESS";

              return (
                <motion.div
                  key={stage.order}
                  variants={staggerItemVariant}
                  className="flex items-start gap-3.5 rounded-2xl border border-border bg-card p-3.5 shadow-card transition-colors hover:border-primary/25"
                >
                  <span
                    className={
                      isCompleted
                        ? "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-success-soft text-success"
                        : isActive
                          ? "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary"
                          : "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-muted text-muted-foreground"
                    }
                  >
                    {isCompleted ? (
                      <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    ) : isActive ? (
                      <Clock3 className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Circle className="h-4 w-4" aria-hidden="true" />
                    )}
                  </span>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-[15px] font-semibold text-foreground">
                        Stage {stage.order} · {stage.name}
                      </p>
                      <Badge
                        variant={
                          isCompleted
                            ? "success"
                            : isActive
                              ? "brand"
                              : "neutral"
                        }
                      >
                        {isCompleted
                          ? "Completed"
                          : isActive
                            ? "In Progress"
                            : "Upcoming"}
                      </Badge>
                    </div>
                    <p className="mt-1 text-sm text-muted-foreground">{stage.note}</p>
                    <p className="mt-1.5 inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                      <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
                      {stage.dates}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </motion.div>
        </motion.div>

        {/* Right Copy */}
        <motion.div
          variants={revealUpVariant}
          initial="hidden"
          whileInView="visible"
          viewport={LANDING_VIEWPORT}
          className="order-1 lg:order-2 lg:col-span-5"
        >
          <span className="inline-flex items-center rounded-full border border-gold/55 bg-gold-soft px-3.5 py-1 text-xs font-semibold tracking-wider text-gold-foreground uppercase">
            Construction Timeline
          </span>
          <h2 className="mt-4 text-[28px] leading-[1.2] font-bold tracking-tight text-foreground sm:text-4xl">
            Every Stage. Every Milestone. One Clear View.
          </h2>
          <p className="mt-3.5 text-[15px] leading-relaxed text-muted-foreground sm:text-base">
            Initialize default construction phases or customize your own sequence. Keep
            notes, dates, and status transitions aligned so your family always knows
            what has been finished and what comes next.
          </p>

          <ul className="mt-6 space-y-3.5 text-[15px] text-foreground">
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
              <span>Drag-and-drop and keyboard-accessible stage reordering</span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
              <span>Filter milestones by status or search stage notes quickly</span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
              <span>Attribute every payment, expense, and delivery to its stage</span>
            </li>
          </ul>
        </motion.div>
      </div>
    </section>
  );
}
