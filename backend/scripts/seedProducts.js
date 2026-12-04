import "dotenv/config";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import mongoose from "mongoose";

import cloudinary from "../config/cloudinary.js";
import { Category } from "../models/category.model.js";
import { Product } from "../models/product.model.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PRODUCT_IMAGE_FOLDER = "freelance-project/products";
const ASSETS_DIR = path.join(__dirname, "seed-assets", "products");

/** Category slugs that must already exist (run seed:categories first). */
const REQUIRED_CATEGORY_SLUGS = [
  "chicken",
  "mutton",
  "fish",
  "seafood",
  "ready-to-cook",
  "pickles",
];

/**
 * Seed catalog (~24 products). Images are local files under seed-assets/products.
 * Bootstrap prawns/crabs → seafood; starters → ready-to-cook; exotic eggs/quail skipped.
 */
const SEED_PRODUCTS = [
  // —— Chicken ——
  {
    name: "Chicken Boneless Breast",
    slug: "chicken-boneless-breast",
    productCode: "CB-0047",
    categorySlug: "chicken",
    description:
      "100% tender, skinless, trimmed lean fillets for grilled chicken, curries and tikkas.",
    file: "raw-chicken-board.png",
    price: 229,
    maxRetailPrice: 259,
    netWeight: 500,
    unit: "g",
    stock: 60,
    cuttingOptions: ["Boneless Cubes", "Strips"],
    sortOrder: 1,
  },
  {
    name: "Country Fowl / Natu Kodi Curry Cut",
    slug: "country-fowl-natu-kodi-curry-cut",
    productCode: "CC-0014",
    categorySlug: "chicken",
    description:
      "Authentic free-range country chicken with dense, flavorful meat for spicy pulusu.",
    file: "explore-chicken.jpg",
    price: 380,
    maxRetailPrice: 420,
    netWeight: 500,
    unit: "g",
    stock: 45,
    cuttingOptions: ["Curry Cut", "Biryani Cut"],
    sortOrder: 2,
  },
  {
    name: "Chicken Curry Cut",
    slug: "chicken-curry-cut",
    productCode: "CC-0020",
    categorySlug: "chicken",
    description:
      "Fresh broiler chicken curry cut with bone — ready for everyday home curries.",
    file: "chicken-fresh-poster.jpg",
    price: 189,
    maxRetailPrice: 0,
    netWeight: 500,
    unit: "g",
    stock: 80,
    cuttingOptions: ["Curry Cut", "Biryani Cut", "Whole"],
    sortOrder: 3,
  },
  {
    name: "Chicken Biryani Cut",
    slug: "chicken-biryani-cut",
    productCode: "CB-0050",
    categorySlug: "chicken",
    description:
      "Large bone-in pieces sized for dum biryani — juicy and evenly cut.",
    file: "raw-chicken-board.png",
    price: 199,
    maxRetailPrice: 219,
    netWeight: 500,
    unit: "g",
    stock: 70,
    cuttingOptions: ["Biryani Cut"],
    sortOrder: 4,
  },

  // —— Mutton ——
  {
    name: "Mutton Biryani Cuts",
    slug: "mutton-biryani-cuts",
    productCode: "MB-0049",
    categorySlug: "mutton",
    description:
      "Specially trimmed tender goat meat cuts for Hyderabadi Dum Biryani with juicy bone-in cuts.",
    file: "tender-mutton-cutout.png",
    price: 450,
    maxRetailPrice: 499,
    netWeight: 500,
    unit: "g",
    stock: 40,
    cuttingOptions: ["Biryani Cut", "Curry Cut"],
    sortOrder: 5,
  },
  {
    name: "Mutton Boti & Liver Mix",
    slug: "mutton-boti-liver-mix",
    productCode: "MB-0051",
    categorySlug: "mutton",
    description:
      "Cleaned and sanitized organ meats cut for traditional Hyderabadi Boti curry.",
    file: "quality-mutton.jpg",
    price: 360,
    maxRetailPrice: 0,
    netWeight: 500,
    unit: "g",
    stock: 35,
    cuttingOptions: [],
    sortOrder: 6,
  },
  {
    name: "Mutton Curry Cut",
    slug: "mutton-curry-cut",
    productCode: "MC-0030",
    categorySlug: "mutton",
    description:
      "Fresh goat curry cut with bone — ideal for spicy gravies and haleem.",
    file: "explore-mutton.jpg",
    price: 420,
    maxRetailPrice: 460,
    netWeight: 500,
    unit: "g",
    stock: 50,
    cuttingOptions: ["Curry Cut", "Biryani Cut", "Boneless"],
    sortOrder: 7,
  },
  {
    name: "Mutton Boneless Cubes",
    slug: "mutton-boneless-cubes",
    productCode: "MB-0055",
    categorySlug: "mutton",
    description:
      "Trimmed boneless goat cubes for kebabs, stews, and quick weeknight curries.",
    file: "tender-mutton-cutout.png",
    price: 520,
    maxRetailPrice: 560,
    netWeight: 500,
    unit: "g",
    stock: 30,
    cuttingOptions: ["Boneless Cubes"],
    sortOrder: 8,
  },

  // —— Fish ——
  {
    name: "Seer Fish / Vanjaram Whole Slice",
    slug: "seer-fish-vanjaram-whole-slice",
    productCode: "SKU-SV-0026",
    categorySlug: "fish",
    description:
      "Premium King Fish center steaks descaled and cut fresh from the daily coastal catch.",
    file: "quality-fish.png",
    price: 790,
    maxRetailPrice: 850,
    netWeight: 500,
    unit: "g",
    stock: 25,
    cuttingOptions: ["Steaks", "Whole Cleaned"],
    isPrebook: true,
    sortOrder: 9,
  },
  {
    name: "Murrel / Korameenu Fresh Steaks",
    slug: "murrel-korameenu-fresh-steaks",
    productCode: "KM-0012",
    categorySlug: "fish",
    description:
      "Telangana's favorite fresh water fish, rich in natural omega-3 and firm white meat.",
    file: "live-murrel.jpg",
    price: 640,
    maxRetailPrice: 0,
    netWeight: 500,
    unit: "g",
    stock: 28,
    cuttingOptions: ["Steaks", "Curry Cut"],
    isPrebook: true,
    sortOrder: 10,
  },
  {
    name: "Fresh Water Fish Curry Cut",
    slug: "fresh-water-fish-curry-cut",
    productCode: "FW-0018",
    categorySlug: "fish",
    description:
      "Daily catch freshwater fish cleaned and cut for Andhra-style fish curry.",
    file: "explore-fresh-water-fish.jpg",
    price: 320,
    maxRetailPrice: 350,
    netWeight: 500,
    unit: "g",
    stock: 40,
    cuttingOptions: ["Curry Cut", "Fry Cut"],
    isPrebook: true,
    sortOrder: 11,
  },
  {
    name: "Fish Fry Cut Pack",
    slug: "fish-fry-cut-pack",
    productCode: "FF-0022",
    categorySlug: "fish",
    description:
      "Thin fry-ready fish slices — perfect for shallow frying and tawa masala.",
    file: "quality-fish.png",
    price: 280,
    maxRetailPrice: 0,
    netWeight: 500,
    unit: "g",
    stock: 35,
    cuttingOptions: ["Fry Cut"],
    isPrebook: true,
    sortOrder: 12,
  },

  // —— Seafood ——
  {
    name: "White Tiger Prawns (Cleaned)",
    slug: "white-tiger-prawns-cleaned",
    productCode: "WP-0032",
    categorySlug: "seafood",
    description:
      "Shell-peeled and tail-on deveined sea prawns ideal for prawn masala & crispy tempura.",
    file: "quality-prawns.jpg",
    price: 380,
    maxRetailPrice: 420,
    netWeight: 500,
    unit: "g",
    stock: 45,
    cuttingOptions: [],
    sortOrder: 13,
  },
  {
    name: "Mud Crabs (Whole Cleaned)",
    slug: "mud-crabs-whole-cleaned",
    productCode: "MC-0021",
    categorySlug: "seafood",
    description:
      "Hard shell freshwater mud crabs cleaned and ready for authentic coastal crab roast.",
    file: "explore-crabs.jpg",
    price: 490,
    maxRetailPrice: 0,
    netWeight: 500,
    unit: "g",
    stock: 22,
    cuttingOptions: [],
    sortOrder: 14,
  },
  {
    name: "Jumbo Prawns Medium",
    slug: "jumbo-prawns-medium",
    productCode: "JP-0035",
    categorySlug: "seafood",
    description:
      "Medium jumbo prawns cleaned head-off — great for biryani and coastal gravies.",
    file: "explore-prawns.jpg",
    price: 450,
    maxRetailPrice: 499,
    netWeight: 500,
    unit: "g",
    stock: 38,
    cuttingOptions: [],
    sortOrder: 15,
  },
  {
    name: "Mixed Seafood Platter Pack",
    slug: "mixed-seafood-platter-pack",
    productCode: "MS-0040",
    categorySlug: "seafood",
    description:
      "Assorted coastal seafood mix — prawns and crab pieces for seafood fry and soups.",
    file: "explore-sea-food.jpg",
    price: 550,
    maxRetailPrice: 599,
    netWeight: 500,
    unit: "g",
    stock: 20,
    cuttingOptions: [],
    sortOrder: 16,
  },

  // —— Ready-to-Cook ——
  {
    name: "Crispy Chicken Tenders",
    slug: "crispy-chicken-tenders",
    productCode: "ST-0081",
    categorySlug: "ready-to-cook",
    description:
      "Panko breaded breast strips with chef's secret herbs, ready for 4-minute frying.",
    file: "showcase-crispy-chicken-tenders.jpg",
    price: 160,
    maxRetailPrice: 189,
    netWeight: 350,
    unit: "g",
    stock: 55,
    cuttingOptions: [],
    sortOrder: 17,
  },
  {
    name: "Chicken Tikka Pack",
    slug: "chicken-tikka-pack",
    productCode: "TK-0090",
    categorySlug: "ready-to-cook",
    description:
      "Classic tandoori-marinated chicken tikka pieces — grill or oven in minutes.",
    file: "showcase-chicken-tikka.jpg",
    price: 249,
    maxRetailPrice: 279,
    netWeight: 400,
    unit: "g",
    stock: 50,
    cuttingOptions: [],
    sortOrder: 18,
  },
  {
    name: "Hariyali Chicken Tikka",
    slug: "hariyali-chicken-tikka",
    productCode: "TK-0091",
    categorySlug: "ready-to-cook",
    description:
      "Herb-marinated green tikka with mint and coriander — restaurant-style at home.",
    file: "showcase-hariyali-chicken-tikka.jpg",
    price: 259,
    maxRetailPrice: 0,
    netWeight: 400,
    unit: "g",
    stock: 48,
    cuttingOptions: [],
    sortOrder: 19,
  },
  {
    name: "Malai Chicken Tikka",
    slug: "malai-chicken-tikka",
    productCode: "TK-0092",
    categorySlug: "ready-to-cook",
    description:
      "Creamy malai-marinated boneless tikka — mild, rich, and kid-friendly.",
    file: "showcase-malai-chicken-tikka.jpg",
    price: 269,
    maxRetailPrice: 299,
    netWeight: 400,
    unit: "g",
    stock: 42,
    cuttingOptions: [],
    sortOrder: 20,
  },
  {
    name: "Ready-to-Fry Fish Pack",
    slug: "ready-to-fry-fish-pack",
    productCode: "RF-0075",
    categorySlug: "ready-to-cook",
    description:
      "Pre-marinated fish fry pack — coat, fry, and serve with lemon and onions.",
    file: "explore-ready-to-fry.jpg",
    price: 299,
    maxRetailPrice: 329,
    netWeight: 400,
    unit: "g",
    stock: 36,
    cuttingOptions: [],
    sortOrder: 21,
  },

  // —— Pickles ——
  {
    name: "Hyderabadi Boneless Mutton Pickle",
    slug: "hyderabadi-boneless-mutton-pickle",
    productCode: "PK-0005",
    categorySlug: "pickles",
    description:
      "Authentic homemade style mutton pickle preserved in cold-pressed gingelly oil.",
    file: "showcase-hyderabadi-boneless-mutton-pickle.jpg",
    price: 390,
    maxRetailPrice: 0,
    netWeight: 250,
    unit: "g",
    stock: 60,
    cuttingOptions: [],
    sortOrder: 22,
  },
  {
    name: "Chicken Pickle",
    slug: "chicken-pickle",
    productCode: "PK-0006",
    categorySlug: "pickles",
    description:
      "Spicy Andhra-style chicken pickle with bone — long shelf life, bold heat.",
    file: "showcase-chicken-pickle.jpg",
    price: 280,
    maxRetailPrice: 310,
    netWeight: 250,
    unit: "g",
    stock: 65,
    cuttingOptions: [],
    sortOrder: 23,
  },
  {
    name: "Fish Pickle",
    slug: "fish-pickle",
    productCode: "PK-0007",
    categorySlug: "pickles",
    description:
      "Coastal fish pickle in sesame oil — tangy, fiery, and perfect with rice.",
    file: "showcase-fish-pickle.jpg",
    price: 320,
    maxRetailPrice: 0,
    netWeight: 250,
    unit: "g",
    stock: 55,
    cuttingOptions: [],
    sortOrder: 24,
  },
  {
    name: "Prawn Pickle",
    slug: "prawn-pickle",
    productCode: "PK-0008",
    categorySlug: "pickles",
    description:
      "Sun-dried style prawn pickle with red chilli and garlic — a coastal classic.",
    file: "showcase-prawn-pickle.jpg",
    price: 350,
    maxRetailPrice: 380,
    netWeight: 250,
    unit: "g",
    stock: 50,
    cuttingOptions: [],
    sortOrder: 25,
  },
];

