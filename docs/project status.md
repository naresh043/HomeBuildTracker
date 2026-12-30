# HomeBuild Tracker — Project Status

**Last Updated:** 2026-12-30  
**Project Name:** HomeBuild Tracker (`Sanjeev's HomeTracker`)  
**Current Development Status:** `COMPLETED` (All Planned Core Modules Including Budgets and Reports & Exports, Stage Restore, Command Palette, Production PWA/Icon/CI & Responsive Hardening Implemented and Verified; Physical Real-Device Testing, Live MongoDB E2E & Playwright Suite Pending)  
**Canonical PRD:** [PRD.md](./PRD.md) (v1.5) · **PWA/CI Addendum:** [PRD-PWA-GITHUB-ENGINEERING-ADDENDUM.md](./PRD-PWA-GITHUB-ENGINEERING-ADDENDUM.md)  

---

## 1. Current Technology Stack

- **Frontend:** React `19.3.0`, TypeScript `6.0.3`, Vite `8.3.1`, Tailwind CSS `4.3.3`, React Router DOM `7.18.4`, Redux Toolkit, TanStack React Query `5.104.0`, Axios, React Hook Form, Zod, Recharts, Lucide React, Sonner, React Day Picker, Vite PWA (`vite-plugin-pwa` `1.3.0`), `@base-ui/react`.
- **Animation & Smooth Scroll Libraries:** `motion` (`motion/react` `15.0.3`), `lenis` (`1.3.30`), `gsap` (`3.15.1`).
- **Backend:** Node.js (`22.21.0` local / `22` CI), Express `5.2.1`, TypeScript `7.0.2`, MongoDB + Mongoose `9.10.3`, Zod `4.6.5`, HTTP-only JWT cookie authentication, `express-rate-limit`, Helmet `8.3.0`, CORS `2.8.6`, Cookie Parser, Multer `2.4.0` + Cloudinary `2.11.0`, Vitest `5.0.3`.

---

## 2. Completed Backend Modules

| Backend Module | Status | Notes |
| :--- | :--- | :--- |
| **Auth (`/api/auth`)** | `COMPLETED` | Login, guest demo login (`/api/auth/guest`), logout, current user (`/me` returning `role` & `isGuest`), login/guest rate limiters, and `seed:guest` script. |
| **Guest Read-Only & Isolation Middleware** | `COMPLETED` | `createGuestDomainGuard` enforces HTTP `403` on all guest mutations across 13 routers and isolates guest `GET` traffic onto `guestDemoService`. |
| **Health (`/api/health`)** | `COMPLETED` | Simple server liveness probe returning `{ success: true, message: "Server Healthy" }`. |
| **Dashboard (`/api/dashboard`)** | `COMPLETED` | Aggregated KPIs, stage progress, budget utilization, monthly spending, category breakdown, pending actions, vendor/family summaries, recent transactions. |
| **House (`/api/house`)** | `COMPLETED` | Initialize, fetch, update (`budgetMin`/`budgetMax` persisted in integer paise), and update current active construction stage. |
| **Construction Stages (`/api/stages`)** | `COMPLETED` | CRUD, initialize default stages, reorder stages, soft delete, and restore (`PATCH /:stageId/restore`). |
| **Vendors (`/api/vendors`)** | `COMPLETED` | CRUD, active-list endpoint, search/type/status filters, soft delete & restore, pagination. |
| **Materials (`/api/materials`)** | `COMPLETED` | CRUD, category filtering, soft delete & restore, pagination. |
| **Material Receipts (`/api/material-receipts`)** | `COMPLETED` | CRUD, verification, optional `agreementId` linkage, total calculation, soft delete & restore, pagination. |
| **Payments (`/api/payments`)** | `COMPLETED` | CRUD, verification, conditional contract/agreement/stage/UPI linkage, soft delete & restore, pagination. |
| **Expenses (`/api/expenses`)** | `COMPLETED` | CRUD, category/date/amount filters, verification, soft delete & restore, pagination. |
| **Receipts (`/api/receipts`)** | `COMPLETED` | Image/PDF upload via Multer + Cloudinary, authenticated download/stream preview, link/unlink to Payments & Expenses, soft delete & restore. |
| **Contracts (`/api/contracts`)** | `COMPLETED` | CRUD, included/excluded scope, rate calculation, `/summary` financial progress, soft delete & restore, pagination. |
| **Supplier Agreements (`/api/supplier-agreements`)** | `COMPLETED` | CRUD, multi-material linkage, `/summary` financial reconciliation, soft delete & restore, pagination. |
| **Budgets (`/api/budgets`)** | `COMPLETED` | Stage-wise planned budget CRUD, soft delete & restore, unique active-stage index, live actual-spend reconciliation (`Payment` + `Expense`), house-budget alignment summary (`/summary`), unassigned/unbudgeted spend reporting, and isolated guest demo data. |
| **Reports (`/api/reports`)** | `COMPLETED` | Date-range summary (`/summary`) aggregating overview KPIs, stage variance, vendor ledger, active contracts/supplier agreements, family contributors, verification/missing-receipt audit, combined ledger (capped at 500 rows), and formula-safe UTF-8 BOM CSV export (`/export`), with isolated guest demo data. |

---

## 3. Completed Frontend Modules & UI/UX Redesign Checklist

