import {
  FaAward,
  FaBan,
  FaBone,
  FaBowlFood,
  FaCheck,
  FaClipboardCheck,
  FaClock,
  FaDrumstickBite,
  FaEgg,
  FaFire,
  FaFish,
  FaMotorcycle,
  FaPepperHot,
  FaScaleBalanced,
  FaShieldHalved,
  FaUtensils,
  FaWarehouse,
} from "react-icons/fa6";

/** Shared quality standards (Elite Description tab) */
export const QUALITY_POINTS = [
  {
    icon: FaScaleBalanced,
    title: "Pay only for the meat you eat",
  },
  {
    icon: FaShieldHalved,
    title: "Raised without antibiotics or hormones",
  },
  {
    icon: FaCheck,
    title: "Fresh, tender and halal",
    detail: "We prepare your chosen cut after you order.",
  },
  {
    icon: FaBan,
    title: "No artificial preservatives or flavours",
    detail:
      "We don't use chlorine or nitrites to extend shelf life, add weight or mask odours.",
  },
  {
    icon: FaWarehouse,
    title: "Well-maintained slaughterhouses",
  },
  {
    icon: FaAward,
    title: "Carefully selected breeds",
    detail: "We select breeds for flavour and tenderness.",
  },
  {
    icon: FaClipboardCheck,
    title: "Strict quality checks",
    detail: "We discard any product that falls short of our standards.",
  },
];

/** Category → nutrition chips */
export const NUTRITION_BY_CATEGORY = {
  chicken: ["Protein", "Vitamin B12", "Niacin", "Lean when trimmed"],
  mutton: ["Protein", "Vitamin B12", "Choline", "Fat varies by cut"],
  fish: ["Omega-3", "Protein", "Vitamin D", "Iodine"],
  prawns: ["Protein", "Selenium", "Vitamin B12", "Low fat"],
  crabs: ["Protein", "Zinc", "Vitamin B12", "Selenium"],
  starters: ["Protein", "Convenient prep", "Check pack label"],
  pickles: ["Flavor accent", "Oil-preserved", "Check pack label"],
  eggs: ["Protein", "Choline", "Vitamin D", "Omega-3 varies"],
  exotic: ["Protein", "Lean meat", "Check pack label"],
  combos: ["Assorted nutrients", "See pack items"],
  default: ["Protein", "Serving size affects totals", "Check pack label"],
};

/** Category → preparation blurb */
export const PREPARATION_BY_CATEGORY = {
  chicken: "Cut fresh after you order in your selected style.",
  mutton: "Trimmed into pieces for biryani or slow cooking.",
  fish: "Cleaned and cut to your preference after ordering.",
  prawns: "Cleaned and packed ready for cooking.",
  crabs: "Cleaned and prepared for coastal-style cooking.",
  starters: "Ready-to-cook — follow pack instructions.",
  pickles: "Ready to serve from the jar.",
  eggs: "Farm eggs — refrigerate after delivery.",
  exotic: "Prepared hygienically in the selected format.",
  default: "Prepared hygienically after you order.",
};

/** Category → quality card (last quality list item) */
export const QUALITY_CARD_BY_CATEGORY = {
  chicken: {
    icon: FaDrumstickBite,
    title: "Hygienically Prepared Chicken",
    detail: "Our specialists prepare chicken in the selected cut.",
  },
  mutton: {
    icon: FaBone,
    title: "Hygienically Prepared Mutton",
    detail: "Our specialists prepare mutton in the selected cut.",
  },
  fish: {
    icon: FaFish,
    title: "Fresh Coastal Catch",
    detail: "Fish is cleaned and cut after you order.",
  },
  prawns: {
    icon: FaFish,
    title: "Cleaned Sea Prawns",
    detail: "Peeled and packed for quick cooking.",
  },
  crabs: {
    icon: FaFish,
    title: "Fresh Mud Crabs",
    detail: "Cleaned and ready for coastal recipes.",
  },
  pickles: {
    icon: FaPepperHot,
    title: "Homestyle Pickles",
    detail: "Preserved for lasting flavour.",
  },
  eggs: {
    icon: FaEgg,
    title: "Farm Fresh Eggs",
    detail: "Packed carefully for delivery.",
  },
  default: {
    icon: FaCheck,
    title: "Hygienically Prepared",
    detail: "Our specialists prepare your order carefully.",
  },
};