const purgeCloudinaryProductFolder = async () => {
  console.log(`Purging Cloudinary folder: ${PRODUCT_IMAGE_FOLDER}`);

  try {
    const result = await cloudinary.api.delete_resources_by_prefix(
      PRODUCT_IMAGE_FOLDER,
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
    await cloudinary.api.delete_folder(PRODUCT_IMAGE_FOLDER);
    console.log("Cloudinary folder removed (if empty).");
  } catch (error) {
    console.log(
      "Cloudinary delete_folder skipped:",
      error?.message || "ok / not empty",
    );
  }
};

const uploadLocalImage = async (absolutePath) => {
  const result = await cloudinary.uploader.upload(absolutePath, {
    folder: PRODUCT_IMAGE_FOLDER,
  });
  return result.secure_url;
};

const seedProducts = async () => {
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

    for (const row of SEED_PRODUCTS) {
      const filePath = path.join(ASSETS_DIR, row.file);
      if (!fs.existsSync(filePath)) {
        console.error(`Missing seed image: ${filePath}`);
        process.exit(1);
      }
    }

    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB connected for product seed.");

    const categories = await Category.find({
      slug: { $in: REQUIRED_CATEGORY_SLUGS },
    }).lean();

    const categoryBySlug = Object.fromEntries(
      categories.map((c) => [c.slug, c._id]),
    );

    const missing = REQUIRED_CATEGORY_SLUGS.filter(
      (slug) => !categoryBySlug[slug],
    );
    if (missing.length) {
      console.error(
        `Missing categories (run npm run seed:categories first): ${missing.join(", ")}`,
      );
      await mongoose.disconnect();
      process.exit(1);
    }

    await purgeCloudinaryProductFolder();

    const deleted = await Product.deleteMany({});
    console.log(`Deleted products from DB: ${deleted.deletedCount}`);

    for (const row of SEED_PRODUCTS) {
      const filePath = path.join(ASSETS_DIR, row.file);
      const imageUrl = await uploadLocalImage(filePath);

      const product = await Product.create({
        name: row.name,
        slug: row.slug,
        productCode: row.productCode,
        category: categoryBySlug[row.categorySlug],
        description: row.description,
        image: imageUrl,
        price: row.price,
        maxRetailPrice: row.maxRetailPrice ?? 0,
        netWeight: row.netWeight,
        unit: row.unit,
        stock: row.stock,
        cuttingOptions: row.cuttingOptions || [],
        isPrebook: row.isPrebook ?? false,
        isActive: true,
        sortOrder: row.sortOrder,
      });

      console.log(
        `Created: ${product.name} [${row.categorySlug}] → ${product.image}`,
      );
    }

    console.log(`Product seed complete. Created ${SEED_PRODUCTS.length} products.`);
    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error("Product seed failed:", error);
    try {
      await mongoose.disconnect();
    } catch {
      // ignore
    }
    process.exit(1);
  }
};

seedProducts();
