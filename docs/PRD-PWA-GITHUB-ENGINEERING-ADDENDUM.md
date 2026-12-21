# PRD Addendum — Production PWA, App Icon & GitHub CI Engineering

**Document Version:** 1.0  
**Date:** 2026-12-21  
**Parent Document:** [PRD.md](./PRD.md) (v1.2)  
**Status Reference:** [project status.md](./project%20status.md)

---

## 1. Purpose & Scope

This technical specification documents the production-readiness engineering milestone for **HomeBuild Tracker (`Sanjeev's HomeTracker`)**, covering:

1. Original generated application icon and full production asset set.
2. Hardened Progressive Web App (PWA) manifest, service worker, caching exclusions, offline/reconnect UX, prompt-based update lifecycle, installability, and honest Settings diagnostics.
3. GitHub Actions CI quality gates, repository `.gitignore`, deterministic PWA validation script, invariant tests, and contributor workflow.
4. Security, privacy, accessibility, performance, and deployment boundaries.

Existing domain logic, Express 5 APIs, MongoDB/Mongoose schemas, HTTP-only JWT cookie authentication, guest read-only RBAC (`403` / `GUEST_READ_ONLY`), isolated guest demo data, and Regal Nuptial Minimal design tokens were preserved without rewrites.

---

## 2. Discrepancies Reconciled Between Baseline Docs & Repository

| Area | Baseline Statement (2026-12-15) | Verified Repository State (2026-12-21) | Resolution |
| :--- | :--- | :--- | :--- |
| Frontend & Backend Tool Versions | PRD v1.1 listed Vite 7 and TypeScript 5.9. | `client` runs Vite `8.3.1`, React `19.3.0`, TypeScript `6.0.3`; `server` runs Express `5.2.1`, Mongoose `9.10.3`, TypeScript `7.0.2`, Vitest `5.0.3`. | Reconciled in `docs/PRD.md` v1.2 and `docs/project status.md`. |
| Automated Test Suite | PRD v1.1 §1/§32 and Status §6 stated no test runner existed. | `server/package.json` configures `vitest run` (`server/tests/guestAuth.test.ts`, 5 tests); `client` now adds `node --test tests/*.test.mjs` (13 tests) and `validate:pwa`. | Updated PRD v1.2 and Status to reflect actual automated coverage. |
| Manifest `orientation` | Baseline manifest locked `orientation: "portrait"`. | Financial tables and charts benefit from landscape mode on tablets and desktops. | Removed strict `orientation` lock so OS rotates naturally. |
| Logout Cache Hygiene | Status implied React Query cache clears on logout. | `AppShell.tsx`, `LoginPage.tsx`, and `LandingPage.tsx` called `queryClient.clear()`, but `SettingsPage.tsx` `handleLogout()` did not. | Added `queryClient.clear()` and `/login` redirect to `SettingsPage.handleLogout()`. |
| Root `.gitignore` | Subdirectories (`client/`, `server/`, `apitesting/`) had `.gitignore` files, but repo root had none. | Root-level logs, `.env`, or temp artifacts were not ignored globally. | Added root `.gitignore` preserving manifests, lockfiles, and static assets. |

---

## 3. Application Icon Specification & Asset Inventory

A completely new, original icon was generated from scratch using the built-in image generation tool (`icon_master_v3_1797862739923.jpg`, `1024×1024` master — after an initial transient HTTP 503 capacity error on the first attempt and visual refinement from v1/v2 drafts to v3). The previously supplied icon and the obsolete Vite default `client/public/favicon.svg` were not reused or kept as fallbacks.

### Design Language
- **Background:** Full-bleed edge-to-edge deep wine burgundy vertical gradient (`#74162E` top → `#671227` mid → `#580F22` bottom), aligned with the Regal Nuptial Minimal palette (`#6F1029` / `#7B1530`).
- **Emblem:** Symmetrically balanced geometric house silhouette in warm cream (`#F7F0EC`) with a brushed champagne-gold peaked roof gable (`#D6BE96`–`#B9A17D`) and a centered burgundy arched doorway housing a bold gold checkmark symbolizing completion and progress tracking.
- **Constraints:** No text, initials, numbers, borders, rounded-square frames, drop-shadow mockups, or tool clutter.

### Generated Production Assets (`client/public/`)

