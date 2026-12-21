import {
  BarChart3,
  CheckCircle2,
  CreditCard,
  FileSignature,
  FileText,
  Hammer,
  Handshake,
  Package,
  ReceiptText,
  Truck,
  UsersRound,
} from "lucide-react";
import { motion } from "motion/react";

import { Badge } from "@/components/ui/badge";
import {
  LANDING_VIEWPORT,
  revealUpVariant,
  staggerGridVariant,
  staggerItemVariant,
} from "@/lib/animations";
import { formatInr } from "./demoData";

export default function FeaturesSection() {
  return (
    <section id="features" className="py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          variants={revealUpVariant}
          initial="hidden"
          whileInView="visible"
          viewport={LANDING_VIEWPORT}
          className="mx-auto max-w-2xl text-center"
        >
          <span className="inline-flex items-center rounded-full border border-primary/25 bg-primary-soft px-3.5 py-1 text-xs font-semibold tracking-wider text-primary uppercase">
            Platform Modules
          </span>
          <h2 className="mt-4 text-[28px] leading-[1.2] font-bold tracking-tight text-foreground sm:text-4xl">
            One Platform. Every Construction Detail.
          </h2>
          <p className="mt-3.5 text-[15px] leading-relaxed text-muted-foreground sm:text-base">
            Built around real home construction workflows—connecting field progress,
            material deliveries, agreements, and verified family payments.
          </p>
        </motion.div>

        {/* Bento Grid */}
        <motion.div
          variants={staggerGridVariant}
          initial="hidden"
          whileInView="visible"
          viewport={LANDING_VIEWPORT}
          className="mt-10 grid grid-cols-1 gap-5 sm:mt-12 md:grid-cols-2 lg:grid-cols-6"
        >
          {/* 1. Smart Dashboard — Wide Span 3 on lg */}
          <motion.article
            variants={staggerItemVariant}
            className="group flex flex-col justify-between rounded-3xl border border-border bg-card p-5 shadow-card transition-all duration-200 hover:-translate-y-1 hover:border-primary/35 hover:shadow-card-hover sm:p-6 md:col-span-1 lg:col-span-3"
          >
            <div>
              <div className="flex items-center justify-between gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-soft text-primary transition-transform duration-200 group-hover:scale-105">
                  <BarChart3 className="h-5 w-5" aria-hidden="true" />
                </span>
                <Badge variant="brand">Overview</Badge>
              </div>
              <h3 className="mt-4 text-xl font-semibold text-foreground">
                Smart Dashboard
              </h3>
              <p className="mt-2 text-[15px] leading-relaxed text-muted-foreground">
                Get a clear overview of construction progress, spending, outstanding
                payments, and important pending actions.
              </p>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-2.5 rounded-2xl border border-border/80 bg-surface-secondary p-4 min-[390px]:grid-cols-3">
              <div>
                <p className="text-xs font-medium text-muted-foreground uppercase">
                  Spending
                </p>
                <p className="mt-1 text-sm font-bold text-foreground tabular-nums sm:text-base">
                  {formatInr(3080000)}
                </p>
              </div>
              <div>
                <p className="text-xs font-medium text-muted-foreground uppercase">
                  Progress
                </p>
                <p className="mt-1 text-sm font-bold text-primary tabular-nums sm:text-base">
                  57%
                </p>
              </div>
              <div>
                <p className="text-xs font-medium text-muted-foreground uppercase">
                  Alerts
                </p>
                <p className="mt-1 text-sm font-bold text-warning-foreground tabular-nums sm:text-base">
                  2 Pending
                </p>
              </div>
            </div>
          </motion.article>

          {/* 2. Construction Tracking — Wide Span 3 on lg */}
          <motion.article
            variants={staggerItemVariant}
            className="group flex flex-col justify-between rounded-3xl border border-border bg-card p-5 shadow-card transition-all duration-200 hover:-translate-y-1 hover:border-primary/35 hover:shadow-card-hover sm:p-6 md:col-span-1 lg:col-span-3"
          >
            <div>
              <div className="flex items-center justify-between gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gold-soft text-gold-foreground transition-transform duration-200 group-hover:scale-105">
                  <Hammer className="h-5 w-5 text-primary" aria-hidden="true" />
                </span>
                <Badge variant="gold">Stages &amp; Milestones</Badge>
              </div>
              <h3 className="mt-4 text-xl font-semibold text-foreground">
                Construction Tracking
              </h3>
              <p className="mt-2 text-[15px] leading-relaxed text-muted-foreground">
                Track construction stages, update progress, reorder sequences, and
                monitor completed and pending work.
              </p>
            </div>

            <div className="mt-5 space-y-2.5 rounded-2xl border border-border/80 bg-surface-secondary p-4 text-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-medium text-foreground">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-success" aria-hidden="true" />
                  3. RCC Frame &amp; Slab Casting
                </span>
                <Badge variant="success">Completed</Badge>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-medium text-foreground">
                  <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-primary" />
                  4. Masonry &amp; Plastering
                </span>
                <Badge variant="brand">In Progress</Badge>
              </div>
            </div>
          </motion.article>

          {/* 3. Expense Management — Span 2 */}
          <motion.article
            variants={staggerItemVariant}
            className="group flex flex-col justify-between rounded-3xl border border-border bg-card p-5 shadow-card transition-all duration-200 hover:-translate-y-1 hover:border-primary/35 hover:shadow-card-hover sm:p-6 md:col-span-1 lg:col-span-2"
          >
            <div>
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-soft text-primary transition-transform duration-200 group-hover:scale-105">
                <ReceiptText className="h-5 w-5" aria-hidden="true" />
              </span>
              <h3 className="mt-4 text-lg font-semibold text-foreground">
                Expense Management
              </h3>
              <p className="mt-2 text-[15px] leading-relaxed text-muted-foreground">
                Record construction expenses, organize categories, and monitor where
                your money goes.
              </p>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-1.5 rounded-2xl border border-border/80 bg-surface-secondary p-3.5">
              <Badge variant="warning">Transport</Badge>
              <Badge variant="info">Water</Badge>
              <Badge variant="brand">Tools</Badge>
              <span className="ml-auto text-sm font-bold text-foreground tabular-nums">
                {formatInr(50900)}
              </span>
            </div>
          </motion.article>

          {/* 4. Payment Tracking — Span 2 */}
          <motion.article
            variants={staggerItemVariant}
            className="group flex flex-col justify-between rounded-3xl border border-border bg-card p-5 shadow-card transition-all duration-200 hover:-translate-y-1 hover:border-primary/35 hover:shadow-card-hover sm:p-6 md:col-span-1 lg:col-span-2"
          >
            <div>
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gold-soft text-gold-foreground transition-transform duration-200 group-hover:scale-105">
                <CreditCard className="h-5 w-5 text-primary" aria-hidden="true" />
              </span>
              <h3 className="mt-4 text-lg font-semibold text-foreground">
                Payment Tracking
              </h3>
              <p className="mt-2 text-[15px] leading-relaxed text-muted-foreground">
                Track payments, verify transactions, monitor contractor balances, and
                keep clear financial records.
              </p>
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-border/80 bg-surface-secondary px-3.5 py-3 text-sm">
              <div>
                <p className="font-semibold text-foreground">PAY-204 · Bank</p>
                <p className="text-xs text-muted-foreground">Verified by Owner</p>
              </div>
              <Badge variant="success">Verified</Badge>
            </div>
          </motion.article>

          {/* 5. Vendor Management — Span 2 */}
          <motion.article
            variants={staggerItemVariant}
            className="group flex flex-col justify-between rounded-3xl border border-border bg-card p-5 shadow-card transition-all duration-200 hover:-translate-y-1 hover:border-primary/35 hover:shadow-card-hover sm:p-6 md:col-span-1 lg:col-span-2"
          >
            <div>
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-soft text-primary transition-transform duration-200 group-hover:scale-105">
                <UsersRound className="h-5 w-5" aria-hidden="true" />
              </span>
              <h3 className="mt-4 text-lg font-semibold text-foreground">
                Vendor Management
              </h3>
              <p className="mt-2 text-[15px] leading-relaxed text-muted-foreground">
                Organize contractors, suppliers, and service providers in one
                centralized directory.
              </p>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-1.5 rounded-2xl border border-border/80 bg-surface-secondary p-3.5 text-xs">
              <Badge variant="brand">Contractors</Badge>
              <Badge variant="gold">Suppliers</Badge>
              <Badge variant="outline">Services</Badge>
            </div>
          </motion.article>

          {/* 6. Material Management — Span 2 */}
          <motion.article
            variants={staggerItemVariant}
            className="group flex flex-col justify-between rounded-3xl border border-border bg-card p-5 shadow-card transition-all duration-200 hover:-translate-y-1 hover:border-primary/35 hover:shadow-card-hover sm:p-6 md:col-span-1 lg:col-span-2"
          >
            <div>
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gold-soft text-gold-foreground transition-transform duration-200 group-hover:scale-105">
                <Package className="h-5 w-5 text-primary" aria-hidden="true" />
              </span>
              <h3 className="mt-4 text-lg font-semibold text-foreground">
                Material Management
              </h3>
              <p className="mt-2 text-[15px] leading-relaxed text-muted-foreground">
                Manage construction materials, site deliveries, quantities, and
                supplier receipt verification.
              </p>
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-border/80 bg-surface-secondary px-3.5 py-3 text-sm">
              <span className="inline-flex items-center gap-1.5 font-medium text-foreground">
                <Truck className="h-4 w-4 text-primary" aria-hidden="true" />
                OPC 53 Cement
              </span>
              <span className="font-semibold text-foreground tabular-nums">
                450 Bags
              </span>
            </div>
          </motion.article>

          {/* 7. Receipts & Documents — Span 2 */}
          <motion.article
            variants={staggerItemVariant}
            className="group flex flex-col justify-between rounded-3xl border border-border bg-card p-5 shadow-card transition-all duration-200 hover:-translate-y-1 hover:border-primary/35 hover:shadow-card-hover sm:p-6 md:col-span-1 lg:col-span-2"
          >
            <div>
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-soft text-primary transition-transform duration-200 group-hover:scale-105">
                <FileText className="h-5 w-5" aria-hidden="true" />
              </span>
              <h3 className="mt-4 text-lg font-semibold text-foreground">
                Receipts &amp; Documents
              </h3>
              <p className="mt-2 text-[15px] leading-relaxed text-muted-foreground">
                Keep bills, receipts, and PDF invoices organized and linked to
                transactions.
              </p>
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-border/80 bg-surface-secondary px-3.5 py-3 text-sm">
              <span className="truncate font-medium text-foreground">
                steel-invoice-mar.pdf
              </span>
              <Badge variant="outline">PDF</Badge>
            </div>
          </motion.article>

          {/* 8. Contracts & Supplier Agreements — Span 2 */}
          <motion.article
            variants={staggerItemVariant}
            className="group flex flex-col justify-between rounded-3xl border border-border bg-card p-5 shadow-card transition-all duration-200 hover:-translate-y-1 hover:border-primary/35 hover:shadow-card-hover sm:p-6 md:col-span-1 lg:col-span-2"
          >
            <div>
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gold-soft text-gold-foreground transition-transform duration-200 group-hover:scale-105">
                <FileSignature className="h-5 w-5 text-primary" aria-hidden="true" />
              </span>
              <h3 className="mt-4 text-lg font-semibold text-foreground">
                Contracts &amp; Agreements
              </h3>
              <p className="mt-2 text-[15px] leading-relaxed text-muted-foreground">
                Manage contractual rates, included/excluded scopes, supplier advances,
                and remaining balances.
              </p>
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-border/80 bg-surface-secondary px-3.5 py-3 text-sm">
              <span className="inline-flex items-center gap-1.5 font-medium text-foreground">
                <Handshake className="h-4 w-4 text-primary" aria-hidden="true" />
                Advance Reconciliation
              </span>
              <Badge variant="gold">Active</Badge>
            </div>
          </motion.article>
        </motion.div>
      </div>
    </section>
  );
}
