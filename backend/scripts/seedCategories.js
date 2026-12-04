import "dotenv/config";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import mongoose from "mongoose";

import cloudinary from "../config/cloudinary.js";
import { Category } from "../models/category.model.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const CATEGORY_IMAGE_FOLDER = "freelance-project/categories";
const ASSETS_DIR = path.join(__dirname, "seed-assets", "categories");

const SEED_CATEGORIES = [
  {
    name: "Chicken",
    slug: "chicken",
    sortOrder: 1,
    description: "Fresh chicken — whole, curry cut, boneless, and country fowl.",
    file: "category-hen.png",
  },
  {
    name: "Mutton",
    slug: "mutton",
    sortOrder: 2,
    description: "Goat and mutton cuts for biryani, curry, and boneless.",
    file: "category-goat.png",
  },
  {
    name: "Fish",
    slug: "fish",
    sortOrder: 3,
    description: "Freshwater and seawater fish, cut fresh on order.",
    file: "explore-fresh-water-fish.jpg",
  },
  {
    name: "Seafood",
    slug: "seafood",
    sortOrder: 4,
    description: "Prawns, crabs, and coastal seafood.",
    file: "category-seafood.png",
  },
  {
    name: "Ready-to-Cook",
    slug: "ready-to-cook",
    sortOrder: 5,
    description: "Marinated and ready-to-cook packs.",
    file: "explore-ready-to-cook.jpg",
  },
  {
    name: "Pickles",
    slug: "pickles",
    sortOrder: 6,
    description: "Chicken, mutton, fish, and prawn pickles.",
    file: "explore-pickles.jpg",
  },
];

const purgeCloudinaryCategoryFolder = async () => {
  console.log(`Purging Cloudinary folder: ${CATEGORY_IMAGE_FOLDER}`);

  try {
    // Delete all resources under the folder prefix
    const result = await cloudinary.api.delete_resources_by_prefix(
      CATEGORY_IMAGE_FOLDER,
    );
    console.log(
      "Cloudinary resources deleted:",
      Object.keys(result?.deleted || {}).length,
    );
  } catch (error) {
    console.error(
      "Cloudinary purge warning (continuing):",
      error?.message || error,
    );
  }

  try {
    // Remove empty folder marker if present
    await cloudinary.api.delete_folder(CATEGORY_IMAGE_FOLDER);
    console.log("Cloudinary folder removed (if empty).");
  } catch (error) {
    // Folder may not exist or still have derived assets — non-fatal
    console.log(
      "Cloudinary delete_folder skipped:",
      error?.message || "ok / not empty",
    );
  }
};

const uploadLocalImage = async (absolutePath) => {
  const result = await cloudinary.uploader.upload(absolutePath, {
    folder: CATEGORY_IMAGE_FOLDER,
  });
  return result.secure_url;
};

const seedCategories = async () => {
  try {
    if (!process.env.MONGO_URI) {
      console.error("MONGO_URI missing in .env");
      process.exit(1);
    }

    if (
      !process.env.CLOUDINARY_CLOUD_NAME ||
      !process.env.CLOUDINARY_API_KEY ||
      !process.env.CLOUDINARY_API_SECRET
    ) {
      console.error("Cloudinary env vars missing in .env");
      process.exit(1);
    }

    // Validate seed assets exist before touching DB / Cloudinary
    for (const row of SEED_CATEGORIES) {
      const filePath = path.join(ASSETS_DIR, row.file);
      if (!fs.existsSync(filePath)) {
        console.error(`Missing seed image: ${filePath}`);
        process.exit(1);
      }
    }

    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB connected for category seed.");

    // 1. Wipe Cloudinary category folder
    await purgeCloudinaryCategoryFolder();

    // 2. Wipe all categories in DB
    const deleted = await Category.deleteMany({});
    console.log(`Deleted categories from DB: ${deleted.deletedCount}`);

    // 3. Upload + create seed rows
    for (const row of SEED_CATEGORIES) {
      const filePath = path.join(ASSETS_DIR, row.file);
      const imageUrl = await uploadLocalImage(filePath);

      const category = await Category.create({
        name: row.name,
        slug: row.slug,
        description: row.description,
        image: imageUrl,
        isActive: true,
        sortOrder: row.sortOrder,
      });

      console.log(
        `Created: ${category.name} (${category.slug}) → ${category.image}`,
      );
    }

    console.log("Category seed complete.");
    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error("Category seed failed:", error);
    try {
      await mongoose.disconnect();
    } catch {
      // ignore
    }
    process.exit(1);
  }
};

seedCategories();