/** Category → meal guide tips */
export const MEAL_GUIDE_BY_CATEGORY = {
  chicken: {
    heading: "Which Cut Should I Choose?",
    tips: [
      {
        icon: FaFire,
        title: "Grilling",
        copy: "Choose boneless fillets or tikka cubes for quick high-heat cooking.",
      },
      {
        icon: FaUtensils,
        title: "Curry",
        copy: "Curry cut works best for gravies and dum-style dishes.",
      },
      {
        icon: FaBowlFood,
        title: "Stir-fry",
        copy: "Thin strips cook quickly in pans and wok-style recipes.",
      },
    ],
  },
  mutton: {
    heading: "Which Cut Should I Choose?",
    tips: [
      {
        icon: FaFire,
        title: "Dum Biryani",
        copy: "Choose bone-in pieces for layering with spiced rice.",
      },
      {
        icon: FaUtensils,
        title: "Mutton Curry",
        copy: "Use biryani pieces as packed for a slow-cooked gravy.",
      },
      {
        icon: FaBowlFood,
        title: "Mutton Pulao",
        copy: "Remove bones after cooking and fold the meat into rice.",
      },
    ],
  },
  fish: {
    heading: "How to Cook This Fish",
    tips: [
      {
        icon: FaFire,
        title: "Fry",
        copy: "Pat dry steaks and fry until the edges crisp.",
      },
      {
        icon: FaUtensils,
        title: "Curry",
        copy: "Simmer gently so the flakes stay firm.",
      },
      {
        icon: FaBowlFood,
        title: "Grill",
        copy: "Brush with spice oil and grill for a smoky finish.",
      },
    ],
  },
  prawns: {
    heading: "How to Cook These Prawns",
    tips: [
      {
        icon: FaFire,
        title: "Masala",
        copy: "Quick sauté with onion-tomato masala.",
      },
      {
        icon: FaUtensils,
        title: "Fry",
        copy: "Coat lightly and fry until pink and crisp.",
      },
      {
        icon: FaBowlFood,
        title: "Curry",
        copy: "Add near the end so prawns stay tender.",
      },
    ],
  },
  default: {
    heading: "How to Use This Product",
    tips: [
      {
        icon: FaFire,
        title: "Cook fresh",
        copy: "Use soon after delivery for the best texture.",
      },
      {
        icon: FaUtensils,
        title: "Match the cut",
        copy: "Pick a cut that suits grilling, curry, or fry recipes.",
      },
      {
        icon: FaBowlFood,
        title: "Store cold",
        copy: "Keep refrigerated and follow pack guidance.",
      },
    ],
  },
};

export const DELIVERY_CARDS = [
  {
    id: "same-day",
    icon: FaMotorcycle,
    kicker: "CHICKEN & OTHER NON-SEAFOOD PRODUCTS",
    title: "Same-Day Delivery",
    strong: "Within 180 minutes",
    rest: "(3 hours) of ordering",
    dark: false,
  },
  {
    id: "seafood",
    icon: FaClock,
    kicker: "FISH, PRAWNS, CRABS & OTHER SEAFOOD",
    title: "Seafood Pre-Booking",
    copy: "Choose a delivery slot when you place your order.",
    slots: [
      { label: "Morning", time: "7:00 AM – 12:00 PM" },
      { label: "Evening", time: "5:00 PM – 9:00 PM" },
    ],
    dark: true,
  },
];

export const REVIEW_STARTERS = [
  {
    label: "Cut & cooking",
    text: "I ordered the ... cut and used it for ...",
  },
  {
    label: "Freshness & packaging",
    text: "When I opened the pack, I noticed ...",
  },
  {
    label: "Delivery",
    text: "My order arrived ...",
  },
];

/** Heuristic icon for cut label */
export function getCutIcon(cutName = "") {
  const name = String(cutName).toLowerCase();

  if (name.includes("boneless") || name.includes("breast")) {
    return FaDrumstickBite;
  }
  if (name.includes("biryani") || name.includes("bone")) {
    return FaBone;
  }
  if (name.includes("steak") || name.includes("fish") || name.includes("slice")) {
    return FaFish;
  }
  if (name.includes("curry") || name.includes("normal")) {
    return FaUtensils;
  }
  if (name.includes("fry") || name.includes("strip")) {
    return FaFire;
  }

  return FaUtensils;
}

export function getCategorySlug(product) {
  if (product?.category && typeof product.category === "object") {
    return product.category.slug || "";
  }
  return "";
}

export function getNutritionForProduct(product) {
  const slug = getCategorySlug(product);
  return NUTRITION_BY_CATEGORY[slug] || NUTRITION_BY_CATEGORY.default;
}

export function getPreparationForProduct(product) {
  const slug = getCategorySlug(product);
  return PREPARATION_BY_CATEGORY[slug] || PREPARATION_BY_CATEGORY.default;
}

export function getQualityCardForProduct(product) {
  const slug = getCategorySlug(product);
  return QUALITY_CARD_BY_CATEGORY[slug] || QUALITY_CARD_BY_CATEGORY.default;
}

export function getMealGuideForProduct(product) {
  const slug = getCategorySlug(product);
  return MEAL_GUIDE_BY_CATEGORY[slug] || MEAL_GUIDE_BY_CATEGORY.default;
}

export function getWeightLabel(product) {
  if (product?.netWeight != null && product?.unit) {
    return `${product.netWeight}${product.unit}`;
  }
  return null;
}

/**
 * Gallery slides from product only.
 * ← → controls show only when length > 1 (real multi-image later).
 */
export function getGallerySlides(product) {
  const slides = [];

  // Future: product.images[] when API supports multi-image
  if (Array.isArray(product?.images) && product.images.length > 0) {
    product.images.forEach((entry) => {
      const src = typeof entry === "string" ? entry : entry?.src;
      if (!src) return;
      slides.push({
        src,
        caption:
          (typeof entry === "object" && entry?.caption) || product.name,
      });
    });
    return slides;
  }

  if (product?.image) {
    slides.push({
      src: product.image,
      caption: product.name,
    });
  }

  return slides;
}

export function reviewsStorageKey(productId) {
  return `elite_reviews_${productId}`;
}