| Asset Path | Dimensions | Format / Color | Purpose | Bytes |
| :--- | :--- | :--- | :--- | ---: |
| `client/public/pwa-192x192.png` | `192×192` | PNG, opaque RGB (`colorType=2`) | Manifest icon (`purpose: "any"`) | `36,261` |
| `client/public/pwa-512x512.png` | `512×512` | PNG, opaque RGB (`colorType=2`) | Manifest icon (`purpose: "any"`) | `244,485` |
| `client/public/pwa-maskable-512x512.png` | `512×512` | PNG, opaque RGB (`colorType=2`) | Dedicated maskable icon (`purpose: "maskable"`) | `137,487` |
| `client/public/apple-touch-icon.png` | `180×180` | PNG, opaque RGB (`colorType=2`) | iOS Home Screen touch icon | `31,952` |
| `client/public/favicon-48x48.png` | `48×48` | PNG, 32bpp | High-DPI favicon / ICO source frame | `3,801` |
| `client/public/favicon-32x32.png` | `32×32` | PNG, 32bpp | Standard browser favicon | `2,150` |
| `client/public/favicon-16x16.png` | `16×16` | PNG, 32bpp | Small browser tab favicon | `872` |
| `client/public/favicon.ico` | `16×16`, `32×32`, `48×48` | Multi-size PNG-in-ICO | Legacy & default browser favicon | `6,877` |

- **Removed obsolete identity asset:** `client/public/favicon.svg` (Vite default purple lightning bolt).
- **Maskable safe-area verification:** Dedicated `pwa-maskable-512x512.png` scales the emblem to `262×244` pixels centered at `(126,134) → (388,378)` on a seamless row-matched vertical burgundy gradient. Maximum emblem corner distance from center is **`179.7 px`**, well inside the **`204.8 px`** (`80%` diameter) W3C/Android maskable safe circle. Visually verified via QA contact sheet across 80% safe-circle guide, circle crop, rounded-square crop, teardrop mask, dark UI strip, and zoomed `16×16`/`32×32` views.
- **Unrelated template file note:** `client/public/icons.svg` (Vite starter social-icon sprite) is unreferenced by the app and was left untouched per strict preservation rules.

---

## 4. Web App Manifest (`client/vite.config.ts`)

| Field | Value | Notes |
| :--- | :--- | :--- |
| `id` | `"/dashboard"` | Stable app identity anchored to protected workspace. |
| `name` | `"Sanjeev's HomeTracker"` | Matches commit `3895f19`. |
| `short_name` | `"SanjeevHome"` | Concise home-screen label. |
| `description` | `"Private family home construction and expense tracker"` | Clear product description. |
| `lang` | `"en"` | Explicit document language. |
| `start_url` | `"/dashboard"` | Preserves protected launch route (unauthenticated redirects to `/login`). |
| `scope` | `"/"` | Covers landing, login, and authenticated app routes. |
| `display` | `"standalone"` | Native-like app window without browser chrome. |
| `theme_color` | `"#6f1029"` | Regal Nuptial Minimal Deep Burgundy. |
| `background_color` | `"#f5eeee"` | Warm cream surface background. |
| `categories` | `["finance", "productivity"]` | Standard manifest classification. |
| `icons` | `192×192 (any)`, `512×512 (any)`, `512×512 (maskable)` | Separate dedicated maskable asset; no aliasing. |

`client/index.html` links `/favicon.ico`, `/favicon-32x32.png`, `/favicon-16x16.png`, and `/apple-touch-icon.png`, and defines `mobile-web-app-capable`, `apple-mobile-web-app-capable`, `apple-mobile-web-app-status-bar-style`, `apple-mobile-web-app-title`, and `theme-color`.

---

## 5. Service Worker & Caching Architecture

Built using the existing `vite-plugin-pwa` `v1.3.0` (`generateSW`) with hardened configuration:

- **Registration & Update Mode:** `registerType: "prompt"`, `injectRegister: false` (eliminates duplicate `registerSW.js` script injection; registered once via `useRegisterSW` in `client/src/components/pwa/PwaContext.tsx`).
- **No Unconditional Auto-Reload:** `skipWaiting: false` and `clientsClaim: false`. Workbox only calls `self.skipWaiting()` inside the `message` listener when `event.data.type === "SKIP_WAITING"` after the user clicks **Update now**.
- **Development Mode:** `devOptions.enabled: false` to prevent stale SW caches from interfering with Vite HMR.
- **Precache:** `cleanupOutdatedCaches: true`, `sourcemap: false`, `globPatterns: ["**/*.{js,css,html,woff2}"]` plus `includeAssets` (`apple-touch-icon.png`, `favicon.ico`, `favicon-32x32.png`, `favicon-16x16.png`) and manifest icons — **73 unique entries (`1813.86 KiB`)**, zero duplicate precache entries.
- **Navigation Fallback Denylist:** `navigateFallbackDenylist: [/^\/api(?:\/|$)/, /^\/[^/?]+\.[^/]+$/]` so same-origin `/api` requests and missing static assets never receive SPA `index.html`.
- **Runtime Caching Allowlist (Public Fonts Only):**
  - `https://fonts.googleapis.com` (exact `url.origin` match): `StaleWhileRevalidate`, cache `hbt-google-fonts-stylesheets`, `maxEntries: 8`, `maxAgeSeconds: 30d`.
  - `https://fonts.gstatic.com` (exact `url.origin` match): `CacheFirst`, cache `hbt-google-fonts-webfonts`, `maxEntries: 20`, `maxAgeSeconds: 365d`.

