import { useState } from "react";
import {
  BarChart3,
  CheckCircle2,
  Clock3,
  CreditCard,
  Hammer,
  Package,
  ReceiptText,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";

import { Badge } from "@/components/ui/badge";
import { EASE_LUXURY, LANDING_VIEWPORT, revealUpVariant } from "@/lib/animations";
import { cn } from "@/lib/utils";
import { formatInr } from "./demoData";

type DemoTabId = "dashboard" | "construction" | "payments" | "expenses" | "materials";

const DEMO_TABS: ReadonlyArray<{
  id: DemoTabId;
  label: string;
  icon: typeof BarChart3;
}> = [
  { id: "dashboard", label: "Dashboard", icon: BarChart3 },
  { id: "construction", label: "Construction", icon: Hammer },
  { id: "payments", label: "Payments", icon: CreditCard },
  { id: "expenses", label: "Expenses", icon: ReceiptText },
  { id: "materials", label: "Materials", icon: Package },
];

export default function InteractiveDemo() {
  const [activeTab, setActiveTab] = useState<DemoTabId>("dashboard");

  return (
    <section className="py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <motion.div
          variants={revealUpVariant}
          initial="hidden"
          whileInView="visible"
          viewport={LANDING_VIEWPORT}
          className="mx-auto max-w-2xl text-center"
        >
          <span className="inline-flex items-center rounded-full border border-primary/25 bg-primary-soft px-3.5 py-1 text-xs font-semibold tracking-wider text-primary uppercase">
            Interactive Tour
          </span>
          <h2 className="mt-4 text-[28px] leading-[1.2] font-bold tracking-tight text-foreground sm:text-4xl">
            See HomeBuild Tracker in Action.
          </h2>
          <p className="mt-3.5 text-[15px] leading-relaxed text-muted-foreground sm:text-base">
            Switch between core modules below to preview how records, metrics, and
            statuses are structured across the application.
          </p>
        </motion.div>

        {/* Interactive Tab Selector */}
        <div
          role="tablist"
          aria-label="Product module previews"
          className="mx-auto mt-8 flex w-fit max-w-full flex-wrap justify-center gap-2 rounded-2xl border border-border bg-card p-2 shadow-card"
        >
          {DEMO_TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                aria-controls={`demo-panel-${tab.id}`}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  "relative inline-flex min-h-11 items-center gap-2 rounded-xl px-4 text-sm font-semibold transition-colors",
                  active
                    ? "text-primary-foreground"
                    : "text-foreground/80 hover:text-primary",
                )}
              >
                {active && (
                  <motion.span
                    layoutId="landing-demo-tab"
                    transition={{ duration: 0.25, ease: EASE_LUXURY }}
                    className="absolute inset-0 rounded-xl bg-primary shadow-xs"
                  />
                )}
                <Icon className="relative z-10 h-4 w-4" aria-hidden="true" />
                <span className="relative z-10">{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Preview Panel Container */}
        <div className="mt-6 overflow-hidden rounded-3xl border border-border bg-card p-5 shadow-dialog sm:p-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              id={`demo-panel-${activeTab}`}
              role="tabpanel"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22, ease: EASE_LUXURY }}
            >
              {activeTab === "dashboard" && (
                <div className="space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="text-lg font-semibold text-foreground sm:text-xl">
                        Dashboard Executive Summary
                      </h3>
                      <p className="text-sm text-muted-foreground">
                        Financial health, stage completion, and pending action alerts
                      </p>
                    </div>
                    <Badge variant="gold">Fictional Sample</Badge>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <div className="rounded-2xl border border-border bg-surface-secondary p-5">
                      <p className="text-xs font-semibold text-muted-foreground uppercase">Total Spending</p>
                      <p className="mt-1.5 text-xl font-bold text-foreground tabular-nums sm:text-2xl">
                        {formatInr(3080000)}
                      </p>
                      <p className="mt-1.5 text-xs sm:text-[13px] text-muted-foreground">
                        Payments + site expenses combined
                      </p>
                    </div>
                    <div className="rounded-2xl border border-border bg-surface-secondary p-5">
                      <p className="text-xs font-semibold text-muted-foreground uppercase">Total Material Received</p>
                      <p className="mt-1.5 text-xl font-bold text-primary tabular-nums sm:text-2xl">
                        {formatInr(735300)}
                      </p>
                      <p className="mt-1.5 text-xs sm:text-[13px] text-muted-foreground">
                        Tracked against supplier agreements
                      </p>
                    </div>
                    <div className="rounded-2xl border border-gold/50 bg-gold-soft/80 p-5">
                      <p className="text-xs font-semibold text-gold-foreground uppercase">Pending Verifications</p>
                      <p className="mt-1.5 text-xl font-bold text-foreground tabular-nums sm:text-2xl">
                        2 Items · {formatInr(195000)}
                      </p>
                      <p className="mt-1.5 text-xs sm:text-[13px] text-gold-foreground">
                        Flagged in Action Required panel
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === "construction" && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="text-lg font-semibold text-foreground">
                        Construction Stages &amp; Milestones
                      </h3>
                      <p className="text-xs text-muted-foreground">
                        Ordered build sequence with status filtering &amp; drag-and-drop order
                      </p>
                    </div>
                    <Badge variant="brand">4 of 7 Active/Completed</Badge>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {[
                      {
                        order: 2,
                        name: "Foundation & Plinth Beam",
                        status: "COMPLETED",
                        date: "Completed 08 Mar",
                      },
                      {
                        order: 3,
                        name: "RCC Frame & Roof Slab",
                        status: "COMPLETED",
                        date: "Completed 05 May",
                      },
                      {
                        order: 4,
                        name: "Masonry & Plastering",
                        status: "IN_PROGRESS",
                        date: "Started 08 May",
                      },
                      {
                        order: 5,
                        name: "Electrical & Plumbing Rough-In",
                        status: "IN_PROGRESS",
                        date: "Started 01 Jun",
                      },
                    ].map((stage) => (
                      <div
                        key={stage.order}
                        className="flex items-center justify-between gap-3 rounded-2xl border border-border bg-surface-secondary p-4"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-sm font-bold text-primary">
                            {stage.order}
                          </span>
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-foreground">
                              {stage.name}
                            </p>
                            <p className="text-xs text-muted-foreground">{stage.date}</p>
                          </div>
                        </div>
                        {stage.status === "COMPLETED" ? (
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-success" />
                        ) : (
                          <Clock3 className="h-4 w-4 shrink-0 text-primary" />
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === "payments" && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="text-lg font-semibold text-foreground">
                        Payments &amp; Verification Ledger
                      </h3>
                      <p className="text-xs text-muted-foreground">
                        Track UPI, Bank, Cash, Contract installments &amp; Supplier advances
                      </p>
                    </div>
                    <Badge variant="success">Verification Ready</Badge>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    {[
                      {
                        no: "PAY-DEMO-001",
                        vendor: "Apex Structural Builders",
                        type: "Contract Installment · Bank",
                        amount: 450000,
                        verified: true,
                      },
                      {
                        no: "PAY-DEMO-003",
                        vendor: "Deccan Steel & Cement Co.",
                        type: "Material Payment · UPI",
                        amount: 420000,
                        verified: true,
                      },
                      {
                        no: "PAY-DEMO-005",
                        vendor: "Metro Bricks & Aggregates",
                        type: "Supplier Advance · UPI",
                        amount: 120000,
                        verified: false,
                      },
                    ].map((pay) => (
                      <div
                        key={pay.no}
                        className="rounded-2xl border border-border bg-surface-secondary p-4"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-muted-foreground">
                            {pay.no}
                          </span>
                          <Badge variant={pay.verified ? "success" : "warning"}>
                            {pay.verified ? "Verified" : "Pending"}
                          </Badge>
                        </div>
                        <p className="mt-2 truncate text-sm font-semibold text-foreground">
                          {pay.vendor}
                        </p>
                        <p className="text-xs text-muted-foreground">{pay.type}</p>
                        <p className="mt-3 text-lg font-bold text-foreground tabular-nums">
                          {formatInr(pay.amount)}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === "expenses" && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="text-lg font-semibold text-foreground">
                        Site Expenses by Category
                      </h3>
                      <p className="text-xs text-muted-foreground">
                        Filter by Transport, Water, Electricity, Tools, date range, or amount
                      </p>
                    </div>
                    <Badge variant="gold">5 Structured Categories</Badge>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                    {[
                      { cat: "Transport", note: "Debris haulage & crane hire", amt: 18500 },
                      { cat: "Water", note: "Roof slab curing tankers", amt: 14200 },
                      { cat: "Tools", note: "Laser level & safety gear", amt: 11400 },
                      { cat: "Electricity", note: "Temporary meter bill", amt: 6800 },
                    ].map((exp) => (
                      <div
                        key={exp.cat}
                        className="rounded-2xl border border-border bg-surface-secondary p-4"
                      >
                        <Badge variant="outline">{exp.cat}</Badge>
                        <p className="mt-3 text-lg font-bold text-foreground tabular-nums">
                          {formatInr(exp.amt)}
                        </p>
                        <p className="mt-1 text-xs text-muted-foreground">{exp.note}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === "materials" && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="text-lg font-semibold text-foreground">
                        Materials &amp; Delivery Receipts
                      </h3>
                      <p className="text-xs text-muted-foreground">
                        Catalog items paired with supplier delivery quantities and agreement balances
                      </p>
                    </div>
                    <Badge variant="brand">Unit &amp; Agreement Linked</Badge>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    {[
                      {
                        name: "Fe-550D TMT Rebar 12mm",
                        cat: "Steel",
                        delivered: "6 TON · MR-DEMO-001",
                        val: 408000,
                      },
                      {
                        name: "OPC 53 Grade Cement",
                        cat: "Building Materials",
                        delivered: "450 BAG · MR-DEMO-002",
                        val: 175500,
                      },
                      {
                        name: "AAC Lightweight Blocks 6-inch",
                        cat: "Construction Material",
                        delivered: "1,400 PIECE · MR-DEMO-003",
                        val: 100800,
                      },
                    ].map((mat) => (
                      <div
                        key={mat.name}
                        className="rounded-2xl border border-border border-l-4 border-l-primary bg-surface-secondary p-4"
                      >
                        <p className="text-xs font-medium text-muted-foreground">{mat.cat}</p>
                        <p className="mt-1 truncate text-sm font-semibold text-foreground">
                          {mat.name}
                        </p>
                        <p className="mt-2 text-xs text-muted-foreground">{mat.delivered}</p>
                        <p className="mt-2 text-base font-bold text-foreground tabular-nums">
                          {formatInr(mat.val)}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
