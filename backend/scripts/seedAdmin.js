import "dotenv/config";
import bcrypt from "bcrypt";
import mongoose from "mongoose";
import { User } from "../models/user.model.js";

const seedAdmin = async () => {
  try {
    // 1. Admin credentials from env
    const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
    const password = process.env.ADMIN_PASSWORD;
    const fullName = process.env.ADMIN_FULL_NAME?.trim() || "Admin";

    if (!process.env.MONGO_URI) {
      console.error("MONGO_URI missing in .env");
      process.exit(1);
    }

    if (!email || !password) {
      console.error(
        "ADMIN_EMAIL and ADMIN_PASSWORD are required in .env before seeding."
      );
      process.exit(1);
    }

    if (password.length < 6) {
      console.error("ADMIN_PASSWORD must be at least 6 characters.");
      process.exit(1);
    }

    // 2. Database connect
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB connected for admin seed.");

    // 3. Check if email already exists
    const existingUser = await User.findOne({ email });

    if (existingUser) {
      if (existingUser.role === "admin") {
        console.log(`Admin already exists: ${email}`);
        console.log("Seed skipped (idempotent).");
        process.exit(0);
      }

      // Email kisi customer/rider ki hai — safety: auto promote mat karo -> auto promote means automatically promote the user to admin
      console.error(
        `Email ${email} already exists with role "${existingUser.role}".`
      );
      console.error(
        "Use a different ADMIN_EMAIL, or update that user manually in DB."
      );
      process.exit(1);
    }

    // 4. Hash password and create admin
    const hashedPassword = await bcrypt.hash(password, 12);

    const admin = await User.create({
      fullName,
      email,
      password: hashedPassword,
      role: "admin",
      isVerified: true,
    });

    console.log("Admin created successfully.");
    console.log(`  id:    ${admin._id}`);
    console.log(`  email: ${admin.email}`);
    console.log(`  role:  ${admin.role}`);
    console.log("Login: POST /api/v1/auth/admin/login");

    process.exit(0);
  } catch (error) {
    console.error("Admin seed failed:", error);
    process.exit(1);
  }
};

seedAdmin();
