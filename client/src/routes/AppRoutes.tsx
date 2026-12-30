import { lazy, Suspense, type ReactNode } from "react";

import { Navigate, Route, Routes } from "react-router-dom";

import AppShell from "@/components/layout/AppShell";
import PageLoadingSkeleton from "@/components/layout/PageLoadingSkeleton";

import LoginPage from "@/pages/auth/LoginPage";

import ProtectedRoute from "./ProtectedRoute";
import PublicRoute from "./PublicRoute";

// =========================================================
// LAZY-LOADED APPLICATION PAGES
// =========================================================

const LandingPage = lazy(() => import("@/pages/LandingPage"));

const DashboardPage = lazy(() => import("@/pages/Dashboard/DashboardPage"));

const HousePage = lazy(() => import("@/pages/House/HousePage"));

const ConstructionPage = lazy(
  () => import("@/pages/Construction/ConstructionPage"),
);

const VendorsPage = lazy(() => import("@/pages/Vendors/VendorsPage"));

const MaterialsPage = lazy(() => import("@/pages/Materials/MaterialsPage"));

const MaterialReceiptsPage = lazy(
  () => import("@/pages/MaterialReceipts/MaterialReceiptsPage"),
);
const ReceiptsPage = lazy(() => import("@/pages/Receipts/ReceiptsPage"));
const PaymentsPage = lazy(() => import("@/pages/Payments/PaymentsPage"));
const ExpensesPage = lazy(() => import("@/pages/Expenses/ExpensesPage"));
const ContractsPage = lazy(() => import("@/pages/Contracts/ContractsPage"));
const SupplierAgreementsPage = lazy(() => import("@/pages/SupplierAgreements/SupplierAgreementsPage"));
const BudgetsPage = lazy(() => import("@/pages/Budgets/BudgetsPage"));
const ReportsPage = lazy(() => import("@/pages/Reports/ReportsPage"));
const SettingsPage = lazy(() => import("@/pages/Settings/SettingsPage"));

function LazyPage({ children }: { children: ReactNode }) {
  return <Suspense fallback={<PageLoadingSkeleton />}>{children}</Suspense>;
}

export default function AppRoutes() {
  return (
    <Routes>
      {/* =====================================================
          PUBLIC LANDING & AUTH
      ===================================================== */}

      <Route
        path="/"
        element={
          <LazyPage>
            <LandingPage />
          </LazyPage>
        }
      />

      <Route element={<PublicRoute />}>
        <Route path="/login" element={<LoginPage />} />
      </Route>

      {/* =====================================================
          PROTECTED APPLICATION
      ===================================================== */}

      <Route element={<ProtectedRoute />}>
        <Route element={<AppShell />}>
          {/* =================================================
              DASHBOARD
          ================================================= */}

          <Route
            path="/dashboard"
            element={
              <LazyPage>
                <DashboardPage />
              </LazyPage>
            }
          />

          {/* =================================================
              HOUSE
          ================================================= */}

          <Route
            path="/house"
            element={
              <LazyPage>
                <HousePage />
              </LazyPage>
            }
          />

          {/* =================================================
              PAYMENTS
          ================================================= */}

          <Route
            path="/payments"
            element={
              <LazyPage>
                <PaymentsPage />
              </LazyPage>
            }
          />

          {/* =================================================
              MATERIALS
          ================================================= */}

          <Route
            path="/materials"
            element={
              <LazyPage>
                <MaterialsPage />
              </LazyPage>
            }
          />

          <Route
            path="/material-receipts"
            element={
              <LazyPage>
                <MaterialReceiptsPage />
              </LazyPage>
            }
          />

          <Route
            path="/receipts"
            element={
              <LazyPage>
                <ReceiptsPage />
              </LazyPage>
            }
          />

          {/* =================================================
              VENDORS
          ================================================= */}

          <Route
            path="/vendors"
            element={
              <LazyPage>
                <VendorsPage />
              </LazyPage>
            }
          />

          {/* =================================================
              EXPENSES
          ================================================= */}

          <Route
            path="/expenses"
            element={
              <LazyPage>
                <ExpensesPage />
              </LazyPage>
            }
          />

          <Route
            path="/contracts"
            element={
              <LazyPage>
                <ContractsPage />
              </LazyPage>
            }
          />

          <Route
            path="/supplier-agreements"
            element={
              <LazyPage>
                <SupplierAgreementsPage />
              </LazyPage>
            }
          />

          {/* =================================================
              CONSTRUCTION
          ================================================= */}

          <Route
            path="/construction"
            element={
              <LazyPage>
                <ConstructionPage />
              </LazyPage>
            }
          />

          <Route
            path="/budgets"
            element={
              <LazyPage>
                <BudgetsPage />
              </LazyPage>
            }
          />

          <Route
            path="/reports"
            element={
              <LazyPage>
                <ReportsPage />
              </LazyPage>
            }
          />

          {/* =================================================
              SETTINGS
          ================================================= */}

          <Route
            path="/settings"
            element={
              <LazyPage>
                <SettingsPage />
              </LazyPage>
            }
          />
        </Route>
      </Route>

      {/* =====================================================
          FALLBACK
      ===================================================== */}

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