### Mandatory Private-Data Exclusions
The service worker **never** caches:
- `/api/**` requests (auth, dashboard, house, stages, vendors, materials, material receipts, payments, expenses, contracts, supplier agreements, receipts metadata).
- Authenticated PDF/image receipt preview streams (backend also sends `Cache-Control: private, no-store` and `X-Content-Type-Options: nosniff`).
- Private Cloudinary resources.
- Login, logout, guest login, or `/api/auth/me` session responses.
- Any JWT tokens, cookies, credentials, or user data in `localStorage`, `sessionStorage`, `IndexedDB`, or Cache Storage.

Offline financial mutation queues and background sync are explicitly **out of scope** for this milestone to avoid reconciliation, duplicate-payment, and idempotency risks.

---

## 6. Offline UX, Update Lifecycle, Installation & Diagnostics

| Capability | Implementation | Behaviour |
| :--- | :--- | :--- |
| **Offline & Reconnection UX** | `client/src/hooks/useOnlineStatus.ts`, `client/src/components/pwa/PwaStatusDock.tsx` | Accessible `role="status"` / `aria-live="polite"` bottom dock (positioned above mobile bottom nav and safe area). Displays honest offline message explaining no changes are queued, functional **Retry connection** button probing `${VITE_API_URL}/health` with `cache: "no-store"`, and dismissible **Back online** banner on reconnection. |
| **Prompted Update Lifecycle** | `client/src/components/pwa/PwaContext.tsx`, `PwaStatusDock.tsx` | Single root `PwaProvider`. Distinguishes first-install (`App shell cached`) from updates (`Update available` with **Update now** / **Later**). Guarded by `updatingRef` to prevent double-triggers/reload loops. Hourly online-only background check (`registration.update()`), cleaned up on unmount. |
| **Installation Experience** | `client/src/components/pwa/PwaContext.tsx`, `SettingsPage.tsx` | Captures `beforeinstallprompt` (no localStorage persistence), tracks `appinstalled`, observes `(display-mode: standalone)` reactively + `navigator.standalone`. Shows **Install app** button strictly when supported and not installed; shows manual Safari instructions on iOS (`Share` → `Add to Home Screen`). |
| **Honest PWA Diagnostics** | `client/src/pages/Settings/SettingsPage.tsx`, `client/src/lib/pwa.ts` | Distinguishes `Unsupported`, `Disabled in dev`, `Registering…`, `Registered (reload needed)`, `Active & controlling`, `Installing…`, `Update waiting`, and `Registration failed`. Live-fetches and validates `/manifest.webmanifest`. Displays live network status, install state, and manual **Check updates** / **Update now** controls. Never displays green badges for mere API capability. |

---

## 7. GitHub Actions CI & Contributor Guide

### Workflow Definition
- **Path:** `.github/workflows/ci.yml`
- **Name:** `CI`
- **Triggers:** `push` and `pull_request` targeting `main` and `feature/house`, plus manual `workflow_dispatch`.
- **Security Controls:**
  - Least-privilege `permissions: contents: read`.
  - Job-level `timeout-minutes: 10`.
  - `concurrency` cancels superseded runs on the same ref.
  - Zero production secrets used; zero `continue-on-error` overrides.
  - Package manager: **npm** with `npm ci` against committed `server/package-lock.json` and `client/package-lock.json` and `actions/setup-node@v4` Node `"22"` cache.

### Jobs & Checks

| Job | Working Directory | Commands Executed |
| :--- | :--- | :--- |
| `server` | `server/` | `npm ci`, `npm run typecheck`, `npm run build`, `npm test` (`NODE_ENV=test`) |
| `client` | `client/` | `npm ci`, `npm run typecheck`, `npm run lint`, `npm run build`, `npm run validate:pwa`, `npm test` |

### Running Equivalent Checks Locally
```bash
# Server (from server/)
npm ci && npm run typecheck && npm run build && npm test

# Client (from client/)
npm ci && npm run typecheck && npm run lint && npm run build && npm run validate:pwa && npm test
```

