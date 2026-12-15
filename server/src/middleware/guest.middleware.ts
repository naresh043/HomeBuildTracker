import type { RequestHandler } from "express";

import {
  handleGuestGetRequest,
  type GuestDomain,
} from "../demo/guestDemoService";
import { USER_ROLE } from "../models/User";
import { ApiError } from "../utils/ApiError";

const READ_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);

/**
 * Rejects mutating API requests made by authenticated guest sessions with HTTP 403.
 */
export const rejectGuestMutation: RequestHandler = (req, _res, next) => {
  if (req.user?.role === USER_ROLE.GUEST) {
    return next(
      new ApiError(
        403,
        "Guest mode is read-only. Sign in with an owner account to make changes.",
        "GUEST_READ_ONLY",
      ),
    );
  }
  return next();
};

/**
 * Enforces read-only guest permissions and isolates guest GET traffic away
 * from private family collections onto the dedicated demo dataset.
 */
export const createGuestDomainGuard = (domain: GuestDomain): RequestHandler => {
  return async (req, res, next) => {
    if (!req.user || req.user.role !== USER_ROLE.GUEST) {
      return next();
    }

    if (!READ_METHODS.has(req.method.toUpperCase())) {
      return next(
        new ApiError(
          403,
          "Guest mode is read-only. Sign in with an owner account to make changes.",
          "GUEST_READ_ONLY",
        ),
      );
    }

    try {
      return await handleGuestGetRequest(domain, req, res);
    } catch (error) {
      return next(error);
    }
  };
};