| Module / Route | Feature Implementation | UI/UX Redesign Status | Notes |
| :--- | :--- | :--- | :--- |
| **Design System (`index.css`, `components/ui/*`)** | `COMPLETED` | `COMPLETED` | Regal Nuptial Minimal tokens (`#6F1029`, `#B9A17D`, `#7B1530`, `#292626`, `#F5EEEE`, `#F8F2F1`, `#E9DEDE`, `#766B6B`, `#F5E6EA`, `#F3EBDD`), `Inter` typography, and unified `buttonVariants`. |
| **App Shell & Navigation (`AppShell.tsx`)** | `COMPLETED` | `COMPLETED` | Collapsible desktop sidebar, breadcrumb top header + user profile menu, animated mobile drawer, safe-area fixed bottom bar, scoped Lenis smooth scrolling, persistent **Guest Mode** badge & banner. |
| **Authentication (`/login`)** | `COMPLETED` | `COMPLETED` | Regal Nuptial Minimal auth card + **"Continue as Guest"** button beneath `"OR"` divider (`POST /api/auth/guest`), loading/error feedback, and HTTP-only cookie sessions. |
| **Dashboard (`/dashboard`)** | `COMPLETED` | `COMPLETED` | Redesigned KPI cards, Recharts monthly bar & category donut charts, construction & budget health meters, clickable pending actions, vendor/family summaries, recent transactions. |
| **House (`/house`)** | `COMPLETED` | `COMPLETED` | Fixed paise-to-rupees budget display bug, redesigned overview cards, stage switcher, layout details, initialize/edit dialogs. |
| **Construction Stages (`/construction`)** | `COMPLETED` | `COMPLETED` | Removed duplicate modal wrapper (`StageForm.tsx`), added progress summary, drag-and-drop + accessible arrow reordering, search & status filter. |
| **Vendors (`/vendors`)** | `COMPLETED` | `COMPLETED` | Redesigned cards, filters, pagination bar, forms, delete/restore dialogs, and new `VendorDetailsDialog`. |
| **Materials (`/materials`)** | `COMPLETED` | `COMPLETED` | Redesigned cards/filters/forms; ensured standard categories remain selectable when catalog is empty + custom category support. |
| **Material Receipts (`/material-receipts`)** | `COMPLETED` | `COMPLETED` | Added optional `agreementId` linkage, verification badge actions, new `MaterialReceiptDetailsDialog`, filters & pagination. |
| **Payments (`/payments`)** | `COMPLETED` | `COMPLETED` | Replaced raw `relatedContractId` input with Contract selector, added Supplier Agreement selector (`relatedSupplierAgreementId`), preserved UPI/service conditionals, added pagination. |
| **Expenses (`/expenses`)** | `COMPLETED` | `COMPLETED` | Redesigned cards, category indicators, date/amount filters, forms, verification, details dialog, and pagination. |
| **Receipts (`/receipts`)** | `COMPLETED` | `COMPLETED` | Redesigned upload dropzone/progress, image & authenticated PDF iframe previews, link/unlink dialogs, delete/restore. |
| **Contracts (`/contracts`)** | `COMPLETED` | `COMPLETED` | Redesigned filter bar, scope included/excluded builders, financial progress bar & payment history in `ContractDetailsDialog`. |
| **Supplier Agreements (`/supplier-agreements`)** | `COMPLETED` | `COMPLETED` | Redesigned cards, multi-material checklist, financial summary & live linked Payment and Material Receipt histories in `SupplierAgreementDetailsDialog`. |
| **Settings (`/settings`)** | `COMPLETED` | `COMPLETED` | Replaced `FeaturePlaceholderPage` with real Account/Session card, local UI/Motion/Lenis/Sidebar preferences, House & Stage setup status, live `/api/health` + PWA diagnostics. |
| **Budgets (`/budgets`)** | `COMPLETED` | `COMPLETED` | Stage-wise budget KPIs, house-budget alignment bars, Planned vs. Actual Recharts grouped bar chart, stage cards with status/warning badges & archive/restore, unbudgeted-stage quick setup, unassigned spend callout, and `CommandPalette` shortcuts. |
| **Reports (`/reports`)** | `COMPLETED` | `COMPLETED` | Tabbed financial statement & audit view (`Overview`, `Stages & Budget`, `Vendors & Agreements`, `Contributors`, `Audit`, `Ledger`), date-range presets & clearable `DatePicker`s, per-section CSV download, clean `@media print` PDF layout, and `CommandPalette` shortcut. |

---

## 4. Animation, Responsive Design & PWA Status

- **Animation Implementation Status:** `COMPLETED`
  - `motion` (`motion/react` v15.0.3): Reusable variants & wrappers in `client/src/lib/motion.ts` (`MotionPage`, `MotionSection`, `MotionGrid`, `MotionCardItem`), animated `Dialog`/`ConfirmDialog`, mobile drawer transitions, global `<MotionConfig reducedMotion={compactAnimations ? "always" : "user"}>`.
  - `lenis` (`v1.3.30`): Single Lenis instance scoped to `<main>` in `AppShell.tsx` with proper `requestAnimationFrame` cleanup and OS/user reduced-motion guard.
  - `gsap` (`v3.15.1`): Installed in `client/package.json` for timeline choreography when complex sequences are required; declarative transitions consolidated on Motion to avoid duplicate animation systems.
- **Responsive Design Status:** `COMPLETED` (Emulated) / `NEEDS VERIFICATION` (Physical Hardware)
  - Phase 2 mobile-first audit and hardening across 61 client files: `.h-app-shell` / `.min-h-app-shell` (`100dvh`), safe-area insets on header/drawer/bottom nav/dialogs, `Lenis` disabled on `(pointer: coarse)`, Escape & `>= 1024px` resize drawer close, explicit `grid-cols-1` + `min-w-0` grids, missing page padding added to `Settings`/`Contracts`/`SupplierAgreements`, non-truncating `StatCard`, `PwaStatusDock` `z-[38]` layering, and `.hbt-datepicker .rdp-root` `320px` sizing. Verified across **18 viewports / 138 route checks** in headless Chrome `159` CDP (`0` issues); see §13.
- **PWA Status:** `COMPLETED`
  - Production build (`vite-plugin-pwa` `v1.3.0`, `generateSW`, `registerType: "prompt"`, `injectRegister: false`) generates `client/dist/manifest.webmanifest` (`0.57 kB`), `client/dist/sw.js` (`5472 B`), and Workbox precaching **73 unique entries (`1821.67 KiB`)** after Phase 2 edits. See §12 for full Phase 1 audit.

---

## 5. Fixed Bugs & Issues

