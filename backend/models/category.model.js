import mongoose from "mongoose";

const categorySchema = new mongoose.Schema(
  {
    // Display name for category (e.g. Fresh Chicken, Mutton, Fish)
    name: {
      type: String,
      required: true,
      trim: true,
      unique: true,
    },

    // slog -> Category ka url-friendly name
    // ex : fresh-chicken, mutton, fish
    slug: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      unique: true,
      index: true,
    },

    description: {
      type: String,
      trim: true,
      default: "",
    },

    // Cloudinary URL for category image
    image: {
      type: String,
      default: "",
    },

    // isActive -> Category ka status
    // true -> active, show in store for customers
    // false -> inactive, hide from store for customers
    isActive: {
      type: Boolean,
      default: true,
    },

    // sortOrder -> Category ka ordering
    // lower = earlier
    // higher = later
    // ex : 1, 2, 3
    // 1 = first
    // 2 = second
    // 3 = third
    // 4 = fourth
    // 5 = fifth
    // 6 = sixth
    sortOrder: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

export const Category = mongoose.model("Category", categorySchema);
