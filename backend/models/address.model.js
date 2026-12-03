import mongoose from "mongoose";

const addressSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    // Short tag so users can pick among multiple addresses (Home / Work / Other)
    label: {
      type: String,
      trim: true,
      default: "Home",
    },

    
    fullName: {
      type: String,
      required: true,
      trim: true,
    },

    // Contact number for the delivery person
    phoneNumber: {
      type: String,
      required: true,
      trim: true,
    },

    // House / street / area line
    street: {
      type: String,
      required: true,
      trim: true,
    },

    // Optional nearby landmark to help riders find the place
    landmark: {
      type: String,
      trim: true,
      default: "",
    },

    city: {
      type: String,
      required: true,
      trim: true,
    },

    state: {
      type: String,
      required: true,
      trim: true,
    },

    // Required for India delivery + later pincode serviceability checks
    pincode: {
      type: String,
      required: true,
      trim: true,
    },

    country: {
      type: String,
      trim: true,
      default: "India",
    },

    // Checkout can pre-select this address when true (only one should be default per user — enforced in API later)
    isDefault: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

export const Address = mongoose.model("Address", addressSchema);