1. **House budget paise/rupee mismatch (`HousePage.tsx`):** Divided `house.budgetMin` and `house.budgetMax` by `100` before formatting with `formatHouseBudgetRange`.
2. **Duplicate modal overlay (`StageForm.tsx`):** Removed redundant `fixed inset-0` overlay wrapper so `StageFormDialog` controls dialog presentation cleanly.
3. **Payment contract & supplier agreement selectors (`PaymentForm.tsx`, `PaymentsPage.tsx`):** Replaced raw text input for `relatedContractId` with a Contract dropdown selector and added a Supplier Agreement selector (`relatedSupplierAgreementId`).
4. **Material Receipt supplier agreement linkage (`MaterialReceiptForm.tsx`, `material-receipt.schema.ts`):** Added optional `agreementId` linkage scoped to the selected vendor.
5. **Empty Material catalog category handling (`material.utils.ts`, `MaterialForm.tsx`):** Merged `STANDARD_MATERIAL_CATEGORIES` with catalog categories plus custom-category entry mode.
6. **Settings placeholder (`SettingsPage.tsx`, `AppRoutes.tsx`):** Replaced placeholder route with real session, preference, setup-check, and health-diagnostic controls.
7. **Baseline ESLint & TypeScript issues (`eslint.config.js`, `button.tsx`, `skeleton.tsx`, `authSlice.ts`, `motion.ts`, `AppShell.tsx`, `MaterialForm.tsx`):** Resolved all lint errors/warnings and `tsc -b` issues cleanly.
8. **Login rate limiting (`server/src/routes/auth.routes.ts`):** Wired `express-rate-limit` on `POST /api/auth/login` (20 attempts per 15 minutes, bypassed when `NODE_ENV === "test"`).

---

## 6. Incomplete Features & Known Limitations

- **Zero Remaining Empty Backend Placeholders (2026-12-30):** Both Budgets (`/api/budgets`) and Reports (`/api/reports`) are now implemented and mounted.
- **Automated Test Runner (Updated 2026-12-30):** `server` runs Vitest + Supertest (`budgetCalculations.test.ts` 4/4 + `reportCalculations.test.ts` 4/4 + `guestAuth.test.ts` 6/6 = 14/14 passing), and `client` runs `node --test tests/*.test.mjs` (`client/tests/pwa.test.mjs`, 13/13 passing) plus `client/scripts/validate-pwa.mjs`. Playwright E2E and broader domain unit tests remain planned.

---

## 7. Visual Identity & Guest Login Milestone Checklist (2026-12-15)

| Milestone Item | Status | Notes |
| :--- | :--- | :--- |
| **Color Palette Migration & Design Tokens** | `COMPLETED` | `client/src/index.css`, `client/index.html`, `client/vite.config.ts`, `button-variants.ts`, `badge.tsx`, `stat-card.tsx`, `dialog.tsx`, `date-picker.tsx`. |
| **Application-Wide Visual Update** | `COMPLETED` | Updated `AppShell`, `LoginPage`, `DashboardPage`, `DashboardCharts` (burgundy/gold/wine/charcoal palette), `ExpenseCard`, `MaterialCard`, `PaymentForm`, `ReceiptUploadForm`, `StageProgressSummary`, and all modules. |
| **Login Page Redesign & Continue as Guest UI** | `COMPLETED` | `"OR"` divider, **Continue as Guest** button, loading/disabled state, demo disclaimer text. |
| **Guest Authentication (`POST /api/auth/guest`)** | `COMPLETED` | Dedicated `role: "GUEST"` `User` record, `seed:guest` script (`server/src/scripts/seedGuest.ts`), env-driven config, HTTP-only JWT cookie reuse. |
| **Guest Role Backend Authorization (`403`)** | `COMPLETED` | `createGuestDomainGuard` wired across all 11 domain routers after `authenticate`; blocks all mutating requests with HTTP `403` (`GUEST_READ_ONLY`). |
| **Demo Data Isolation** | `COMPLETED` | Guest `GET` traffic served exclusively from isolated fictional demo dataset (`server/src/demo/guestDemoService.ts`), returning `404` on non-demo IDs. |
| **Guest Mode Indicator & Read-Only UX** | `COMPLETED` | Persistent header/sidebar badges, read-only banner in `AppShell`, `useIsGuest` UI action guards across domain headers/cards/dialogs, `/settings` restriction, and 403 interceptor toast. |
| **Guest Auth & RBAC Automated Integration Tests** | `COMPLETED` | `server/tests/guestAuth.test.ts` (Vitest + Supertest): 5/5 tests passing (cookie auth, 16 demo GETs, foreign ID `404` isolation, 35 mutation `403` checks, logout + normal owner login). |
| **Live Browser Visual & MongoDB Walkthrough** | `NEEDS VERIFICATION` | Static checks and Supertest API suite passed; manual full-stack browser inspection against live MongoDB + Vite dev/preview server pending local launch. |

---

## 8. Public SaaS Landing Page Milestone Checklist (`/` Route · 2026-12-15)

