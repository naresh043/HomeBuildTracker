import {
  Compass,
  Cookie,
  FileCheck2,
  FolderLock,
  Lock,
  ShieldCheck,
} from "lucide-react";
import { motion } from "motion/react";

import {
  LANDING_VIEWPORT,
  revealUpVariant,
  staggerGridVariant,
  staggerItemVariant,
} from "@/lib/animations";

const SECURITY_CAPABILITIES = [
  {
    title: "Authenticated Application Access",
    description:
      "Protected account sign-in with email/password validation and server-side rate limiting on login requests.",
    icon: Lock,
  },
  {
    title: "Protected Application Routes",
    description:
      "Every workspace module route on the frontend and API endpoint on the backend enforces session verification.",
    icon: ShieldCheck,
  },
  {
    title: "HTTP-Only Cookie Sessions",
    description:
      "Session tokens remain inside secure HTTP-only cookies managed by the backend instead of client localStorage.",
    icon: Cookie,
  },
  {
    title: "Organized Document Storage",
    description:
      "Uploaded image bills and PDF invoices are stored via Cloudinary and streamed through authenticated receipt routes.",
    icon: FileCheck2,
  },
  {
    title: "Non-Destructive Audit History",
    description:
      "Core domain modules use soft-archiving and restore workflows alongside explicit verification states.",
    icon: FolderLock,
  },
  {
    title: "Read-Only Guest Demo Mode",
    description:
      "Guest visitors explore isolated sample data with HTTP 403 mutation guards protecting real family records.",
    icon: Compass,
  },
] as const;

export default function SecuritySection() {
  return (
    <section className="relative overflow-hidden bg-[#292626] py-16 text-white sm:py-24">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 h-80 w-[640px] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(111,16,41,0.35)_0%,transparent_70%)] blur-2xl"
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          variants={revealUpVariant}
          initial="hidden"
          whileInView="visible"
          viewport={LANDING_VIEWPORT}
          className="mx-auto max-w-2xl text-center"
        >
          <span className="inline-flex items-center rounded-full border border-[#B9A17D]/55 bg-[#B9A17D]/20 px-3.5 py-1 text-xs font-semibold tracking-wider text-[#F3EBDD] uppercase">
            Access &amp; Data Integrity
          </span>
          <h2 className="mt-4 text-[28px] leading-[1.2] font-bold tracking-tight text-white sm:text-4xl">
            Your Project Information, Organized and Protected.
          </h2>
          <p className="mt-3.5 text-[15px] leading-relaxed text-[#F5EEEE] sm:text-base">
            Built with clean session isolation, server-validated schemas, and
            role-aware authorization so family records stay separate and accountable.
          </p>
        </motion.div>

        <motion.div
          variants={staggerGridVariant}
          initial="hidden"
          whileInView="visible"
          viewport={LANDING_VIEWPORT}
          className="mt-10 grid grid-cols-1 gap-5 sm:mt-12 sm:grid-cols-2 lg:grid-cols-3"
        >
          {SECURITY_CAPABILITIES.map((item) => {
            const Icon = item.icon;
            return (
              <motion.article
                key={item.title}
                variants={staggerItemVariant}
                className="rounded-2xl border border-white/15 bg-white/[0.06] p-6 transition-colors duration-200 hover:border-[#B9A17D]/55 hover:bg-white/[0.1]"
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#6F1029] text-[#F3EBDD] shadow-xs">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="mt-4 text-lg font-semibold text-white">
                  {item.title}
                </h3>
                <p className="mt-2 text-[15px] leading-relaxed text-[#EAE0E0]">
                  {item.description}
                </p>
              </motion.article>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}
