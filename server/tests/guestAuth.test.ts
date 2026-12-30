import bcrypt from "bcrypt";
import request from "supertest";
import { beforeAll, describe, expect, it, vi } from "vitest";
import { Types } from "mongoose";

const GUEST_USER_ID = new Types.ObjectId("69d0e0000000000000000099");
const OWNER_USER_ID = new Types.ObjectId("69d0e0000000000000000001");

let guestRecord: Record<string, unknown>;
let ownerRecord: Record<string, unknown>;

vi.mock("../src/models/User", () => {
  const USER_ROLE = {
    USER: "USER",
    GUEST: "GUEST",
  } as const;

  const findOne = vi.fn((query: Record<string, unknown>) => {
    const pick = () => {
      if ("$or" in query) {
        return guestRecord;
      }
      if (query.email === ownerRecord.email) {
        return ownerRecord;
      }
      if (query.email === guestRecord.email) {
        return guestRecord;
      }
      return null;
    };
    return {
      select: vi.fn(async () => pick()),
      then: (resolve: (value: unknown) => void) => resolve(pick()),
    };
  });

  const findById = vi.fn(async (id: string) => {
    if (String(id) === String(GUEST_USER_ID)) return guestRecord;
    if (String(id) === String(OWNER_USER_ID)) return ownerRecord;
    return null;
  });

  const create = vi.fn(async (doc: Record<string, unknown>) => ({
    ...doc,
    _id: GUEST_USER_ID,
  }));

  return {
    USER_ROLE,
    User: {
      findOne,
      findById,
      create,
    },
  };
});