| Landing Page Component / Feature | Status | Notes |
| :--- | :--- | :--- |
| **Route Architecture (`/`)** | `COMPLETED` | Lazy-loaded public `LandingPage.tsx` outside `ProtectedRoute`, leaving `/dashboard` (`start_url`) protected and PWA intact. |
| **Sticky Progress Navbar & Mobile Drawer (`LandingNavbar.tsx`)** | `COMPLETED` | Top burgundy/gold scroll-progress bar, blur backdrop transition on scroll, smooth section links, `Login`, `Get Started`, animated mobile drawer. |
| **Hero Section (`HeroSection.tsx`)** | `COMPLETED` | Staggered Motion headline, GSAP preview frame reveal, parallax floating cards, *"Explore the Dashboard"* (guest login) & *"Discover Features"* CTAs. |
| **Product Dashboard Showcase (`DashboardShowcase.tsx`)** | `COMPLETED` | Browser-framed preview with illustrative INR KPIs, budget/stage bars, Recharts bar chart (`#6F1029`), and sample ledger activity. |
| **Value Proposition & 8-Module Bento Grid (`ValueProposition.tsx`, `FeaturesSection.tsx`)** | `COMPLETED` | 4 benefit cards and asymmetric bento cards covering Dashboard, Stages, Expenses, Payments, Vendors, Materials, Receipts, Contracts & Agreements. |
| **How It Works, Financial & Construction Showcases** | `COMPLETED` | 4-step connected timeline (`HowItWorksSection.tsx`), INR donut chart (`FinancialShowcase.tsx`), animated milestone timeline (`ConstructionShowcase.tsx`). |
| **Security & Interactive Tabbed Demo (`SecuritySection.tsx`, `InteractiveDemo.tsx`)** | `COMPLETED` | Verified session/cookie & Cloudinary security summary on `#292626` charcoal; `layoutId` animated 5-module interactive preview tabs. |
| **Guest Access CTA, FAQ, Final CTA & Footer** | `COMPLETED` | Wired `GuestAccessSection` & `FinalCTA` to live `guestLogin`, accessible 10-item accordion (`FAQSection.tsx`), verified-only links & dynamic year in `LandingFooter.tsx`. |
| **SEO & Motion/Lenis Smooth Scroll (`index.html`, `animations.ts`)** | `COMPLETED` | Meta title, description, robots, Open Graph, Twitter cards; scoped Lenis smooth scroll with OS `prefers-reduced-motion` guard. |
| **Live Browser Visual & Scroll Walkthrough** | `COMPLETED` (Public Routes) / `BLOCKED` (Auth Routes) | Verified `/` and `/login` on Chromium across Desktop (`1440x900`), Tablet (`768x1024`), and Mobile (`375x812`) with zero horizontal overflow; `/dashboard` and authenticated domain modules require live backend + MongoDB running (`Unable to start guest session` / CORS against standalone Vite preview). |

---

## 9. Project-Wide UI/UX Readability, Contrast & Visual Quality Audit (2026-12-15)

| Audit Area | Status | Details & Fixes Applied |
| :--- | :--- | :--- |
| **Global CSS Cascade (`index.css`)** | `COMPLETED` | Wrapped base resets and `h1`–`h6` defaults inside `@layer base` and removed overriding `color: var(--foreground)` from headings so `text-white` works reliably on `#292626` charcoal and `#6F1029` burgundy sections. Tuned `--muted-foreground` to `#5F5555` for WCAG AA contrast across all warm surfaces and set base body text to `15px`/`16px` (`line-height: 1.6`). |
| **Shared Primitives (`button-variants.ts`, `badge.tsx`, `card.tsx`, `page-header.tsx`, `form-controls.tsx`)** | `COMPLETED` | Upgraded button sizing (`min-h-11` default, `min-h-12` lg CTA) and charcoal contrast on gold secondary variants; enforced crisp neutral/danger badge borders; expanded card padding (`p-5 sm:p-6`); raised form labels to `14px` and page titles to `24px–30px`. |
| **Landing Page Readability & Layout (`components/landing/*`, `animations.ts`)** | `COMPLETED` | Repositioned Hero highlight cards beneath the preview card to prevent corner overlap; prevented tab wrapping in `InteractiveDemo`; replaced all `10px`–`11px` labels with `>= 12px`; raised dark-section copy contrast (`SecuritySection`, `GuestAccessSection`, `FinalCTA`, `LandingFooter`); lowered `LANDING_VIEWPORT.amount` to `0.05` so tall sections reveal cleanly. |
| **Authenticated Modules & Soft-Surface Icon Contrast** | `COMPLETED` | Fixed white-on-soft-pink icon/pill text contrast in `SettingsPage.tsx` (`bg-brand-soft text-brand`) and `SupplierAgreementForm.tsx`; upgraded all inline action/submit buttons across `DashboardPage`, `HousePage`, `StageForm`, `StageReorder`, `VendorForm`, `VendorDetailsDialog`, `MaterialForm`, `MaterialReceiptForm`, `PaymentForm`, `ExpenseFormDialog`, `ReceiptUploadForm`, `ReceiptLinkDialog`, and all `*EmptyState` components; eliminated sub-`12px` labels across `AppShell`, `LoginPage`, `DashboardSummaries`, `Contract*`, `SupplierAgreement*`, and `StageProgressSummary`. |

---

## 10. Testing & Build Verification Results (2026-12-15)

| Check | Command | Scope | Result |
| :--- | :--- | :--- | :--- |
| **Server TypeScript** | `npm run typecheck` (`tsc --noEmit`) in `server/` | All backend TS sources (prior backend edit check) | `COMPLETED` — Exited `0` (`0` errors) |
| **Server Build** | `npm run build` (`tsc`) in `server/` | Server JS compilation (prior backend edit check) | `COMPLETED` — Exited `0` |
| **Server Vitest Integration** | `npm test` (`vitest run`) in `server/` | `tests/guestAuth.test.ts` (5 tests, prior check) | `COMPLETED` — Exited `0` (`5/5` passed) |
| **Client TypeScript** | `npm run typecheck` (`tsc --noEmit`) in `client/` | All frontend TS sources after final visual/readability fixes | `COMPLETED` — Exited `0` (`0` errors) |
| **Client ESLint** | `npm run lint` (`eslint .`) in `client/` | Entire `client/` workspace after final visual/readability fixes | `COMPLETED` — Exited `0` (`0` errors, `0` warnings) |
| **Client Production Build & PWA** | `npm run build` (`tsc -b && vite build`) in `client/` | Full app + LandingPage + SW bundle after final visual/readability fixes | `COMPLETED` — Exited `0` (`✓ built in 5.57s`, 3714 modules, 68 precache entries) |
| **Live Browser Inspection (`/` & `/login`)** | `vite preview` (`127.0.0.1:4173`) + Chromium inspector | `1440x900`, `768x1024`, `375x812`, interactive tabs, FAQ, mobile drawer, password toggle | `COMPLETED` — Zero overflow, zero stuck `opacity: 0`, high contrast verified via screenshots |
| **Live Authenticated Flow (`/dashboard` & CRUD)** | Browser check via `Continue as Guest` | Requires running backend + MongoDB server | `BLOCKED` — Standalone frontend preview hits CORS / unreachable API (`Unable to start guest session`) |

---

