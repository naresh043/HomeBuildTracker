import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";

import { env } from "./config/env";

import healthRoutes from "./routes/health.routes";
import authRoutes from "./routes/auth.routes";
import houseRoutes from "./routes/house.routes";
import stageRoutes from "./routes/stage.routes";
import vendorRoutes from "./routes/vendor.routes";
import materialRoutes from "./routes/material.routes";
import materialReceiptRoutes from "./routes/materialReceipt.routes";
import paymentRoutes from "./routes/payment.routes";
import expenseRoutes from "./routes/expense.routes";
import contractRoutes from "./routes/contract.routes";
import supplierAgreementRoutes from "./routes/supplierAgreement.routes";
import receiptRoutes from "./routes/receipt.routes";
import budgetRoutes from "./routes/budget.routes";
import reportRoutes from "./routes/report.routes";
import dashboardRoutes from "./routes/dashboard.routes";

import { ApiError } from "./utils/ApiError";
import { errorHandler } from "./middleware/error.middleware";

const app = express();

/**
 * Security
 */
app.disable("x-powered-by");

app.use(helmet());

/**
 * CORS
 */
const allowedOrigins = Array.from(
  new Set(
    [
      env.CLIENT_URL,
      ...(env.NODE_ENV !== "production" ? ["http://localhost:4173"] : []),
    ].map((origin) => origin.replace(/\/+$/, "")),
  ),
);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin.replace(/\/+$/, ""))) {
        callback(null, true);
        return;
      }

      callback(new ApiError(403, "Not allowed by CORS", "CORS_FORBIDDEN"));
    },
    credentials: true,
  }),
);

/**
 * Request body parsing
 */
app.use(
  express.json({
    limit: "1mb",
  }),
);

app.use(
  express.urlencoded({
    extended: true,
    limit: "1mb",
  }),
);

/**
 * Cookies
 */
app.use(cookieParser());

/**
 * Routes
 */
app.use("/api/health", healthRoutes); 

app.use("/api/auth", authRoutes);
app.use("/api/house", houseRoutes);
app.use("/api/stages", stageRoutes);
app.use("/api/vendors", vendorRoutes);
app.use("/api/materials", materialRoutes);
app.use("/api/material-receipts", materialReceiptRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/expenses", expenseRoutes);
app.use("/api/contracts", contractRoutes);
app.use("/api/supplier-agreements", supplierAgreementRoutes);
app.use("/api/receipts", receiptRoutes);
app.use("/api/budgets", budgetRoutes);
app.use("/api/reports", reportRoutes);
app.use("/api/dashboard", dashboardRoutes);

/**
 * 404 handler for unknown routes
 */
app.use((_req, _res, next) => {
  next(new ApiError(404, "API route not found", "ROUTE_NOT_FOUND"));
});

/**
 * Error handler MUST be last.
 */
app.use(errorHandler);

export default app;
