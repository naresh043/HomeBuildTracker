import crypto from "crypto";
import "dotenv/config";
import bcrypt from "bcrypt";
import mongoose from "mongoose";

import { env } from "../config/env";
import { User, USER_ROLE } from "../models/User";

const seedGuestUser = async (): Promise<void> => {
  try {
    if (env.NODE_ENV === "production" && !env.GUEST_USER_PASSWORD) {
      throw new Error(
        "GUEST_USER_PASSWORD environment variable is required when seeding guest account in production.",
      );
    }

    await mongoose.connect(env.MONGODB_URI);
    console.log("MongoDB connected for guest seeding");

    const email = env.GUEST_USER_EMAIL.trim().toLowerCase();
    const rawPassword =
      env.GUEST_USER_PASSWORD || crypto.randomBytes(32).toString("hex");
    const passwordHash = await bcrypt.hash(rawPassword, 12);

    const existing = await User.findOne({ email });

    if (existing) {
      if (existing.role !== USER_ROLE.GUEST) {
        throw new Error(
          `Cannot overwrite non-guest user (${email}) with guest role.`,
        );
      }
      existing.name = env.GUEST_USER_NAME;
      existing.passwordHash = passwordHash;
      existing.isActive = true;
      await existing.save();
      console.log(`Updated guest account: ${email}`);
    } else {
      await User.create({
        name: env.GUEST_USER_NAME,
        email,
        passwordHash,
        role: USER_ROLE.GUEST,
        isActive: true,
      });
      console.log(`Created guest account: ${email}`);
    }
  } catch (error) {
    console.error("Guest user seeding failed:", error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

void seedGuestUser();
