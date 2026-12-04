import mongoose from "mongoose";

const productSchema = new mongoose.Schema(
  {
    // name -> product title shown to customers (e.g. Chicken Biryani Cuts)
    name: {
      type: String,
      required: true,
      trim: true,
    },

    // slug -> URL name, unique (e.g. chicken-biryani-cuts)
    slug: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      unique: true,
      index: true,
    },

    // productCode -> admin code (e.g. CH-001), sparse unique so blank is allowed
    productCode: {
      type: String,
      trim: true,
      uppercase: true,
      unique: true,
      sparse: true,
    },

    // category -> which Category this product belongs to
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: true,
      index: true,
    },

    // description -> short text about the product
    description: {
      type: String,
      trim: true,
      default: "",
    },

    // image -> Cloudinary URL of product photo
    image: {
      type: String,
      default: "",
    },

    // price -> selling price in INR (what customer pays)
    price: {
      type: Number,
      required: true,
      min: 0,
    },

    // maxRetailPrice -> old / higher price shown crossed out on UI (0 = not used)
    maxRetailPrice: {
      type: Number,
      min: 0,
      default: 0,
    },

    // netWeight -> how much one pack weighs (e.g. 500), unit field tells g/kg
    netWeight: {
      type: Number,
      required: true,
      min: 0,
    },

    // unit -> weight/count type for netWeight (g, kg, piece, or pack)
    unit: {
      type: String,
      enum: ["g", "kg", "piece", "pack"],
      default: "g",
    },

    // stock -> how many packs are left to sell
    stock: {
      type: Number,
      required: true,
      min: 0,
      default: 0,
    },

    // lowStockThreshold -> warn admin when stock reaches this number or goes below
    lowStockThreshold: {
      type: Number,
      min: 0,
      default: 5,
    },

    // cuttingOptions -> how customer can get it cut (e.g. Curry Cut, Biryani Cut), empty = no options
    cuttingOptions: [
      {
        type: String,
        trim: true,
      },
    ],

    // isPrebook -> true = order in advance (e.g. fish), false = order anytime
    isPrebook: {
      type: Boolean,
      default: false,
    },

    // isActive -> true = customers can see it, false = hidden from store
    isActive: {
      type: Boolean,
      default: true,
    },

    // sortOrder -> list position in category (smaller number shows first)
    sortOrder: {
      type: Number,
      default: 0,
    },
  },
  // timestamps -> auto createdAt and updatedAt
  { timestamps: true }
);

// index -> faster find products by category + active status, then sort by sortOrder
productSchema.index({ category: 1, isActive: 1, sortOrder: 1 });

export const Product = mongoose.model("Product", productSchema);
