import { Request, Response } from "express";

import { AUTH_COOKIE_NAME, authCookieOptions } from "../constants/auth";
import { USER_ROLE, type UserRole } from "../models/User";
import { authenticateGuestUser, loginUser } from "../services/auth.service";
import { ApiError } from "../utils/ApiError";
import { generateToken } from "../utils/jwt";

const sanitizeUser = (user: {
  _id: unknown;
  name: string;
  email: string;
  phone?: string;
  role?: UserRole;
}) => {
  const role: UserRole = user.role ?? USER_ROLE.USER;
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    role,
    isGuest: role === USER_ROLE.GUEST,
  };
};

export const login = async (req: Request, res: Response) => {
  const validated = (req as Request & { validated?: { body?: { email: string; password: string } } }).validated;
  const { email, password } = validated?.body ?? req.body;

  const user = await loginUser(email, password);

  const token = generateToken(user._id.toString());

  res.cookie(AUTH_COOKIE_NAME, token, authCookieOptions);

  return res.status(200).json({
    success: true,
    message: "Login successful",
    data: {
      user: sanitizeUser(user),
    },
  });
};

export const guestLogin = async (_req: Request, res: Response) => {
  const guestUser = await authenticateGuestUser();

  const token = generateToken(guestUser._id.toString());

  res.cookie(AUTH_COOKIE_NAME, token, authCookieOptions);

  return res.status(200).json({
    success: true,
    message: "Guest session started",
    data: {
      user: sanitizeUser(guestUser),
    },
  });
};

export const logout = (_req: Request, res: Response) => {
  res.clearCookie(AUTH_COOKIE_NAME, authCookieOptions);

  return res.status(200).json({
    success: true,
    message: "Logout successful",
  });
};

export const me = (req: Request, res: Response) => {
  if (!req.user) {
    throw new ApiError(401, "Authentication required", "UNAUTHENTICATED");
  }

  return res.status(200).json({
    success: true,
    data: {
      user: sanitizeUser(req.user),
    },
  });
};