### Interpreting Failures
- **`validate:pwa`:** Checks `dist/manifest.webmanifest` JSON and required fields, PNG signatures & exact dimensions, dedicated maskable icon separation, `dist/sw.js` prompt-mode `SKIP_WAITING` listener (no unconditional `skipWaiting()`/`clientsClaim()`), `NavigationRoute` `/api` denylist, absence of `/api` or Cloudinary runtime caching, absence of `registerSW.js`, and `dist/index.html` manifest/theme-color/icon links.
- **`client` `npm test` (`tests/pwa.test.mjs`):** Verifies opaque RGB format on standard/maskable/Apple icons, multi-size `favicon.ico` entries, removal of Vite `favicon.svg`, denylist regex behavior against `/api/**` and SPA routes, duplicate-free precache, and exact Google Fonts origin checks.
- **`server` `npm test` (`tests/guestAuth.test.ts`):** Verifies guest HTTP-only cookie login, isolated demo GET reads, foreign ID `404` isolation, 35 mutation `403` (`GUEST_READ_ONLY`) checks, logout, and owner login.

### Required Secrets & Deployment Boundaries
- **CI Secrets:** None required (all CI checks are deterministic and mock MongoDB in `guestAuth.test.ts`).
- **Deployment Hints Observed (Unverified):** `client/.env.example` shows placeholder `VITE_API_URL=https://your-backend-domain.onrender.com` and `client/public/_redirects` contains a Netlify/Cloudflare Pages-style SPA rewrite (`/*    /index.html   200`). Because no authoritative hosting workflow or config (`render.yaml`, `netlify.toml`, `vercel.json`) exists in the repository, **no automated production deployment workflow was added**. Provider selection, staging/production env variables, and preview-deploy rules must be confirmed before adding CD.

### Recommended GitHub Branch Protection Settings *(Not Configured Automatically)*
Repository settings were **not** modified from this environment. Recommended settings for `main` (and `feature/house` if shared):
1. Require pull request reviews before merging.
2. Require status checks to pass: `Server Typecheck, Build & Tests` and `Client Typecheck, Lint, Build & PWA Validation`.
3. Require branches to be up to date before merging.
4. Block force-pushes and branch deletions.

---

## 8. Measurable Acceptance Criteria

- [x] Completely new icon generated from scratch and integrated across manifest, favicons, and Apple touch icon; old `favicon.svg` removed.
- [x] Dedicated `512×512` maskable icon verified inside the `80%` safe circle (`179.7 px <= 204.8 px`).
- [x] Manifest valid per Chrome `Page.getAppManifest` (`errors: []`) and `validate:pwa --require-maskable` (`0` errors).
- [x] Service worker registers once, takes control after reload, and excludes `/api/**` and Cloudinary from persistent caching.
- [x] Offline reload renders app shell + accessible offline notice + functional retry button; reconnect notice fires when online.
- [x] `v1 → v2` SW update shows **Update available** without auto-reload (`0` loads while waiting), reloads exactly once on click (`1` load), clears waiting worker, and causes `0` reload loops.
- [x] `queryClient.clear()` added on `SettingsPage` logout alongside `AppShell`, `LoginPage`, and `LandingPage`.
- [x] `.github/workflows/ci.yml` uses least-privilege permissions, Node 22, `npm ci`, and executes all actual server/client checks.
- [ ] Real iOS Safari & Android Chrome device installation verification (`NEEDS VERIFICATION`).
- [ ] Live GitHub Actions remote workflow execution after push (`PENDING` — no push performed).
- [ ] Full-stack authenticated browser walkthrough against live MongoDB + Cloudinary (`BLOCKED` in standalone static preview).

---

## 9. Deferred Items & Known Limitations

- **Offline mutations & background sync:** Intentionally deferred pending separate idempotency/reconciliation design.
- **Real-device install & standalone testing:** Desktop headless Chrome CDP (`1440×900`, `768×1024`, `375×812`) does not substitute for physical iOS Safari (`Add to Home Screen`) or Android Chrome adaptive-icon launcher testing.
- **Mobile stacked banner overlap:** If **Back online** and **Update available** appear simultaneously on `375px` mobile screens, **Back online** auto-dismisses after 6 seconds or can be dismissed immediately via `×`; future polish may auto-hide **Back online** whenever `needRefresh` is active.
- **Unresolved backend gaps (unchanged):** 0-byte `Budget` and `Report` placeholder files; missing `PATCH /api/stages/:stageId/restore`; `limit: 100` cap on reference lookup dropdowns.
