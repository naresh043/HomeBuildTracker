import { Router } from "express";
import rateLimit from "express-rate-limit";

import {
  guestLogin,
  login,
  logout,
  me,
} from "../controllers/auth.controller";

import { authenticate } from "../middleware/auth.middleware";
import { validate } from "../middleware/validate.middleware";

import { loginSchema } from "../validators/auth.schema";

import { asyncHandler } from "../utils/asyncHandler";

const router = Router();

const loginRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  skip: () => process.env.NODE_ENV === "test",
  message: {
    success: false,
    message: "Too many login attempts. Please try again in 15 minutes.",
  },
});

const guestRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 40,
  standardHeaders: true,
  legacyHeaders: false,
  skip: () => process.env.NODE_ENV === "test",
  message: {
    success: false,
    message: "Too many guest session requests. Please try again shortly.",
  },
});

/**
 * POST /api/auth/login
 */
router.post(
  "/login",
  loginRateLimiter,
  validate(loginSchema),
  asyncHandler(login),
);

/**
 * POST /api/auth/guest
 */
router.post(
  "/guest",
  guestRateLimiter,
  asyncHandler(guestLogin),
);

/**
 * POST /api/auth/logout
 */
router.post(
  "/logout",
  authenticate,
  asyncHandler(logout),
);

/**
 * GET /api/auth/me
 */
router.get(
  "/me",
  authenticate,
  asyncHandler(me),
);

export default router;