## 11. Outstanding Tasks & Next Priorities

1. **Remote CI Verification:** Push changes (when ready) to run `.github/workflows/ci.yml` on GitHub Actions and enable recommended branch protection rules on `main` / `feature/house`.
2. **Real-Device PWA Install Testing:** Verify Android Chrome adaptive maskable icon rendering & install prompt, plus iOS Safari `Add to Home Screen`, on physical devices.
3. **Runtime Smoke Verification:** Start `server` (`npm run dev`) and `client` (`npm run dev` or `npm run preview`) with `.env` configured to verify end-to-end CRUD, Cloudinary uploads, PDF previews, and live `/api/health` + Settings diagnostics against MongoDB.
4. **Stage Restore Backend Route:** Implement `PATCH /api/stages/:stageId/restore` on the backend to match `restoreStage` on the frontend.
5. **Budget & Reports Feature Buildout:** Design and implement backend schemas/services for Budgets and Reports before building their corresponding frontend routes.
6. **Expanded Test Coverage & Banner Polish:** Add unit tests (money helpers, schemas), Playwright E2E coverage, and consider auto-hiding the transient `Back online` notice when `Update available` is active on narrow mobile viewports.

---

## 12. Production PWA, New App Icon & GitHub CI Milestone (2026-12-21)

Full specification: [PRD-PWA-GITHUB-ENGINEERING-ADDENDUM.md](./PRD-PWA-GITHUB-ENGINEERING-ADDENDUM.md) · Updated PRD: [PRD.md](./PRD.md) (v1.2).

| Area | Status | Evidence |
| :--- | :--- | :--- |
| **New icon generation** | `COMPLETED` | Fresh original `1024×1024` master (`icon_master_v3_1797862739923.jpg`) generated from scratch (deep wine burgundy `#74162E`–`#580F22`, cream geometric house, brushed champagne-gold pitched roof & checkmark). Initial attempt hit transient HTTP 503 capacity error; single retry succeeded. Previous supplied icon was not reused; obsolete Vite `client/public/favicon.svg` removed. |
| **Icon assets** | `COMPLETED` | Exported & validated in `client/public/`: `pwa-192x192.png` (`36,261 B`, opaque RGB), `pwa-512x512.png` (`244,485 B`, opaque RGB), `pwa-maskable-512x512.png` (`137,487 B`, opaque RGB), `apple-touch-icon.png` (`180×180`, `31,952 B`, opaque RGB), `favicon-48x48.png` (`3,801 B`), `favicon-32x32.png` (`2,150 B`), `favicon-16x16.png` (`872 B`), `favicon.ico` (`16/32/48` PNG-in-ICO, `6,877 B`). All served `200 OK` with matching MIME types (`image/png`, `image/x-icon`). |
| **Maskable icon** | `COMPLETED` | Dedicated `pwa-maskable-512x512.png` (separate from `any` icons). Emblem bbox `(126,134)–(388,378)`; max corner distance `179.7 px` vs `204.8 px` (`80%` safe circle radius). Visually inspected against 80% safe circle, circle crop, rounded-square crop, teardrop mask, and dark UI strip. |
| **Manifest** | `COMPLETED` | `dist/manifest.webmanifest` (`576 B`, `application/manifest+json`): `id: "/dashboard"`, `start_url: "/dashboard"`, `scope: "/"`, `display: "standalone"`, `lang: "en"`, `categories: ["finance","productivity"]`, `theme_color: "#6f1029"`, `background_color: "#f5eeee"`, strict `orientation` lock removed, 3 icons (`2 any`, `1 maskable`). Chrome `Page.getAppManifest` reported `errors: []`. |
| **Service worker** | `COMPLETED` | `vite-plugin-pwa` `v1.3.0` (`generateSW`) upgraded from `autoUpdate` to `registerType: "prompt"` with `injectRegister: false`, `skipWaiting: false`, `clientsClaim: false`, `devOptions.enabled: false`, `cleanupOutdatedCaches: true`. Chrome `159` confirmed `1` registration (`scope: /`), `controller: false` before reload, `controller: true` after reload, `registerSW.js` `404`. |
| **Caching** | `COMPLETED` | Precaches **73 unique entries (`1813.86 KiB`)** with zero duplicates. `navigateFallbackDenylist` blocks `/^\/api(?:\/|$)/` and `/^\/[^/?]+\.[^/]+$/`. `runtimeCaching` strictly matches exact origins `https://fonts.googleapis.com` (`StaleWhileRevalidate`) and `https://fonts.gstatic.com` (`CacheFirst`). Chrome Cache Storage audit: `0` `/api` entries, `0` Cloudinary entries; `localStorage`/`sessionStorage`/`indexedDB` empty. |
| **Offline UX** | `COMPLETED` | Added `useOnlineStatus` + accessible `PwaStatusDock` (`role="status"`, `aria-live="polite"`). Tested via headless Chrome CDP `Network.emulateNetworkConditions({ offline: true })`: offline reload of `/login` served app shell from precache, rendered `"You're offline"` banner + `"Retry connection"` button; clicking retry honestly reported still offline; restoring online showed `"Back online"`. |
| **Update lifecycle** | `COMPLETED` | Tested real `v1 → v2` SW update via headless Chrome CDP: `v2` entered `waiting` (`installed`) with **`0` auto-reloads** and displayed `"Update available"` (`Update now` / `Later`). Clicking `"Update now"` triggered **`1` reload**, cleared `waiting: null`, switched controller, and triggered **`0` extra reloads** over 2 s. |
| **Installation** | `NEEDS VERIFICATION` | Implemented `beforeinstallprompt`, `appinstalled`, reactive `matchMedia` standalone detection, and iOS Safari manual steps in `PwaContext.tsx` & `SettingsPage.tsx`. Chromium prompt wiring built & linted, but real Android Chrome install prompt / launcher icon check and physical iOS Safari `Add to Home Screen` remain untested. |
| **GitHub CI** | `PENDING` | Created `.github/workflows/ci.yml` (`push`/`pull_request` on `main` & `feature/house`, `workflow_dispatch`, `permissions: contents: read`, Node `22`, `npm ci`, `timeout-minutes: 10`, concurrency cancel-in-progress). Equivalent commands all passed locally; remote GitHub run awaits push (not pushed in this task). |
| **Server checks** | `COMPLETED` | In `server/`: `npm run typecheck` (`0`), `npm run build` (`0`), `npm test` (`vitest run`: `1` file, `5/5` passed, `0` failures). |
| **Client checks** | `COMPLETED` | In `client/`: `npm run typecheck` (`0`), `npm run lint` (`0` errors / `0` warnings), `npm run build` (`0`, `3721` modules, `5.55s`), `npm run validate:pwa` (`0`, `--require-maskable`), `npm test` (`node --test tests/*.test.mjs`: `13/13` passed). |
| **Security** | `COMPLETED` | Preserved HTTP-only cookie auth, guest `403` RBAC, receipt `Cache-Control: private, no-store`, and Helmet/CORS. Fixed missing `queryClient.clear()` in `SettingsPage.handleLogout()`. Added root `.gitignore`. Secret-pattern grep across tracked files found no committed credentials. CI uses least-privilege `contents: read` with zero production secrets. No unapproved deployment workflow created. |
| **Responsive checks** | `COMPLETED` (Emulated) / `NEEDS VERIFICATION` (Hardware) | Headless Chrome `159` verified zero horizontal overflow (`scrollWidth <= innerWidth`) and screenshots at Desktop `1440×900` (`/`), Tablet `768×1024` (`/login`), and Mobile `375×812` (`/login`) with `0` console errors and `0` page exceptions. Authenticated `/dashboard` + physical mobile devices not tested here. |
| **Live authenticated E2E** | `BLOCKED` | Standalone static preview has no running Express + MongoDB + Cloudinary backend; unauthenticated `/dashboard` safely redirected to `/login`. |
| **Documentation** | `COMPLETED` | Updated `docs/PRD.md` (v1.2), added `docs/PRD-PWA-GITHUB-ENGINEERING-ADDENDUM.md` (v1.0), and updated `docs/project status.md` (2026-12-21) with bidirectional links and reconciled discrepancies. |

