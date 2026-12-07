import mongoose from "mongoose";

// ORDER MODEL
// Purpose -> Customer ka complete purchase record store karna
// (items + delivery address + slot + payment + bill)

// Snapshot kyun?
// Product price baad mein change ho sakti hai, saved Address edit/delete ho sakta hai
// Isliye order place hone ke time ki values yahan copy karke rakhte hain
// Example: Chicken Curry Cut aaj ₹299 tha, kal ₹349 ho gaya —
// purane order mein ab bhi ₹299 dikhna chahiye, naya price nahi

const orderSchema = new mongoose.Schema(
  {
    // 1. PUBLIC ORDER NUMBER
    // UI aur SMS mein dikhne wala id (internal Mongo _id customer ko nahi dikhate)
    // unique + uppercase → same ELT code dobara insert nahi hoga
    // Example: "ELT-12345"
    orderNumber: {
      type: String,
      required: true,
      trim: true,
      uppercase: true,
      unique: true,
      index: true,
    },

    // 2. CUSTOMER (kis ne order place kiya)
    // User collection ka ObjectId — OTP-login wala customer
    // required isliye hai kyunki v1 mein guest checkout nahi hai
    // Example: customer = ObjectId("65f1a2...") → User role "customer"
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    // 3. ORDER LINE ITEMS
    // Cart ke har product ki ek line — product ref + order-time snapshot
    // Empty array allow nahi — bina items ke order meaningless hai
    // Example: [{ product, productNameAtOrderTime: "Chicken Biryani Cuts",
    //   selectedCuttingStyle: "Biryani Cut", pricePerPackAtOrderTime: 299, packQuantity: 2 }]
    items: {
      type: [
        {
          // Catalog Product ka reference — admin/history ke liye
          // Name/price yahan snapshot hain, isliye product delete hone par bhi order padha ja sakta hai
          product: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Product",
            required: true,
          },

          // Order place karte waqt product ka title
          // Example: "Chicken Biryani Cuts"
          productNameAtOrderTime: {
            type: String,
            required: true,
            trim: true,
          },

          // Order place karte waqt product ki image URL (Cloudinary)
          // Empty string allowed — image missing ho toh UI placeholder dikhayega
          productImageAtOrderTime: {
            type: String,
            default: "",
          },

          // Customer ne kaunsa cutting style choose kiya
          // Example: "Curry Cut", "Biryani Cut", "Standard" (jab options na hon)
          selectedCuttingStyle: {
            type: String,
            required: true,
            trim: true,
            default: "Standard",
          },

          // Us time ki selling price per pack (INR)
          // Example: 299 → line total = 299 * packQuantity
          pricePerPackAtOrderTime: {
            type: Number,
            required: true,
            min: 0,
          },

          // Kitne packs order kiye
          // min: 1 → zero/negative quantity invalid
          // Example: packQuantity = 2
          packQuantity: {
            type: Number,
            required: true,
            min: 1,
          },
        },
      ],
      required: true,
      validate: {
        // Kam se kam 1 line item hona chahiye
        validator: (orderLineItems) =>
          Array.isArray(orderLineItems) && orderLineItems.length > 0,
        message: "Order must have at least one item",
      },
    },

    // 4. DELIVERY ADDRESS SNAPSHOT
    // Address collection se ALAG copy — kyunki user baad mein address badal / delete kar sakta hai
    // Order history tootni nahi chahiye
    // Example: deliveryLocality = "Banjara Hills", pincode = "500034"
    deliveryAddressSnapshot: {
      // Receiver ka full name (rider ko dikhega)
      fullName: {
        type: String,
        required: true,
        trim: true,
      },

      // Delivery person ke liye contact number
      phoneNumber: {
        type: String,
        required: true,
        trim: true,
      },

      // Flat / house / street / landmark line
      street: {
        type: String,
        required: true,
        trim: true,
      },

      // Area / colony — checkout wala locality field
      // Saved Address model mein yeh concept "city" ke close hai
      // Example: "Madhapur", "Jubilee Hills"
      deliveryLocality: {
        type: String,
        required: true,
        trim: true,
      },

      // Optional 6-digit PIN — serviceability checks baad mein
      pincode: {
        type: String,
        trim: true,
        default: "",
      },
    },

    // 5. LINKED SAVED ADDRESS (optional)
    // Agar customer ne checkout pe koi saved Address select kiya tha,
    // toh uska ObjectId yahan rakhte hain — sirf trace ke liye
    // Snapshot hi source of truth hai; yeh null bhi ho sakta hai (manual typed address)
    // Example: linkedSavedAddress = ObjectId("...") ya null
    linkedSavedAddress: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Address",
      default: null,
    },

    // 6. SELECTED DELIVERY SLOT
    // Elite checkout radios — morning / express / evening
    // Example: "morning" → Dawn Fresh Next Morning (8 AM – 12 PM)
    selectedDeliverySlot: {
      type: String,
      enum: ["morning", "express", "evening"],
      required: true,
    },

    // 7. SELECTED PAYMENT METHOD
    // Customer ne kaunsa pay mode choose kiya (gateway baad mein)
    // Example: "upi" | "cod" | "card"
    selectedPaymentMethod: {
      type: String,
      enum: ["upi", "cod", "card"],
      required: true,
    },

    // 8. PAYMENT STATUS
    // Online pay hone tak / COD collect hone tak tracking
    // COD place hone par default "pending" — delivery pe "paid" karenge later
    // Example: UPI success → "paid"; failed charge → "failed"
    paymentStatus: {
      type: String,
      enum: ["pending", "paid", "failed"],
      default: "pending",
    },

    // 9. FULFILLMENT STATUS (Elite order tracker)
    // UI stages mapping:
    // placed → Order Placed
    // cut → Sanitized Cut
    // packed → Chilled Pack
    // out_for_delivery → Out for Delivery
    // delivered / cancelled → end states
    // Default "placed" — naya order hamesha yahan se start
    fulfillmentStatus: {
      type: String,
      enum: [
        "placed",
        "cut",
        "packed",
        "out_for_delivery",
        "delivered",
        "cancelled",
      ],
      default: "placed",
      index: true,
    },

    // 10. BILL BREAKDOWN (checkout / cart bill ka snapshot)
    // Frontend computeCartBill jaisi values yahan freeze ho jaati hain
    // Example: itemsSubtotal 600, discount 120 (ELITE20), deliveryFee 0, amountPayable 480
    billBreakdown: {
      // Saari line items ka sum (discount / delivery se pehle)
      itemsSubtotal: {
        type: Number,
        required: true,
        min: 0,
      },

      // Coupon / promo se kitna kaata (INR)
      // Example: ELITE20 on ₹600 → discount = 120
      discount: {
        type: Number,
        min: 0,
        default: 0,
      },

      // Delivery charge — 0 matlab FREE (threshold / FREEDEL)
      // Example: subtotal < 499 → deliveryFee = 40
      deliveryFee: {
        type: Number,
        min: 0,
        default: 0,
      },

      // Hygiene packaging — UI mein FREE jab 0 ho
      hygienePackagingFee: {
        type: Number,
        min: 0,
        default: 0,
      },

      // Customer ko finally kitna dena hai
      // Formula roughly: itemsSubtotal - discount + deliveryFee + hygienePackagingFee
      amountPayable: {
        type: Number,
        required: true,
        min: 0,
      },
    },

    // 11. APPLIED COUPON CODE
    // Order place karte waqt jo coupon laga (agar laga)
    // Empty string = koi coupon nahi
    // Example: "ELITE20" ya "FREEDEL"
    appliedCouponCode: {
      type: String,
      trim: true,
      uppercase: true,
      default: "",
    },

    // 12. RAZORPAY ORDER ID
    // Online pay pe Razorpay Orders API ka id — admin reconcile / idempotency ke liye
    // COD pe empty string
    // Example: "order_RB58MiP5SPFYyM"
    razorpayOrderId: {
      type: String,
      trim: true,
      default: "",
    },

    // 13. RAZORPAY PAYMENT ID
    // Checkout success ke baad milta hai — verify HMAC ke saath store
    // Example: "pay_xxxxxxxx"
    razorpayPaymentId: {
      type: String,
      trim: true,
      default: "",
    },
  },
  // timestamps -> automatically createdAt aur updatedAt add karta hai
  { timestamps: true },
);

// MY ORDERS INDEX
// .index() -> database pe fast lookup rule
// customer: 1 + createdAt: -1 matlab:
// pehle us customer ke orders, phir newest pehle (descending date)
// Example: Profile "My Orders" list → Order.find({ customer }).sort({ createdAt: -1 }) tez chalega
orderSchema.index({ customer: 1, createdAt: -1 });

// Razorpay replay hard-stop — COD keeps "" so partial filter (not sparse-on-empty)
orderSchema.index(
  { razorpayPaymentId: 1 },
  {
    unique: true,
    partialFilterExpression: { razorpayPaymentId: { $gt: "" } },
  },
);
orderSchema.index(
  { razorpayOrderId: 1 },
  {
    unique: true,
    partialFilterExpression: { razorpayOrderId: { $gt: "" } },
  },
);

export const Order = mongoose.model("Order", orderSchema);
