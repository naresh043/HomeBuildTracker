# Product Requirements Document (PRD) — HomeBuild Tracker (Sanjeev's HomeTracker)

**Document Version:** 1.5  
**Last Updated:** 2026-12-30  
**Product Name:** HomeBuild Tracker (Sanjeev's HomeTracker)  
**Addenda:** [PRD-PWA-GITHUB-ENGINEERING-ADDENDUM.md](./PRD-PWA-GITHUB-ENGINEERING-ADDENDUM.md) (Production PWA, New App Icon & GitHub CI Specification)  

---

## 1. Project Overview

HomeBuild Tracker (branded in the UI as **Sanjeev's HomeTracker**) is a full-stack personal residential construction financial and operations management web application built as an installable Progressive Web App (PWA). It tracks construction progress across ordered milestones, manages house budget configuration, tracks vendors (contractors, material suppliers, service providers), catalogs materials, verifies material deliveries, tracks contractor contracts and supplier advance agreements, records itemized expenses, verifies payments (including multi-family contributor tracking), and links uploaded image/PDF receipts.

### Implementation Distinction Summary
- **Implemented Functionality (Full-Stack Verified):** Authentication (`POST /api/auth/login`, `logout`, `me`), Dashboard (`GET /api/dashboard`), House Configuration (`/api/house`), Construction Stages (`/api/stages`), Vendors (`/api/vendors`), Materials (`/api/materials`), Material Receipts (`/api/material-receipts`), Payments (`/api/payments`), Expenses (`/api/expenses`), Receipts with Cloudinary image/PDF storage & authenticated streaming (`/api/receipts`), Contracts (`/api/contracts`), Supplier Agreements (`/api/supplier-agreements`), Health Check (`/api/health`).
- **UI/UX Redesign Improvements (Completed in Client):** Modern SaaS design system with CSS tokens & Inter typography, collapsible desktop sidebar + responsive mobile drawer/bottom nav (`AppShell`), animated `motion/react` transitions, scoped Lenis smooth scrolling, redesigned Dashboard KPIs/charts/summaries, unified `Dialog`/`ConfirmDialog`/`FilterBar`/`SearchInput`/`Badge`/`PaginationBar`/`EmptyState`/`ErrorState` components, redesigned forms and detail dialogs across all domain modules, structured `SettingsPage`, and resolution of verified frontend bugs (House budget paise/rupee display, duplicate Construction Stage modal, Contract/Supplier Agreement selectors in Payments, Supplier Agreement selector in Material Receipts, empty-catalog material categories, login rate limiting).
- **Incomplete Functionality (Verified Gaps):**
  - All core backend modules (including `Budgets` and `Reports`) are now implemented and mounted.
  - Automated backend integration and unit tests (`guestAuth.test.ts`, `budgetCalculations.test.ts`, `reportCalculations.test.ts`) and client PWA invariant tests (`pwa.test.mjs` + `validate-pwa.mjs`) are implemented; Playwright E2E and broader UI/unit suites remain planned.
- **Planned Functionality (Not Yet Implemented):** Full Playwright E2E tests, server-side reference lookup search beyond `limit: 100`, and offline mutation sync (intentionally deferred).

---

## 2. Product Vision

Provide homeowners and family coordinators managing an independent house build with a transparent, single-source-of-truth financial and execution command center—combining institutional-grade financial clarity (like Stripe or Linear) with construction-site practicality on mobile and desktop PWAs.

---

## 3. Problem Statement

Homeowners building residential houses in India commonly coordinate dozens of contractors, material suppliers, family contributors, paper bills, UPI screenshots, and stage advances across WhatsApp chats, notebooks, and spreadsheets. This leads to:
1. Unclear total spending vs. verified spending vs. pending verifications.
2. Lost paper bills or unlinked UPI receipts without clear audit trails.
3. Advance-payment confusion with material suppliers (whether money is still an unused advance or owed for delivered materials) and contractors (contract value vs. installments paid).
4. Difficulty tracking which family member paid which vendor for which construction stage.

---

## 4. Target Users

- **Primary Users:** Individual homeowners (`SANJEEV` / family admins) funding, tracking, and auditing residential construction end to end.
- **Secondary Users:** Trusted family co-payers/contributors whose payments are recorded under `paidByUserId` and reconciled in family summaries.

---

## 5. User Personas

| Persona | Role | Goals | Pain Points Solved |
| :--- | :--- | :--- | :--- |
| **Sanjeev (Primary Homeowner)** | Project Owner / Admin | Track overall budget utilization, verify pending contractor & supplier bills, ensure no duplicate payments or unlinked receipts. | Replaces fragmented spreadsheets with real-time Dashboard KPIs, pending-verification alerts, and advance balance summaries. |
| **Family Co-Payer** | Co-Contributor | Pay urgent material or labor bills on-site via UPI/Cash and attach the bill photo cleanly. | Quick mobile PWA entry (`Payments`, `Receipts`, `Expenses`) with receipt verification workflow. |

---

## 6. Business Objectives

1. Eliminate untracked construction cash leakage by requiring structured categorization, stage attribution, and optional two-step verification on payments, material receipts, and expenses.
2. Provide immediate visibility into advance balances and remaining contract liabilities before issuing additional disbursements.
3. Preserve financial precision (`integer paise` storage on MongoDB) and non-destructive auditability (soft-delete + restore across domain collections).

---

## 7. Product Goals

- **Clarity:** Present high-signal financial figures (`Total Spending`, `Total Paid`, `Other Expenses`, `Outstanding Amount`) and construction stage progress cleanly without cognitive clutter.
- **Accountability:** Keep a clear link between Vendors -> Contracts / Supplier Agreements -> Payments / Material Receipts -> Uploaded Receipts.
- **Mobility & Speed:** Support quick data capture and verification on mobile viewports as well as dense analytical inspection on desktop.

---

## 8. Scope

### In Scope (Implemented)
- Cookie-based JWT authentication (`/login`, session persistence, logout, login rate limiting).
- House configuration (project details, built-up area, budget min/max in rupees persisted as paise, working budget, current stage selector).
- Construction stages CRUD, default stage initialization, drag-and-drop & keyboard-accessible arrow reordering, stage filtering, and soft delete.
- Vendors, Materials, and Material Receipts CRUD + verification + soft delete/restore.
- Payments CRUD, conditional fields (UPI, contractor contract, supplier agreement, service stage), verification, soft delete/restore, pagination.
- Expenses CRUD, category & date/amount filtering, verification, soft delete/restore.
- Receipts (image & PDF upload to Cloudinary via Multer, previewing, downloading, linking/unlinking to Payments and Expenses).
- Contracts (scope included/excluded builders, rate × measurement / lump sum calculations, financial summary & payment history).
- Supplier Agreements (material selection, advance tracking, financial summary, linked payment & material receipt histories).
- Settings page (account/session summary, local UI/motion/scroll preferences, live setup & `/api/health` diagnostics, PWA mode check).

### Out of Scope / Deferred
- Multi-tenant organization management or multi-house switching (single-house configuration model `HouseConfiguration`).
- GST invoice generation or external accounting software sync.

---

## 9. Functional Requirements

1. **FR-01 Session Management:** Users authenticate via email/password (`POST /api/auth/login`), persist state via HTTP-only cookies checked on bootstrap (`GET /api/auth/me`), and log out cleanly (`POST /api/auth/logout`).
2. **FR-02 Master Data Governance:** Users manage Vendors (`CONTRACTOR`, `MATERIAL_SUPPLIER`, `SERVICE`, `OTHER`), Materials (with catalog categories and units), and Construction Stages (sequential order, status).
3. **FR-03 Financial Ledger Tracking:** Users record Payments and Expenses with rupee inputs converted accurately to integer paise in persistence and returned accurately in rupees.
4. **FR-04 Agreement & Contract Reconciliation:** Contracts and Supplier Agreements dynamically calculate total paid, remaining balance, unused advance, or amount owed from linked verified/recorded transactions.
5. **FR-05 Evidence Attachment:** Users upload receipt images and PDFs (`multer` + Cloudinary) and link/unlink them to Payments and Expenses via secure authenticated file endpoints.
6. **FR-06 Soft Delete & Restore:** Deleting records in Vendors, Materials, Material Receipts, Payments, Expenses, Receipts, Contracts, and Supplier Agreements marks them archived (`isDeleted: true`) with non-destructive restore capability.

---

## 10. Non-Functional Requirements

- **NFR-01 Data Integrity:** Zod validation on both React Hook Form clients and Express request middleware (`validate.middleware.ts`).
- **NFR-02 Responsive Fidelity:** Mobile-first functional parity across small phones (`320px+`), standard phones including Redmi Note 10 Pro (`393×873`), tablets (`600px–1024px`), laptops (`1280px–1440px`), and large desktops (`1600px–2560px`), including `100dvh` dynamic viewport sizing, safe-area insets in standalone PWA mode, and zero unintended page-level or nested horizontal overflow.
- **NFR-03 Accessibility:** Semantic HTML landmarks, ARIA modal/dialog semantics, Escape-to-close overlays, focus-visible rings, and reduced-motion support (`prefers-reduced-motion` + manual toggle).
- **NFR-04 Performance:** Route-level `React.lazy` code splitting, TanStack React Query caching/invalidation, single Lenis RAF loop cleanup on unmount.

---

## 11. Complete Feature Descriptions

Each feature module preserves its backend API integration and extends the UI with unified cards, filter bars, search inputs, modal/bottom-sheet dialogs, loading skeletons, empty states, and retryable error states:
- **Dashboard:** Aggregates construction KPIs, budget health bar, pending actions, monthly bar chart, category spending donut chart, supplier/contractor/family cards, and recent activity.
- **House:** First-time onboarding setup state, overview banner, current active stage selector, floor/layout overview, and edit dialog.
- **Construction Stages:** Progress bar summary, ordered cards with HTML5 drag-and-drop & accessible move-up/move-down buttons, initialize-defaults CTA, add/edit modal, and delete confirmation.
- **Vendors, Materials, Material Receipts, Payments, Expenses, Receipts, Contracts, Supplier Agreements, Settings:** Documented individually in Sections 12–21 below.

### 11B. Public SaaS Landing Page Requirements (`/` Route)

- **Route Separation & Security:** The public `/` route (`client/src/pages/LandingPage.tsx`) is accessible to unauthenticated visitors without exposing any private family records or bypassing `/dashboard` `ProtectedRoute` authentication. Installed PWA launches directly into `/dashboard` (`start_url: "/dashboard"`).
- **Regal Nuptial Minimal Aesthetic:** Uses `#6F1029` (Deep Burgundy), `#B9A17D` (Muted Gold), `#7B1530` (Rich Wine Burgundy hover/grad), `#292626` (Charcoal dark sections/headings/footer), `#F5EEEE` warm cream background, `#FFFFFF` cards, `#F8F2F1` secondary surface, `#E9DEDE` borders, and distinct semantic status tones.
- **13 Marketing Sections:**
  1. Sticky Reading-Progress Navbar (`LandingNavbar.tsx`) with smooth section anchor scrolling (`Home`, `Features`, `How It Works`, `Benefits`, `FAQ`), `Login`, `Get Started`, and animated mobile drawer.
  2. Split Hero (`HeroSection.tsx`) with staggered reveal, GSAP entrance preview frame, parallax floating cards, *"Explore the Dashboard"* (guest auth flow), and *"Discover Features"* CTAs.
  3. Browser-Framed Product Dashboard Showcase (`DashboardShowcase.tsx`) displaying sample KPIs, progress/budget meters, Recharts monthly bar chart, and recent ledger activity.
  4. Value Proposition (`ValueProposition.tsx`) with 4 verified value pillars (no fabricated metrics or testimonials).
  5. Asymmetric Interactive Bento Features Grid (`FeaturesSection.tsx`) showcasing all 8 actual workspace modules with mini previews.
  6. 4-Step How It Works Timeline (`HowItWorksSection.tsx`) with animated horizontal desktop / vertical mobile connecting progress.
  7. Financial Management Showcase (`FinancialShowcase.tsx`) featuring Indian currency (`₹`) KPIs, Recharts donut breakdown, and animated budget meter.
  8. Construction Progress Showcase (`ConstructionShowcase.tsx`) with milestone statuses and viewport-animated completion bar.
  9. Security & Data Integrity Section (`SecuritySection.tsx`) on `#292626` charcoal highlighting verified session/cookie, Multer/Cloudinary, audit, and guest read-only protections.
  10. Interactive Tabbed Product Demo (`InteractiveDemo.tsx`) switching smoothly across `Dashboard`, `Construction`, `Payments`, `Expenses`, and `Materials` via Motion `layoutId` and `AnimatePresence`.
  11. Guest Access Conversion Section (`GuestAccessSection.tsx`) connecting *"Explore as Guest"* directly to `POST /api/auth/guest`.
  12. Accessible 10-Question FAQ Accordion (`FAQSection.tsx`) with `aria-expanded` / `aria-controls` keyboard support.
  13. Final CTA & Footer (`FinalCTA.tsx`, `LandingFooter.tsx`) with verified links (`Home`, `Features`, `How It Works`, `Guest Access`, `Login`) and dynamic copyright year.
- **SEO & Motion Architecture:** Title, description, robots, Open Graph, and Twitter metadata configured in `client/index.html` without inventing external domains or legal links. Combines single scoped `Lenis` smooth scrolling, `GSAP` hero entrance timeline, and `Motion` scroll/stagger/parallax interactions with `prefers-reduced-motion` support.

---

## 12. Authentication Requirements

- **Normal Owner Authentication (Implemented):**
  - `LoginPage` with email/password inputs, show/hide password toggle, Zod schema validation, loading state, backend error banner, and post-login redirect to intended route.
  - Protected & Public route guards (`ProtectedRoute.tsx`, `PublicRoute.tsx`) driven by Redux `auth` slice (`authSlice.ts`).
  - `express-rate-limit` middleware wired on `POST /api/auth/login` (`20 requests / 15 minutes`, bypassed in `NODE_ENV === "test"`).
- **Read-Only Guest Authentication & Authorization (Implemented):**
  - `LoginPage` presents an `"OR"` divider below the login form with a secondary **Continue as Guest** button (`guestLogin` thunk -> `POST /api/auth/guest`) and informational copy (*"Explore HomeBuild Tracker using a read-only demo account."*).
  - Guest login issues a valid HTTP-only JWT cookie for a dedicated `role: "GUEST"` MongoDB `User` record (`authenticateGuestUser`), seeded reproducibly via `npm run seed:guest` (`server/src/scripts/seedGuest.ts`) and configured via `GUEST_LOGIN_ENABLED`, `GUEST_USER_NAME`, `GUEST_USER_EMAIL`, and `GUEST_USER_PASSWORD` environment variables (never hardcoded in frontend source or production code).
  - **Backend Read-Only Enforcement:** `createGuestDomainGuard` (`server/src/middleware/guest.middleware.ts`) runs after `authenticate` across all 11 domain routers (`dashboard`, `house`, `stages`, `vendors`, `materials`, `material-receipts`, `payments`, `expenses`, `receipts`, `contracts`, `supplier-agreements`). Every `POST`, `PUT`, `PATCH`, and `DELETE` request from a `GUEST` user is rejected immediately with HTTP `403` (`GUEST_READ_ONLY`). Frontend never controls authorization flags (`role` is loaded exclusively from MongoDB per request).
  - **Guest Data Isolation:** Authenticated guest `GET` queries never query real private family MongoDB collections; `handleGuestGetRequest` (`server/src/demo/guestDemoService.ts`) serves an entirely fictional demonstration project (*Lotus Courtyard Residence*), returning `404` if any non-demo family ID is requested.
  - **Guest User Experience:** Shows a persistent `"Guest Mode"` badge and `"You are exploring HomeBuild Tracker in read-only guest mode."` banner inside `AppShell.tsx`, hides/disables mutation actions across domain headers/cards/detail dialogs (`useIsGuest`), locks administrative `/settings`, displays friendly feedback on restricted `403` attempts (`api/client.ts`), and clears React Query cache on login/logout.

---

## 13. Dashboard Requirements

- **Implemented:**
  - Consumes `GET /api/dashboard` (`dashboard.service.ts`).
  - **KPI Stat Cards:** Total Spending, Total Paid, Other Expenses, Outstanding Amount (real values, zero invented trend percentages).
  - **House & Stage Overview:** Displays project name, current stage badge/card, completed vs total stages progress bar, budget min–max range and working budget utilization bar.
  - **Pending Actions:** Navigates users directly to `/payments`, `/contracts`, or `/supplier-agreements` for unverified payments, contractor balances, supplier amounts owed, and unused advances.
  - **Visualizations (Recharts):** Monthly spending bar chart (`monthlySpending`) and category spending donut chart (`spendingBreakdown`) with formatted `₹` tooltips.
  - **Summaries & Recent Transactions:** Supplier balances, contractor progress, family payment breakdowns, and recent payment/expense feed.

---

## 14. Construction Management Requirements

- **House (`/house`):**
  - Displays budget range formatted cleanly in `₹` after fixing the `/100` paise conversion issue on `house.budgetMin` / `house.budgetMax` before calling `formatHouseBudgetRange`.
  - Allows editing house specs, budget bounds, layout notes, and updating current active stage (`PATCH /api/house/current-stage`).
- **Construction Stages (`/construction`):**
  - Supports searching, filtering by status (`NOT_STARTED`, `IN_PROGRESS`, `COMPLETED`, `ON_HOLD`), initializing default construction stages (`POST /api/stages/initialize-defaults`), reordering via drag-and-drop or up/down arrow buttons (`PATCH /api/stages/reorder`), creating/updating stages, and soft-deleting stages (`DELETE /api/stages/:stageId`).
  - *Known Backend Gap:* Stage restore (`PATCH /api/stages/:stageId/restore`) is unimplemented on the server router (`stage.routes.ts`); documented in Section 32.

---

## 15. Financial Management Requirements

- **Payments (`/payments`):**
  - Full CRUD, pagination, search/type/method/receipt/verification filters, soft-delete/restore, and verification action (`PATCH /api/payments/:id/verify`).
  - Conditional form logic (`PaymentForm.tsx`): UPI fields (`upiApp`, `transactionReference`) for `UPI` method; searchable/accessible dropdown selectors for **Contracts** (`relatedContractId`) and **Supplier Agreements** (`relatedSupplierAgreementId`) replacing raw manual ID input; **Service Stage** association (`stageId`).
- **Expenses (`/expenses`):**
  - Full CRUD, category badges, search, category/verification/date-range/min-max-amount filters, verification, soft-delete/restore, and detail dialog.

---

## 16. Vendor Management Requirements

- **Vendors (`/vendors`):**
  - Full CRUD, search, type filter (`CONTRACTOR`, `MATERIAL_SUPPLIER`, `SERVICE`, `OTHER`), status filter (`ACTIVE`, `INACTIVE`), archived toggle, pagination (`PaginationBar`), `VendorDetailsDialog` inspection modal, and archive/restore actions.

---

## 17. Materials Management Requirements

- **Materials (`/materials`):**
  - Full CRUD, search, category filter, unit indicators, soft-delete/restore.
  - **Empty Catalog Resilience (`material.utils.ts` + `MaterialForm.tsx`):** Merges `STANDARD_MATERIAL_CATEGORIES` with existing catalog categories so category dropdowns always offer construction defaults even when the database has zero materials, while still allowing custom category entry.

---

## 18. Receipt Management Requirements

- **Material Receipts (`/material-receipts`):**
  - Tracks vendor material deliveries (`materialId`, `quantity`, `unit`, `unitPrice`, derived `totalAmount`, `stageId`, `date`, `verificationStatus`), optional **Supplier Agreement** linkage (`agreementId` selector filtered by selected vendor), verification, detail inspection dialog, and soft-delete/restore.
- **Receipts (`/receipts`):**
  - Multipart upload (`POST /api/receipts`) supporting images and PDFs with live upload progress feedback.
  - Previews images directly and renders PDFs securely via authenticated blob/iframe handling (`ReceiptFilePreview.tsx`) on desktop with mobile-friendly external/download fallback.
  - Supports linking and unlinking receipts to/from Payments and Expenses, plus delete/restore.

---

## 19. Contract Management Requirements

- **Contracts (`/contracts`):**
  - Full CRUD, advanced multi-criteria filter bar (search, vendor, type, rate unit, status, start date range, archived toggle), and pagination.
  - `ContractForm.tsx` provides dynamic **Included Scope** and **Excluded Scope** item builders, live estimated contract value preview (`rate * measurement` or `LUMP_SUM` rate), and validation ensuring advance does not exceed contract value.
  - `ContractDetailsDialog.tsx` fetches `GET /api/contracts/:id/summary` to display total paid, remaining balance, payment progress bar, and linked payment history.

---

## 20. Supplier Agreement Requirements

- **Supplier Agreements (`/supplier-agreements`):**
  - Full CRUD, vendor/status filters, archived view, and `pages`-based pagination (`SupplierAgreementPagination`).
  - Multi-select checklist & badge chips for covered materials filtered to active `MATERIAL_SUPPLIER` vendors.
  - `SupplierAgreementDetailsDialog.tsx` fetches `GET /api/supplier-agreements/:id/summary` (advance amount, total paid, total material received, net balance & balance classification) and displays live filtered **Payment History** (`relatedSupplierAgreementId`) and **Material Receipt History** (`agreementId`).

---

## 21. UI/UX Requirements

- Modern minimalist financial SaaS aesthetic inspired by Linear, Stripe Dashboard, and Vercel Dashboard.
- Unified component primitives (`PageHeader`, `Breadcrumbs`, `FilterBar`, `SearchInput`, `Dialog`, `ConfirmDialog`, `StatCard`, `Badge`, `Card`, `EmptyState`, `ErrorState`, `PaginationBar`).
- Consistent spacing, `tabular-nums` alignment on all currency values, non-blocking background-refetch indicator (`UpdatingBanner`), and clear empty/loading/error states across all routes.

---

## 22. Design System — Regal Nuptial Minimal Visual Identity

- **Typography (`index.html` + `index.css`):** `Inter` sans-serif webfont, standardized hierarchy for page titles, section headers, card titles, form labels, metadata captions, and tabular financial numerals.
- **Exact Regal Nuptial Minimal Color Palette (`client/src/index.css`):**
  - **Primary:** Deep Burgundy `#6F1029` (`--primary`, `--brand`, `--ring`) — primary buttons, active nav indicators, key highlights, primary links.
  - **Secondary:** Muted Gold / Warm Taupe `#B9A17D` (`--gold`) — secondary buttons, financial accents, chart highlights, supporting badges.
  - **Tertiary:** Rich Wine Burgundy `#7B1530` (`--tertiary`) — primary button hover states, gradient combinations, selected highlights.
  - **Neutral Charcoal:** `#292626` (`--foreground`, `--neutral`) — main text, headings, labels, high-contrast dark surfaces.
  - **Supporting Surfaces & Text:** Main background `#F5EEEE`, Card surface `#FFFFFF`, Secondary surface `#F8F2F1`, Borders `#E9DEDE`, Muted foreground `#5F5555` (tuned warm charcoal-taupe for WCAG AA `>= 4.5:1` contrast across `#FFFFFF`, `#F5EEEE`, `#F8F2F1`, `#F5E6EA`, and `#F3EBDD`), Light burgundy surface `#F5E6EA`, Light gold surface `#F3EBDD`.
  - **Semantic Status Colors (Preserved Distinct):** Emerald Success (`#059669`), Amber Warning (`#D97706`), Rose Destructive (`#E11D48`), Blue Info (`#2563EB`).
- **Typography Scale & CSS Cascade:**
  - Base element resets (`*`, `html`, `body`, `h1`–`h6`, `p`, `a`, form controls) live inside `@layer base` in `client/src/index.css` with inherited heading color so Tailwind utility classes (such as `text-white` on `#292626` charcoal and `#6F1029` burgundy sections) never get overridden by global defaults.
  - Standardized sizing: body text `15px–16px` (`line-height: 1.6`), hero display `36px` mobile / `54px` desktop, section headings `28px` mobile / `36px` desktop, page titles `24px–30px`, form labels `14px`, card titles `18px–20px`, and minimum metadata sizing of `12px` (`text-xs`) throughout the landing page and application modules.
- **Button Hierarchy & Elevation:** Primary (`#6F1029` -> hover `#7B1530`, white text, `min-h-11` default / `min-h-12` CTA), Outlined (`#6F1029` border/text with `#F5E6EA` hover), Secondary (`#F3EBDD` / `#B9A17D` gold tint paired strictly with `#292626` charcoal text for contrast), Destructive (`#E11D48`), warm charcoal shadows (`shadow-card`, `shadow-card-hover`, `shadow-dialog`), and `rounded-xl` / `rounded-2xl` geometry.
- **Card Spacing & Contrast Guardrails:** Generous internal padding (`20px–24px` across `CardHeader`, `CardContent`, landing bento cards, and KPI cards), non-overlapping Hero highlight cards arranged beneath the preview frame, pure `#FFFFFF` / `#F5EEEE` copy on dark charcoal (`#292626`) and burgundy (`#6F1029`) surfaces, and high-contrast `text-brand` icons on soft burgundy surfaces (`bg-brand-soft`).

---

## 23. Responsive Design Requirements

- **Mobile-First Philosophy:** Smartphone usability (`320px+`, prioritized for Redmi Note 10 Pro CSS viewport `393×873`) is the primary baseline experience; tablet (`600px–1023px`), laptop (`1024px–1439px`), and desktop (`1440px–2560px`) enhance layout density progressively without hiding features or distorting financial figures.
- **Global Foundations (`index.css`):** Dynamic viewport helpers (`.h-app-shell`, `.min-h-app-shell` using `100vh` fallback + `100dvh`), horizontal safe-area helper (`.safe-area-x` alongside `.safe-area-top` / `.safe-area-bottom`), explicit `grid-cols-1` + `min-w-0` on multi-column grids to prevent implicit CSS Grid `auto`-track overflow, and `16px` mobile form inputs (`< 640px`) to prevent iOS focus auto-zoom.
- **Desktop (`lg+`):** Collapsible navigation sidebar (`256px` expanded / `76px` collapsed icon rail) + sticky contextual page header with breadcrumbs and profile dropdown, preserving efficient multi-column dashboards and full domain layouts.
- **Tablet (`sm` / `md` / `1024px`):** Adaptive 2-column grids on dashboards, filter bars, landing bento cards (`md:grid-cols-2 lg:grid-cols-6`), and entity cards without cramped card widths.
- **Mobile (`< lg`):** Compact top header respecting `env(safe-area-inset-top)` and horizontal safe areas, slide-over drawer (`AnimatePresence`, `z-40`, Escape-to-close, auto-close on resize `>= 1024px`, safe-area constrained height), and fixed 5-slot bottom navigation bar respecting `env(safe-area-inset-bottom)` and horizontal insets with matching bottom padding on `<main>`. `Lenis` smooth scrolling is disabled on `(pointer: coarse)` touch devices so native touch inertia stays responsive.
- **Financial & Document Clarity:** Primary KPI amounts (`StatCard`) wrap cleanly instead of truncating; currency values use `tabular-nums`; domain headers, filters, transaction rows, and summary cards wrap gracefully at `320px+`.
- **Forms, Overlays & Touch Targets:** `Dialog` locks background body scroll, respects top/bottom safe areas, and uses enlarged mobile close controls (`44×44 px` on mobile). `DatePicker` renders in-flow on `< sm` viewports and applies `.hbt-datepicker .rdp-root` sizing overrides (`32px`/`36px` day cells below `340px`/`400px`) to fit `320px` screens without horizontal scroll. Primary buttons, hamburger toggle, pagination, and key row controls target `>= 40–44 px` on mobile. `PwaStatusDock` layers at `z-[38]` so mobile navigation drawers (`z-40`) and dialogs (`z-50`) render cleanly above PWA notices.

---

## 24. Animation Requirements

- **Installed Libraries:**
  - `motion` (`motion/react` v15.x): Page/section entrance transitions (`MotionPage`, `MotionSection`), staggered card grids (`MotionGrid`, `MotionCardItem`), animated modal/bottom-sheet dialogs (`Dialog`, `ConfirmDialog`), mobile navigation drawer, and global `<MotionConfig reducedMotion={...}>`.
  - `lenis` (v1.3.x): Single instance scoped to the `<main>` scroll container in `AppShell.tsx`, synced with React Router pathname scroll resets, preference toggle in `SettingsPage`, and destroyed cleanly on unmount.
  - `gsap` (v3.15.x): Installed and approved in dependencies for advanced timeline/scroll choreography where needed without duplicating Motion's declarative transitions.
- **Reduced Motion:** Honors both OS `(prefers-reduced-motion: reduce)` and user-selectable compact-animation preference in `SettingsPage`.

---

## 25. Accessibility Requirements

- Semantic `<header>`, `<nav>`, `<main>`, `<article>`, and `<section>` structure.
- Accessible modals (`role="dialog"` / `role="alertdialog"`, `aria-modal="true"`, `aria-labelledby`, Escape key dismissal).
- Keyboard-accessible construction stage reordering (`ArrowUp` / `ArrowDown` action buttons alongside drag-and-drop).
- High-contrast focus outlines (`focus-visible:ring-2`) and screen-reader labels on icon buttons.

---

## 26. PWA Requirements

- Uses `vite-plugin-pwa` (`v1.3.0`, `generateSW`) with **`registerType: "prompt"`**, `injectRegister: false`, `skipWaiting: false`, `clientsClaim: false`, `cleanupOutdatedCaches: true`, and `devOptions.enabled: false` in `client/vite.config.ts`.
- Full brand icon suite generated from a fresh original `1024×1024` master (`#74162E`–`#580F22` wine burgundy, cream house silhouette, brushed champagne-gold roof and checkmark): `pwa-192x192.png` (`any`), `pwa-512x512.png` (`any`), dedicated safe-area `pwa-maskable-512x512.png` (`maskable`), `apple-touch-icon.png` (`180×180`), `favicon-16x16.png`, `favicon-32x32.png`, `favicon-48x48.png`, and multi-size `favicon.ico`. Obsolete Vite default `favicon.svg` removed.
- Strict private-data exclusions: `navigateFallbackDenylist` blocks `/api` and static asset paths, and `runtimeCaching` allows **only** exact-origin public Google Fonts (`fonts.googleapis.com`, `fonts.gstatic.com`). No authenticated `/api/**` traffic, financial data, auth responses, or Cloudinary resources are cached persistently.
- Accessible offline/reconnection UX (`PwaStatusDock`, `useOnlineStatus`), prompted update banner with single-reload guard (`PwaContext`), `beforeinstallprompt` + standalone + iOS Safari manual guidance, honest live Settings PWA diagnostics, and `queryClient.clear()` on logout across all entry points including `SettingsPage.tsx`.
- Full specification, safe-area evidence, and CI rules live in [PRD-PWA-GITHUB-ENGINEERING-ADDENDUM.md](./PRD-PWA-GITHUB-ENGINEERING-ADDENDUM.md).

---

## 27. Technology Stack

- **Frontend:** React 19 (`19.3.0`), TypeScript (`6.0.3`), Vite (`8.3.1`), Tailwind CSS 4 (`4.3.3`), React Router DOM 7 (`7.18.4`), Redux Toolkit, TanStack React Query 5 (`5.104.0`), Axios, React Hook Form + Zod, Recharts, Lucide React, Sonner, React Day Picker, `motion` (`15.0.3`), `lenis` (`1.3.30`), `gsap` (`3.15.1`), `vite-plugin-pwa` (`1.3.0`).
- **Backend:** Node.js (`22.x` verified locally & in CI), Express 5 (`5.2.1`), TypeScript (`7.0.2`), MongoDB, Mongoose (`9.10.3`), Zod (`4.6.5`), Cookie-based JWT (`jsonwebtoken` + `cookie-parser`), `express-rate-limit`, `helmet` (`8.3.0`), `cors` (`2.8.6`), Cloudinary (`2.11.0`), Multer (`2.4.0`), Vitest (`5.0.3`).

---

## 28. API Integration Requirements

- All client API calls go through centralized `client/src/api/client.ts` (`withCredentials: true`, `baseURL`) and `endpoints.ts`.
- TanStack Query hooks manage server state (`staleTime`, cache invalidation on mutations) while Redux Toolkit manages auth session state exclusively.
- Zero mock API responses or fabricated financial trend numbers are used anywhere in the application.

---

## 29. Security Requirements

- HTTP-only JWT cookie authentication (`authenticate` middleware on protected API routes).
- Login brute-force protection via `express-rate-limit` on `POST /api/auth/login` (`20 requests / 15 min`, skipping `test` environment).
- Strict Zod payload validation on client forms and backend validators.
- Authenticated binary proxy/download flow for uploaded receipt files without exposing unsigned raw storage mutations.
- No internal stack traces surfaced in UI error alerts (`ErrorState` / toast fallbacks).

---

## 30. Performance Requirements

- Lazy-loaded route chunks (`React.lazy` + `Suspense` with `PageLoadingSkeleton`).
- Memoized lookup maps and filtered lists (`useMemo`) across Payments, Material Receipts, Contracts, and Supplier Agreements.
- Single scoped Lenis animation frame loop properly canceled on cleanup.
- Responsive chart containers with clean resize behavior.

---

## 31. Testing Strategy

- **Verified Automated Checks (Current):**
  - `server`: `npm run typecheck` (`tsc --noEmit`), `npm run build` (`tsc`), `npm test` (`vitest run` — `server/tests/guestAuth.test.ts`, 5/5 passing).
  - `client`: `npm run typecheck` (`tsc --noEmit`), `npm run lint` (`eslint .`), `npm run build` (`tsc -b && vite build`), `npm run validate:pwa` (`node scripts/validate-pwa.mjs --require-maskable`), `npm test` (`node --test tests/*.test.mjs` — `client/tests/pwa.test.mjs`, 13/13 passing).
  - CI pipeline: `.github/workflows/ci.yml` executes all of the above on `push`/`pull_request` to `main` and `feature/house` using `npm ci` and least-privilege `contents: read` permissions.
- **Manual / Functional Verification Scope:**
  - Verify login/logout, protected route redirects, CRUD + soft-delete/restore flows across modules, Receipt upload & PDF preview, responsive desktop/tablet/mobile layouts, standalone PWA installation on real iOS/Android hardware, and reduced-motion preferences against a running MongoDB + Express instance.
- **Recommended Future Testing:** Unit tests for currency conversion helpers and Zod schemas; MongoMemoryServer API integration tests; Playwright E2E coverage.

---

## 32. Known Limitations

1. **Pagination Cap on Reference Lookups:** Dropdown selectors for contracts, supplier agreements, materials, and vendors on secondary forms fetch up to `limit: 100`. Projects exceeding 100 active contracts or agreements would require server-side search endpoints later.
4. **No Offline Mutation Queue:** Offline support is intentionally read-shell + connectivity notice only; payments, expenses, and receipt uploads require an active network connection.
5. **Real-Device PWA Install & Full-Stack E2E Pending:** Physical iOS Safari / Android Chrome installation tests and live MongoDB/Cloudinary authenticated browser walkthroughs remain pending.

---

## 33. Future Improvements

1. Implement backend `Budget` & `Report` endpoints and corresponding frontend routes for stage-wise budget allocations and exportable financial statements.
2. Add `PATCH /api/stages/:stageId/restore` on the backend to match the frontend `restoreStage` API.
3. Add automated unit and integration test suites (`Vitest` / `Playwright`) across core calculation services and forms.
4. Add GSAP-enhanced milestone timeline scrubbing or advanced financial comparison visualizations once multi-year/multi-budget backend APIs are available.

---

## 34. Acceptance Criteria

- [x] All existing frontend routes preserved and functional (`Dashboard`, `House`, `Construction`, `Vendors`, `Materials`, `Material Receipts`, `Payments`, `Expenses`, `Receipts`, `Contracts`, `Supplier Agreements`, `Settings`, `Login`).
- [x] Unified SaaS design system and responsive `AppShell` (desktop collapsible sidebar, mobile drawer, safe-area fixed bottom nav).
- [x] Dashboard KPIs, charts, health indicators, and summaries driven strictly by real `/api/dashboard` data.
- [x] Verified bugs resolved (House budget paise conversion, duplicate stage modal, Contract & Supplier Agreement selectors in Payments, Supplier Agreement linkage in Material Receipts, empty material category defaults, login rate limiting).
- [x] `motion`, `lenis`, and `gsap` installed and integrated with `prefers-reduced-motion` support.
- [x] TypeScript (`tsc --noEmit` & `tsc -b`), ESLint (`eslint .`), and Vite + PWA production build succeed with zero errors.
- [x] `docs/PRD.md` and `docs/project status.md` accurately distinguish completed, UI-redesigned, incomplete, and planned work.

---

## 35. Milestone v1.2 — Production PWA, New App Icon & GitHub CI (2026-12-21)

Detailed engineering requirements, icon asset inventory, Workbox caching rules, private-data exclusions, offline/update lifecycle specs, CI workflow configuration, deployment boundaries, and branch-protection recommendations are maintained in [PRD-PWA-GITHUB-ENGINEERING-ADDENDUM.md](./PRD-PWA-GITHUB-ENGINEERING-ADDENDUM.md).

### Summary Acceptance Criteria (v1.2)
- [x] Original house-with-checkmark icon generated from scratch; `192×192`, `512×512`, dedicated maskable `512×512` (verified inside `80%` safe circle), `180×180` Apple touch icon, `16/32/48` PNG favicons, and multi-size `favicon.ico` integrated; obsolete Vite `favicon.svg` removed.
- [x] Manifest valid (`errors: []` in Chrome `Page.getAppManifest`, `start_url: "/dashboard"`, `orientation` lock removed, dedicated `maskable` icon separated from `any`).
- [x] Service worker upgraded to `registerType: "prompt"` with `injectRegister: false`, `/api` + static-file `navigateFallbackDenylist`, and exact-origin Google Fonts runtime caching only (zero `/api`, financial, auth, or Cloudinary caching).
- [x] Offline reload, reconnect banner, honest Retry connection probe, and `v1 → v2` prompted update (0 auto-reloads, 1 reload on click, 0 reload loops) verified in headless Chrome `159`.
- [x] `beforeinstallprompt` / `appinstalled` / standalone detection, iOS Safari manual steps, honest live Settings diagnostics, and `queryClient.clear()` on `SettingsPage` logout implemented.
- [x] Root `.gitignore`, `.github/workflows/ci.yml` (`contents: read`, Node `22`, `npm ci`, server + client checks), `client/scripts/validate-pwa.mjs`, and `client/tests/pwa.test.mjs` added and passing locally.
- [ ] Physical iOS/Android install testing (`NEEDS VERIFICATION`), remote GitHub Actions run (`PENDING`), and live MongoDB/Cloudinary authenticated browser walkthrough (`BLOCKED` without running backend).

---

## 36. Milestone v1.3 — Phase 2 Mobile-First Responsive Design, Tablet & Desktop Optimization (2026-12-21)

Full viewport verification matrix, root-cause log, and regression results are recorded in [project status.md](./project%20status.md) (§13).

### Scope & Requirements Covered
- **Shared Shell & Primitives:** Updated `index.css` (`.h-app-shell`, `.min-h-app-shell`, `.safe-area-x`, `.hbt-datepicker .rdp-root` mobile overrides), `AppShell.tsx` (`100dvh`, safe-area header/drawer/bottom nav, `Lenis` coarse-pointer guard, Escape + resize drawer close, `44×44 px` hamburger), `dialog.tsx` (body scroll lock, safe areas, `44×44 px` mobile close), `date-picker.tsx` (in-flow mobile layout + `.hbt-datepicker` specificity wrapper), `button-variants.ts`, `badge.tsx`, `card.tsx` (`min-w-0`), `page-header.tsx`, `form-controls.tsx`, `stat-card.tsx` (non-truncating KPIs), `states.tsx` (`PaginationBar`), and `PwaStatusDock.tsx` (`z-[38]`, suppression of transient notices when offline or update-available).
- **CSS Grid Hardening:** Added explicit `grid-cols-1` and `min-w-0` across dashboard sections, skeletons, landing showcases/demos, contracts, supplier agreements, house, and settings to eliminate implicit CSS Grid `auto`-track horizontal overflow on mobile.
- **Domain & Landing Pages:** Added missing `max-w-7xl` and responsive outer page padding to `SettingsPage` (owner and guest views), `ContractsPage`, and `SupplierAgreementsPage`; removed redundant `pb-24` bottom spacing across 8 domain pages; fixed tablet `768px–820px` bento grid squeezing (`FeaturesSection`); tuned landing/dashboard/domain cards, headers, forms, and detail dialogs for `320px–2560px`.
- **Preservation:** Zero backend (`server/`), API contract, database schema, financial calculation, authentication, guest isolation, or Regal Nuptial Minimal design-token changes; all Phase 1 PWA/icon/CI protections remain intact.

### Summary Acceptance Criteria (v1.3)
- [x] Zero unintended document-level overflow, zero `<main>` overflow, zero clipped elements, `0` console errors, and `0` exceptions across **18 emulated viewports / 138 route checks** (`320×568` through `2560×1440`, including portrait/landscape Redmi Note 10 Pro CSS viewports `393×873` & `873×393`) in headless Chrome `159` via CDP using isolated `guestDemoService` demo data.
- [x] Unauthenticated `/login` verified at `320×568` and `393×873`, and unauthenticated `/dashboard` redirect to `/login` verified.
- [x] Mobile drawer Escape close, drawer-over-PWA-dock layering (`z-40` > `z-38`), `ContractDetailsDialog` at `320×568`, and `DatePicker` inside `HouseEditDialog` at `320×568` (`rdpScroll: 268 === rdpClient: 268`, zero nested overflow) verified.
- [x] Client regression suite (`typecheck`, `lint`, `build`, `validate:pwa`, `test` 13/13) and server regression suite (`typecheck`, `build`, `test` 5/5) pass.
- [ ] Physical **Redmi Note 10 Pro**, iOS Safari, and Android Chrome real-device testing (`NEEDS VERIFICATION` — browser emulation is not physical hardware), soft-keyboard viewport resizing checks, and live MongoDB/Cloudinary full-stack E2E (`BLOCKED` without running backend).

---

## 37. Milestone v1.4 — Stage-Wise Budgets Module & PR #18 Updates (2026-12-30)

- **PR #18 Updates:** `PATCH /api/stages/:stageId/restore`, hardened CORS/404/error middleware and backend validators/services, client `CommandPalette`, `MaterialDetailsDialog`, `StageDetailsDialog`, `CopyButton`, and local timezone date utilities (`date.ts`).
- **Budgets Module (`/api/budgets` & `/budgets`):**
  - **Persistence & Rules:** `Budget` model enforces one active allocation per `ConstructionStage` via partial unique index `{ stageId: 1 }` (`isDeleted: false`), stores `plannedAmountPaise` in safe integer paise, and supports soft delete/restore.
  - **Reconciliation:** Actual spend per stage sums non-deleted `Payment.amountPaise + Expense.amountPaise` (matching Dashboard logic); unassigned (no `stageId`) and unbudgeted-stage spending are surfaced explicitly so totals reconcile honestly.
  - **Alerts & Guest Isolation:** Uses `80%` (`NEAR_LIMIT`) and `>100%` (`OVER_BUDGET`) thresholds across stage cards, summary KPIs, and Recharts Planned vs. Actual bar chart; guest `GET` requests serve isolated demo allocations in `guestDemoService.ts` while all mutations return `403 GUEST_READ_ONLY`.

---

## 38. Milestone v1.5 — Reports & Exports Module (2026-12-30)

- **Backend (`/api/reports`):** Replaced the last empty placeholder files (`report.service.ts`, `report.controller.ts`, `report.routes.ts`) with date-range financial summaries (`GET /summary`) and formula-safe UTF-8 BOM CSV downloads (`GET /export?type=ledger|stages|vendors|contributors|audit`), protected by `authenticate` and `createGuestDomainGuard("reports")` (`Cache-Control: private, no-store`, `X-Content-Type-Options: nosniff`).
- **Frontend (`/reports`):** Added tabbed report interface (`Overview`, `Stages & Budget`, `Vendors & Agreements`, `Contributors`, `Audit`, `Ledger`), preset/custom clearable date filters, CSV download triggers, and clean `@media print` PDF export layout with letterhead.
- **Reconciliation Note:** Period-scoped metrics respect `fromDate`/`toDate`, while active contract remaining balances and supplier agreement net balances explicitly display all-time totals so partial date ranges never misstate open liabilities.