### What Changed in This Milestone
- **New/Modified PWA & App Files:** `client/vite.config.ts`, `client/index.html`, `client/src/vite-env.d.ts`, `client/src/App.tsx`, `client/src/lib/pwa.ts`, `client/src/hooks/useOnlineStatus.ts`, `client/src/components/pwa/pwa-context.ts`, `client/src/components/pwa/PwaContext.tsx`, `client/src/components/pwa/PwaStatusDock.tsx`, `client/src/pages/Settings/SettingsPage.tsx`.
- **Icon Assets:** Replaced `client/public/pwa-192x192.png` and `client/public/pwa-512x512.png`; added `client/public/pwa-maskable-512x512.png`, `client/public/apple-touch-icon.png`, `client/public/favicon-48x48.png`, `client/public/favicon-32x32.png`, `client/public/favicon-16x16.png`, `client/public/favicon.ico`; removed `client/public/favicon.svg`.
- **CI, Validation & Tests:** `.github/workflows/ci.yml`, `.gitignore`, `client/package.json`, `client/scripts/validate-pwa.mjs`, `client/tests/pwa.test.mjs`.
- **Documentation:** `docs/PRD.md` (v1.2), `docs/PRD-PWA-GITHUB-ENGINEERING-ADDENDUM.md` (v1.0), `docs/project status.md`.

### Known Failures, Blockers & Notes
- Initial `image-generator` call returned transient HTTP `503` capacity error (`gemini-nano-banana-3`); a single retry succeeded and generated `icon_master_v3`.
- Built-in `webview_browser` tool reported no active webview browser window connected; switched to headless `Chrome/159.0.8154.108` via CDP for real browser/SW/offline/update testing.
- On `375px` mobile viewports, when `Back online` and `Update available` display concurrently right after reconnection, the stacked cards temporarily sit over `Continue as Guest` until `Back online` auto-dismisses after `6s` (or is closed manually).
- Remote GitHub Actions run (`PENDING`) and GitHub branch protection configuration were not executed because no commit/push or GitHub API admin action was requested.

---

## 13. Phase 2 — Mobile-First Responsive Design, Tablet & Desktop Optimization (2026-12-21)

Updated PRD: [PRD.md](./PRD.md) (v1.3, §23 & §36). **Verification mode note:** Browser checks used **headless Google Chrome `159.0.8154.108` via CDP** against production `client/dist/` and an ephemeral loopback server backed by `server/src/demo/guestDemoService.ts` (*Lotus Courtyard Residence* demo data). This is **emulation**, not physical Redmi Note 10 Pro, Android Chrome, or iOS Safari hardware testing.

