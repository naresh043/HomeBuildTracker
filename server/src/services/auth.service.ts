import crypto from "crypto";
import bcrypt from "bcrypt";

import { env } from "../config/env";
import { User, USER_ROLE } from "../models/User";
import { ApiError } from "../utils/ApiError";

export const loginUser = async (email: string, password: string) => {
  const normalizedEmail = email.trim().toLowerCase();

  const user = await User.findOne({
    email: normalizedEmail,
  }).select("+passwordHash");

  if (!user) {
    throw new ApiError(401, "Invalid email or password", "INVALID_CREDENTIALS");
  }

  if (!user.isActive) {
    throw new ApiError(
      403,
      "Your account has been disabled",
      "ACCOUNT_DISABLED",
    );
  }

  const passwordMatches = await bcrypt.compare(password, user.passwordHash);

  if (!passwordMatches) {
    throw new ApiError(401, "Invalid email or password", "INVALID_CREDENTIALS");
  }

  return user;
};

/**
 * Authenticate the dedicated read-only demo guest account.
 *
 * Uses the existing GUEST user document stored in MongoDB. In development and
 * test environments, provisions the dedicated guest account on demand using a
 * random CSPRNG password hash (or GUEST_USER_PASSWORD if provided).
 */
export const authenticateGuestUser = async () => {
  if (!env.GUEST_LOGIN_ENABLED) {
    throw new ApiError(
      403,
      "Guest login is currently disabled",
      "GUEST_LOGIN_DISABLED",
    );
  }

  const guestEmail = env.GUEST_USER_EMAIL.trim().toLowerCase();

  let guestUser = await User.findOne({
    $or: [{ role: USER_ROLE.GUEST }, { email: guestEmail }],
  });

  if (guestUser && guestUser.role !== USER_ROLE.GUEST) {
    throw new ApiError(
      500,
      "Configured guest email conflicts with an existing non-guest user",
      "GUEST_CONFIGURATION_ERROR",
    );
  }

  if (!guestUser) {
    if (env.NODE_ENV === "production" && !env.GUEST_USER_PASSWORD) {
      throw new ApiError(
        503,
        "Guest demo account is not initialized. Ask an administrator to run the guest seed script.",
        "GUEST_NOT_CONFIGURED",
      );
    }

    const secretSeed =
      env.GUEST_USER_PASSWORD || crypto.randomBytes(32).toString("hex");
    const passwordHash = await bcrypt.hash(secretSeed, 12);

    guestUser = await User.create({
      name: env.GUEST_USER_NAME,
      email: guestEmail,
      passwordHash,
      role: USER_ROLE.GUEST,
      isActive: true,
    });
  }

  if (!guestUser.isActive) {
    throw new ApiError(
      403,
      "Guest demo account is currently disabled",
      "ACCOUNT_DISABLED",
    );
  }

  return guestUser;
};