describe("Guest Authentication, Read-Only RBAC, and Data Isolation", () => {
  let app: typeof import("../src/app").default;
  let guestCookie: string;

  beforeAll(async () => {
    process.env.NODE_ENV = "test";
    process.env.PORT = "5001";
    process.env.MONGODB_URI = "mongodb://127.0.0.1:27017/homebuild_test";
    process.env.JWT_SECRET = "test_jwt_secret_for_vitest_suite_only";
    process.env.JWT_EXPIRES_IN = "1d";
    process.env.CLIENT_URL = "http://localhost:5173";
    process.env.CLOUDINARY_CLOUD_NAME = "demo";
    process.env.CLOUDINARY_API_KEY = "demo";
    process.env.CLOUDINARY_API_SECRET = "demo";
    process.env.GUEST_LOGIN_ENABLED = "true";

    const guestHash = await bcrypt.hash("test-guest-secret", 4);
    const ownerHash = await bcrypt.hash("test-owner-secret", 4);

    guestRecord = {
      _id: GUEST_USER_ID,
      name: "Guest Explorer",
      email: "guest@homebuildtracker.demo",
      role: "GUEST",
      isActive: true,
      passwordHash: guestHash,
    };

    ownerRecord = {
      _id: OWNER_USER_ID,
      name: "Owner Test",
      email: "owner@homebuildtracker.test",
      role: "USER",
      isActive: true,
      passwordHash: ownerHash,
    };

    const mod = await import("../src/app");
    app = mod.default;
  });

  it("authenticates guest session via HTTP-only cookie and preserves identity on /me", async () => {
    const res = await request(app).post("/api/auth/guest");
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.user.role).toBe("GUEST");
    expect(res.body.data.user.isGuest).toBe(true);
    expect(res.body.data.user.passwordHash).toBeUndefined();

    const setCookieHeader = res.headers["set-cookie"]?.[0] ?? "";
    expect(setCookieHeader).toContain("HttpOnly");
    guestCookie = setCookieHeader.split(";")[0];

    const meRes = await request(app)
      .get("/api/auth/me")
      .set("Cookie", guestCookie);
    expect(meRes.status).toBe(200);
    expect(meRes.body.data.user.role).toBe("GUEST");
    expect(meRes.body.data.user.isGuest).toBe(true);
  });

  it("serves isolated demo GET data across all supported modules", async () => {
    const endpoints = [
      "/api/dashboard",
      "/api/house",
      "/api/stages",
      "/api/stages/active",
      "/api/vendors",
      "/api/vendors/active",
      "/api/materials",
      "/api/material-receipts",
      "/api/payments",
      "/api/expenses",
      "/api/receipts",
      "/api/receipts/69d0e0000000000000000603/preview",
      "/api/contracts",
      "/api/contracts/69d0e0000000000000000401/summary",
      "/api/supplier-agreements",
      "/api/supplier-agreements/69d0e0000000000000000501/summary",
      "/api/budgets",
      "/api/budgets/summary",
      "/api/budgets/69d0e0000000000000001001",
      "/api/reports/summary",
      "/api/reports/export?type=ledger",
      "/api/reports/export?type=stages",
    ];

    for (const path of endpoints) {
      const res = await request(app).get(path).set("Cookie", guestCookie);
      expect(res.status, `GET ${path} should succeed`).toBe(200);
    }

    const houseRes = await request(app).get("/api/house").set("Cookie", guestCookie);
    expect(houseRes.body.data.name).toContain("Lotus Courtyard Residence");
  });

  it("isolates guest reads away from non-demo family record IDs", async () => {
    const foreignId = "65f000000000000000000999";
    const res = await request(app)
      .get(`/api/payments/${foreignId}`)
      .set("Cookie", guestCookie);
    expect(res.status).toBe(404);
  });

  it("rejects all mutating requests from guest sessions with HTTP 403", async () => {
    const mutations: Array<{
      method: "post" | "patch" | "delete";
      path: string;
      body?: Record<string, unknown>;
    }> = [
      { method: "post", path: "/api/payments", body: { amount: 1000, role: "USER" } },
      { method: "patch", path: "/api/payments/69d0e0000000000000000701", body: { amount: 2000 } },
      { method: "patch", path: "/api/payments/69d0e0000000000000000701/verify" },
      { method: "delete", path: "/api/payments/69d0e0000000000000000701" },
      { method: "post", path: "/api/expenses", body: { amount: 500 } },
      { method: "patch", path: "/api/expenses/69d0e0000000000000000901", body: { amount: 700 } },
      { method: "delete", path: "/api/expenses/69d0e0000000000000000901" },
      { method: "post", path: "/api/vendors", body: { name: "Injected Vendor" } },
      { method: "patch", path: "/api/vendors/69d0e0000000000000000201", body: { name: "Renamed" } },
      { method: "delete", path: "/api/vendors/69d0e0000000000000000201" },
      { method: "post", path: "/api/materials", body: { name: "Cement" } },
      { method: "patch", path: "/api/materials/69d0e0000000000000000301", body: { name: "Steel" } },
      { method: "delete", path: "/api/materials/69d0e0000000000000000301" },
      { method: "post", path: "/api/material-receipts", body: {} },
      { method: "patch", path: "/api/material-receipts/69d0e0000000000000000801/verify" },
      { method: "delete", path: "/api/material-receipts/69d0e0000000000000000801" },
      { method: "post", path: "/api/contracts", body: {} },
      { method: "patch", path: "/api/contracts/69d0e0000000000000000401", body: {} },
      { method: "delete", path: "/api/contracts/69d0e0000000000000000401" },
      { method: "post", path: "/api/supplier-agreements", body: {} },
      { method: "patch", path: "/api/supplier-agreements/69d0e0000000000000000501", body: {} },
      { method: "delete", path: "/api/supplier-agreements/69d0e0000000000000000501" },
      { method: "post", path: "/api/receipts", body: {} },
      { method: "patch", path: "/api/receipts/69d0e0000000000000000601/link", body: {} },
      { method: "patch", path: "/api/receipts/69d0e0000000000000000601/unlink", body: {} },
      { method: "delete", path: "/api/receipts/69d0e0000000000000000601" },
      { method: "post", path: "/api/house", body: {} },
      { method: "post", path: "/api/house/initialize" },
      { method: "patch", path: "/api/house", body: { name: "Hacked" } },
      { method: "patch", path: "/api/house/current-stage", body: { stageId: null } },
      { method: "post", path: "/api/stages", body: { name: "Injected" } },
      { method: "post", path: "/api/stages/initialize" },
      { method: "patch", path: "/api/stages/reorder", body: { stageIds: [] } },
      { method: "patch", path: "/api/stages/69d0e0000000000000000101", body: { name: "X" } },
      { method: "patch", path: "/api/stages/69d0e0000000000000000101/restore" },
      { method: "delete", path: "/api/stages/69d0e0000000000000000101" },
      { method: "post", path: "/api/budgets", body: { stageId: "69d0e0000000000000000101", plannedAmount: 500000 } },
      { method: "patch", path: "/api/budgets/69d0e0000000000000001001", body: { plannedAmount: 600000 } },
      { method: "patch", path: "/api/budgets/69d0e0000000000000001001/restore" },
      { method: "delete", path: "/api/budgets/69d0e0000000000000001001" },
      { method: "post", path: "/api/reports/summary", body: {} },
    ];

    for (const item of mutations) {
      const req = request(app)[item.method](item.path).set("Cookie", guestCookie);
      if (item.body) req.send(item.body);
      const res = await req;
      expect(res.status, `${item.method.toUpperCase()} ${item.path} must return 403`).toBe(403);
      expect(res.body.code).toBe("GUEST_READ_ONLY");
    }
  });

  it("maintains demo data invariants and query filters in guest mode", async () => {
    const paymentsRes = await request(app)
      .get("/api/payments")
      .set("Cookie", guestCookie);
    expect(paymentsRes.status).toBe(200);
    const payments = paymentsRes.body.data.items as Array<{
      id: string;
      upiApp: string | null;
      receiptId: string | null;
      relatedContractId: string | null;
      relatedSupplierAgreementId: string | null;
    }>;
    const p3 = payments.find((p) => p.id === "69d0e0000000000000000703");
    expect(p3?.upiApp).toBe("GOOGLE_PAY");

    const deliveriesRes = await request(app)
      .get("/api/material-receipts")
      .set("Cookie", guestCookie);
    expect(deliveriesRes.status).toBe(200);
    const deliveries = deliveriesRes.body.data.items as Array<{
      id: string;
      receiptId: string | null;
      agreementId: string | null;
    }>;

    // Ensure no receipt is double-linked across payments and material receipts
    const paymentReceiptIds = new Set(
      payments.map((p) => p.receiptId).filter((id): id is string => Boolean(id)),
    );
    const deliveryReceiptIds = deliveries
      .map((d) => d.receiptId)
      .filter((id): id is string => Boolean(id));
    for (const rid of deliveryReceiptIds) {
      expect(paymentReceiptIds.has(rid), `duplicate receiptId ${rid}`).toBe(false);
    }

    // Ensure deletedOnly=true returns empty lists when demo records are active
    const deletedEndpoints = [
      { path: "/api/stages?deletedOnly=true", pick: (b: { data: unknown[] }) => b.data },
      { path: "/api/vendors?deletedOnly=true", pick: (b: { data: { vendors: unknown[] } }) => b.data.vendors },
      { path: "/api/materials?deletedOnly=true", pick: (b: { data: { materials: unknown[] } }) => b.data.materials },
      { path: "/api/material-receipts?deletedOnly=true", pick: (b: { data: { items: unknown[] } }) => b.data.items },
      { path: "/api/payments?deletedOnly=true", pick: (b: { data: { items: unknown[] } }) => b.data.items },
      { path: "/api/expenses?deletedOnly=true", pick: (b: { data: { items: unknown[] } }) => b.data.items },
      { path: "/api/receipts?deletedOnly=true", pick: (b: { data: { items: unknown[] } }) => b.data.items },
      { path: "/api/contracts?deletedOnly=true", pick: (b: { data: { items: unknown[] } }) => b.data.items },
      { path: "/api/supplier-agreements?deletedOnly=true", pick: (b: { data: { items: unknown[] } }) => b.data.items },
      { path: "/api/budgets?deletedOnly=true", pick: (b: { data: { items: unknown[] } }) => b.data.items },
    ];
    for (const ep of deletedEndpoints) {
      const res = await request(app).get(ep.path).set("Cookie", guestCookie);
      expect(res.status, `GET ${ep.path}`).toBe(200);
      expect(ep.pick(res.body), `GET ${ep.path} should be empty`).toHaveLength(0);
    }

    // Filter by relatedContractId and relatedSupplierAgreementId
    const contractPayRes = await request(app)
      .get("/api/payments?relatedContractId=69d0e0000000000000000401")
      .set("Cookie", guestCookie);
    expect(contractPayRes.status).toBe(200);
    for (const item of contractPayRes.body.data.items as Array<{ relatedContractId: string | null }>) {
      expect(item.relatedContractId).toBe("69d0e0000000000000000401");
    }

    const agreementPayRes = await request(app)
      .get("/api/payments?relatedSupplierAgreementId=69d0e0000000000000000501")
      .set("Cookie", guestCookie);
    expect(agreementPayRes.status).toBe(200);
    for (const item of agreementPayRes.body.data.items as Array<{ relatedSupplierAgreementId: string | null }>) {
      expect(item.relatedSupplierAgreementId).toBe("69d0e0000000000000000501");
    }

    // Filter material receipts by agreementId and hasReceipt
    const agreementDeliveryRes = await request(app)
      .get("/api/material-receipts?agreementId=69d0e0000000000000000501")
      .set("Cookie", guestCookie);
    expect(agreementDeliveryRes.status).toBe(200);
    for (const item of agreementDeliveryRes.body.data.items as Array<{ agreementId: string | null }>) {
      expect(item.agreementId).toBe("69d0e0000000000000000501");
    }

    const unlinkedDeliveryRes = await request(app)
      .get("/api/material-receipts?hasReceipt=false")
      .set("Cookie", guestCookie);
    expect(unlinkedDeliveryRes.status).toBe(200);
    for (const item of unlinkedDeliveryRes.body.data.items as Array<{ receiptId: string | null }>) {
      expect(item.receiptId).toBeNull();
    }

    // Filter active vendors by type
    const activeContractorsRes = await request(app)
      .get("/api/vendors/active?type=CONTRACTOR")
      .set("Cookie", guestCookie);
    expect(activeContractorsRes.status).toBe(200);
    expect(activeContractorsRes.body.data.length).toBeGreaterThan(0);
    for (const vendor of activeContractorsRes.body.data as Array<{ type: string; status: string }>) {
      expect(vendor.type).toBe("CONTRACTOR");
      expect(vendor.status).toBe("ACTIVE");
    }

    // Verify guest budget summary reconciliation and status distribution
    const budgetSummaryRes = await request(app)
      .get("/api/budgets/summary")
      .set("Cookie", guestCookie);
    expect(budgetSummaryRes.status).toBe(200);
    const summaryData = budgetSummaryRes.body.data as {
      totals: {
        totalAllocated: number;
        totalSpent: number;
        totalBudgetedSpent: number;
        totalUnassignedSpent: number;
        overBudgetCount: number;
        nearLimitCount: number;
        unbudgetedStageCount: number;
        health: string;
      };
      items: Array<{ stageId: string; status: string; actualAmount: number }>;
    };
    expect(summaryData.totals.totalAllocated).toBe(4_200_000);
    expect(summaryData.totals.totalSpent).toBe(summaryData.totals.totalBudgetedSpent);
    expect(summaryData.totals.totalUnassignedSpent).toBe(0);
    expect(summaryData.totals.overBudgetCount).toBe(1);
    expect(summaryData.totals.nearLimitCount).toBe(1);
    expect(summaryData.totals.unbudgetedStageCount).toBe(3);
    expect(summaryData.totals.health).toBe("OVER_BUDGET");
    expect(
      summaryData.items.find((i) => i.stageId === "69d0e0000000000000000102")?.status,
    ).toBe("NEAR_LIMIT");
    expect(
      summaryData.items.find((i) => i.stageId === "69d0e0000000000000000103")?.status,
    ).toBe("OVER_BUDGET");

    // Verify guest report CSV export headers & content
    const csvRes = await request(app)
      .get("/api/reports/export?type=stages")
      .set("Cookie", guestCookie);
    expect(csvRes.status).toBe(200);
    expect(csvRes.headers["content-type"]).toContain("text/csv");
    expect(csvRes.headers["cache-control"]).toContain("no-store");
    expect(csvRes.text).toContain("Foundation");
    expect(csvRes.text).toContain("OVER_BUDGET");
  });

  it("allows guest logout and keeps normal owner login functional", async () => {
    const logoutRes = await request(app)
      .post("/api/auth/logout")
      .set("Cookie", guestCookie);
    expect(logoutRes.status).toBe(200);

    const loginRes = await request(app).post("/api/auth/login").send({
      email: "owner@homebuildtracker.test",
      password: "test-owner-secret",
    });
    expect(loginRes.status).toBe(200);
    expect(loginRes.body.data.user.role).toBe("USER");
    expect(loginRes.body.data.user.isGuest).toBe(false);
  });
});