### Root Causes Found & Fixed (61 Frontend Files Modified, `server/` Untouched)
1. **Mobile `/dashboard` horizontal overflow (`433px` on `320–430px` viewports):** Implicit CSS Grid `auto` track sizing on `grid gap-5 lg:grid-cols-3` / `lg:grid-cols-2` without `grid-cols-1` caused wide card children to expand beyond viewport width. Fixed by adding `min-w-0` on `Card` and explicit `grid-cols-1` across every bare responsive `grid` (`DashboardPage`, `DashboardCharts`, `DashboardSummaries`, `DashboardSkeleton`, `PageLoadingSkeleton`, `HeroSection`, `DashboardShowcase`, `FinancialShowcase`, `ConstructionShowcase`, `InteractiveDemo`, `ContractForm`, `ContractDetailsDialog`, `SupplierAgreementForm`, `SupplierAgreementDetailsDialog`, `HousePage`, `SettingsPage`).
2. **Missing page container padding on 3 domain pages:** `SettingsPage` (both owner and guest views), `ContractsPage`, and `SupplierAgreementsPage` lacked outer `mx-auto w-full max-w-7xl px-4 py-5 sm:px-6 sm:py-6 lg:px-8`. Added consistently; removed redundant `pb-24` from 8 other domain pages already padded by `AppShell`.
3. **`DatePicker` clipping & `320px` nested overflow:** Popover was positioned absolutely inside modal dialogs and `react-day-picker`'s lazy-loaded stylesheet (`date-picker-*.css`) loaded after `index.css`, overriding `.rdp-root` sizing. Fixed by rendering in-flow on `< sm` viewports and scoping responsive cell overrides (`36px` at `<= 400px`, `32px` at `<= 340px`) under `.hbt-datepicker .rdp-root`. Final `320×568` check: `rdpScroll: 268 === rdpClient: 268`, `wrapScroll: 284 === wrapClient: 284` (`horizontalOverflow: false`).
4. **Overlay stacking & banner suppression:** Lowered `PwaStatusDock` from `z-[45]` to `z-[38]` so the mobile drawer (`z-40`) and dialogs (`z-50`) render cleanly above PWA notices; suppressed transient `reconnected` / `offlineReady` / `justInstalled` cards whenever offline or `Update available` is active.
5. **Dynamic viewport, safe areas & touch ergonomics:** Added `.h-app-shell` / `.min-h-app-shell` (`100vh` fallback + `100dvh`) and `.safe-area-x`; applied safe-area offsets to `AppShell` header, mobile drawer, bottom nav, and `Dialog`; disabled `Lenis` on `(pointer: coarse)`; added Escape and `>= 1024px` resize close listeners on mobile drawer; enlarged touch targets on hamburger (`44×44`), dialog close (`44×44` mobile), `Button`, `PaginationBar`, `StageReorder`, and card actions; switched `StatCard` KPI values from `truncate` to `break-words leading-tight`; kept `Settings` phone badge single-line (`whitespace-nowrap`).
6. **Tablet bento squeeze:** Switched `FeaturesSection` grid from 3 columns at `md:` to `md:grid-cols-2 lg:grid-cols-6` so `768px–820px` tablets receive balanced 2-column cards.

### 18-Viewport Headless Chrome CDP Verification Matrix (138 Route Checks)

| Category | Viewport (CSS px) | DPR | Routes Checked | Doc Overflow | `<main>` Overflow | Clipped Elements | Result |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| Small mobile | `320×568` | `2` | All 13 routes + unauth `/login` + `HouseEditDialog` DatePicker + `ContractDetailsDialog` | `false` (`320`) | `false` | `0` | `COMPLETED` (Emulated) |
| Mobile | `360×800` | `2` | `/`, `/dashboard`, `/payments`, `/contracts`, `/settings` | `false` | `false` | `0` | `COMPLETED` (Emulated) |
| Mobile | `375×812` | `2` | `/`, `/dashboard`, `/payments`, `/contracts`, `/settings` | `false` | `false` | `0` | `COMPLETED` (Emulated) |
| **Redmi Note 10 Pro (emulated)** | `393×873` | `2.75` | All 13 routes + mobile drawer (`Escape` close, `z-40 > z-38`) + unauth `/login` | `false` (`393`) | `false` | `0` | `COMPLETED` (Emulated) |
| Mobile | `412×915` | `2` | `/`, `/dashboard`, `/payments`, `/contracts`, `/settings` | `false` | `false` | `0` | `COMPLETED` (Emulated) |
| Mobile | `430×932` | `2` | `/`, `/dashboard`, `/payments`, `/contracts`, `/settings` | `false` | `false` | `0` | `COMPLETED` (Emulated) |
| Mobile landscape | `800×360` | `2` | `/`, `/dashboard`, `/payments`, `/contracts`, `/settings` | `false` | `false` | `0` | `COMPLETED` (Emulated) |
| **Redmi landscape (emulated)** | `873×393` | `2.75` | All 13 routes | `false` | `false` | `0` | `COMPLETED` (Emulated) |
| Small tablet | `600×960` | `1.5` | `/`, `/dashboard`, `/payments`, `/contracts`, `/settings` | `false` | `false` | `0` | `COMPLETED` (Emulated) |
| Tablet | `768×1024` | `1.5` | All 13 routes | `false` | `false` | `0` | `COMPLETED` (Emulated) |
| Tablet | `820×1180` | `1.5` | `/`, `/dashboard`, `/payments`, `/contracts`, `/settings` | `false` | `false` | `0` | `COMPLETED` (Emulated) |
| Tablet landscape | `1024×768` | `1` | `/`, `/dashboard`, `/payments`, `/contracts`, `/settings` | `false` | `false` | `0` | `COMPLETED` (Emulated) |
| Laptop | `1280×720` | `1` | `/`, `/dashboard`, `/payments`, `/contracts`, `/settings` | `false` | `false` | `0` | `COMPLETED` (Emulated) |
| Laptop | `1366×768` | `1` | `/`, `/dashboard`, `/payments`, `/contracts`, `/settings` | `false` | `false` | `0` | `COMPLETED` (Emulated) |
| Laptop | `1440×900` | `1` | All 13 routes | `false` | `false` | `0` | `COMPLETED` (Emulated) |
| Desktop | `1600×900` | `1` | `/`, `/dashboard`, `/payments`, `/contracts`, `/settings` | `false` | `false` | `0` | `COMPLETED` (Emulated) |
| Desktop | `1920×1080` | `1` | All 13 routes | `false` | `false` | `0` | `COMPLETED` (Emulated) |
| Large desktop | `2560×1440` | `1` | `/`, `/dashboard`, `/payments`, `/contracts`, `/settings` | `false` | `false` | `0` | `COMPLETED` (Emulated) |

- **Additional checks:** `consoleErrorCount: 0`, `exceptionCount: 0`, `unauthDashboardRedirect: "/login"`, `drawerClosedAfterEsc: true`, `drawerLayerCheck: { drawerParentZ: "40", dockZ: "38" }`, `rdpOverflowCheck: { rdpScroll: 268, rdpClient: 268, wrapScroll: 284, wrapClient: 284, horizontalOverflow: false }`.
- **Screenshots visually inspected:** `resp-redmi-dashboard.png`, `resp-redmi-settings.png`, `resp-redmi-drawer.png`, `resp-redmi-landing.png`, `resp-redmi-payments.png`, `resp-redmi-contracts.png`, `resp-redmi-login.png`, `resp-320-dashboard.png`, `resp-320-settings.png`, `resp-320-payments.png`, `resp-320-login.png`, `resp-320-datepicker-dialog.png`, `resp-tablet-768-dashboard.png`, `resp-tablet-768-landing.png`, `resp-desktop-1440-dashboard.png`, `resp-desktop-1920-dashboard.png`.

