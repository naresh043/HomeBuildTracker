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
      { method: "delete", path: "/api/stages/69d0e0000000000000000101" },
    ];

    for (const item of mutations) {
      const req = request(app)[item.method](item.path).set("Cookie", guestCookie);
      if (item.body) req.send(item.body);
      const res = await req;
      expect(res.status, `${item.method.toUpperCase()} ${item.path} must return 403`).toBe(403);
      expect(res.body.code).toBe("GUEST_READ_ONLY");
    }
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
