import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";

import { EASE_LUXURY, LANDING_VIEWPORT, revealUpVariant } from "@/lib/animations";
import { cn } from "@/lib/utils";
import { LANDING_FAQ_ITEMS } from "./demoData";

export default function FAQSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section id="faq" className="py-16 sm:py-24">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <motion.div
          variants={revealUpVariant}
          initial="hidden"
          whileInView="visible"
          viewport={LANDING_VIEWPORT}
          className="text-center"
        >
          <span className="inline-flex items-center rounded-full border border-gold/55 bg-gold-soft px-3.5 py-1 text-xs font-semibold tracking-wider text-gold-foreground uppercase">
            Questions &amp; Answers
          </span>
          <h2 className="mt-4 text-[28px] leading-[1.2] font-bold tracking-tight text-foreground sm:text-4xl">
            Frequently Asked Questions
          </h2>
          <p className="mt-3.5 text-[15px] leading-relaxed text-muted-foreground sm:text-base">
            Clear answers about what HomeBuild Tracker supports and how guest access works.
          </p>
        </motion.div>

        <div className="mt-10 space-y-3.5">
          {LANDING_FAQ_ITEMS.map((item, idx) => {
            const isOpen = openIndex === idx;
            const panelId = `faq-panel-${idx}`;
            const buttonId = `faq-button-${idx}`;

            return (
              <div
                key={item.question}
                className={cn(
                  "overflow-hidden rounded-2xl border bg-card transition-colors",
                  isOpen ? "border-primary/40 shadow-card" : "border-border",
                )}
              >
                <h3>
                  <button
                    id={buttonId}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => setOpenIndex(isOpen ? null : idx)}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4.5 text-left text-[15px] font-semibold text-foreground transition-colors hover:bg-surface-secondary/75 sm:px-6 sm:text-[17px]"
                  >
                    <span>{item.question}</span>
                    <ChevronDown
                      className={cn(
                        "h-4.5 w-4.5 shrink-0 text-primary transition-transform duration-200",
                        isOpen && "rotate-180",
                      )}
                      aria-hidden="true"
                    />
                  </button>
                </h3>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      id={panelId}
                      role="region"
                      aria-labelledby={buttonId}
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.24, ease: EASE_LUXURY }}
                      className="overflow-hidden"
                    >
                      <p className="border-t border-border/75 px-5 py-4.5 text-[15px] leading-[1.65] text-muted-foreground sm:px-6">
                        {item.answer}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