### Phase 2 Regression Results

| Check | Command | Result |
| :--- | :--- | :--- |
| **Client TypeScript** | `npm run typecheck` (`client/`) | `COMPLETED` — Exited `0` |
| **Client ESLint** | `npm run lint` (`client/`) | `COMPLETED` — Exited `0` (`0` errors, `0` warnings) |
| **Client Build + PWA** | `npm run build` (`client/`) | `COMPLETED` — Exited `0` (`3721` modules, `3.70s`, `73` precache entries, `1821.67 KiB`) |
| **Client PWA Validation** | `npm run validate:pwa` (`client/`) | `COMPLETED` — Exited `0` (`--require-maskable`) |
| **Client Tests** | `npm test` (`client/`) | `COMPLETED` — `13/13` passed (`0` failed) |
| **Server TypeScript** | `npm run typecheck` (`server/`) | `COMPLETED` — Exited `0` |
| **Server Build** | `npm run build` (`server/`) | `COMPLETED` — Exited `0` |
| **Server Tests** | `npm test` (`server/`) | `COMPLETED` — `5/5` passed (`5.90s` solo run; initial concurrent run hit `10000ms` `beforeAll` hook timeout under parallel client build CPU load) |

### Remaining Phase 2 Verification Items & Limitations
- Physical **Redmi Note 10 Pro** hardware testing (MIUI Chrome/installed PWA standalone mode, gesture nav bar, punch-hole cutout, on-screen soft keyboard resizing) — `NEEDS VERIFICATION`.
- Real iOS Safari & Android Chrome standalone PWA install and viewport-height behavior — `NEEDS VERIFICATION`.
- Live Express + MongoDB + Cloudinary CRUD, receipt upload, PDF preview, and browser zoom checks — `BLOCKED` (no live DB/Cloudinary server attached).
- Baseline gaps remaining after PR #18, PR #19 (`feature/budgets`), and `feature/reports`: `limit: 100` reference lookup cap and Playwright E2E coverage.

---

## 14. Post-Merge Update — PR #18, PR #19 & Reports Module (2026-12-30)

- **Merged in PR #18 (`d2b3687` on `main`, CI run `52806212539` passing):** Added `PATCH /api/stages/:stageId/restore`, normalized CORS handling & 404 `ApiError` handler, expanded backend error middleware/validator/service hardening, added client `CommandPalette` + `command-actions.ts`, `MaterialDetailsDialog`, `StageDetailsDialog`, `CopyButton`, and local timezone date helper (`date.ts`), and removed unused legacy files (`App.css`, `VendorActions.tsx`, `VendorPagination.tsx`, `FeaturePlaceholderPage.tsx`).
- **Added on `feature/budgets`:**
  - **Backend:** `server/src/constants/budget.ts`, `server/src/models/Budget.ts` (unique active `stageId` partial index, integer paise storage), `server/src/validators/budget.schema.ts`, `server/src/services/budget.service.ts`, `server/src/controllers/budget.controller.ts`, `server/src/routes/budget.routes.ts` mounted at `/api/budgets` with `authenticate` + `createGuestDomainGuard("budgets")`, plus isolated demo data in `guestDemoService.ts`.
  - **Frontend:** `client/src/api/budgets.api.ts`, `client/src/features/budgets/*`, `client/src/components/budgets/*` (`BudgetSummaryCards`, `BudgetChart`, `BudgetStageCard`, `BudgetFormDialog`, `BudgetDeleteDialog`), lazy-loaded `client/src/pages/Budgets/BudgetsPage.tsx` at `/budgets`, sidebar/header & `CommandPalette` integration, and cache invalidation across payment/expense/stage/house mutations.
  - **Verification:** Server `typecheck`, `build`, and Vitest (`10/10`: `budgetCalculations.test.ts` 4/4 + `guestAuth.test.ts` 6/6) passed; Client `typecheck`, `lint`, `build` (`3738` modules, `80` precache entries), `validate:pwa`, and `node --test` (`13/13`) passed.
  - **Remaining next:** Live MongoDB/Cloudinary smoke test for Budgets & Reports CRUD/exports, physical device PWA install check, `limit: 100` lookup search if catalogs grow, and Playwright E2E coverage.

## 15. Reports & Exports Module (`feature/reports` · 2026-12-30)

- **PR #19 merged (`98c0ad5` on `main`, CI run `52810181108` passing):** Stage-wise Budgets module is now live on `main`.
- **Added on `feature/reports`:**
  - **Backend:** Replaced empty placeholders in `server/src/services/report.service.ts`, `server/src/controllers/report.controller.ts`, and `server/src/routes/report.routes.ts`; added `server/src/validators/report.schema.ts`; mounted `/api/reports` in `server/src/app.ts` with `authenticate` + `createGuestDomainGuard("reports")`; added isolated demo report + CSV export support in `guestDemoService.ts`.
  - **Frontend:** Added `client/src/api/reports.api.ts`, `client/src/features/reports/*`, `client/src/components/reports/{ReportPrintHeader,ReportDataTables}.tsx`, lazy-loaded `client/src/pages/Reports/ReportsPage.tsx` at `/reports`, `@media print` stylesheet rules in `client/src/index.css`, and nav/`CommandPalette` shortcuts.
  - **Verification:** Server `typecheck`, `build`, and Vitest (`3` files, `14/14`: `budgetCalculations.test.ts` 4/4, `reportCalculations.test.ts` 4/4, `guestAuth.test.ts` 6/6) passed; Client `typecheck`, `lint`, `build` (`3744` modules, `83` precache entries, `1991.12 KiB`), `validate:pwa`, and `node --test` (`13/13`) passed.
