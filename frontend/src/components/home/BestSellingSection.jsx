import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "motion/react";
import toast from "react-hot-toast";
import { FaChevronLeft, FaChevronRight, FaPlus } from "react-icons/fa6";

import FrontendLayout from "@/pages/FrontendLayout";
import { useCartStore } from "@/store/cart.store";
import { cn } from "@/lib/utils";

const BADGE_STYLES = {
  "Fresh Cut": "bg-[#236346] text-white",
  "Top Seller": "bg-[#ac202d] text-white",
  Premium: "bg-[#153650] text-white",
  New: "bg-[#1b587b] text-white",
  discount: "bg-[#ffc64d] text-[#261d12]",
};

const BEST_SELLING_ITEMS = [
  {
    id: "best-chicken-boneless-breast",
    slug: "chicken-boneless-breast",
    name: "Chicken Boneless Breast",
    sub: "Lean & Tender (500g)",
    category: "chicken",
    price: 229,
    regularPrice: 259,
    badges: ["Fresh Cut"],
    image:
      "https://images.unsplash.com/photo-1604503468506-a8da13d82791?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: "best-mutton-biryani-cuts",
    slug: "mutton-biryani-cuts",
    name: "Mutton Biryani Cuts",
    sub: "Succulent Shoulder (500g)",
    category: "mutton",
    price: 450,
    badges: ["Top Seller", "Fresh Cut"],
    image:
      "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: "best-white-tiger-prawns",
    slug: "white-tiger-prawns",
    name: "White Tiger Prawns (Cleaned)",
    sub: "Peeled & Deveined (500g)",
    category: "prawns",
    price: 380,
    badges: [],
    image:
      "https://images.unsplash.com/photo-1565680018434-b513d5e5fd47?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: "best-seer-fish-slice",
    slug: "seer-fish-vanjaram-slice",
    name: "Seer Fish / Vanjaram Whole Slice",
    sub: "Fresh Whole Slice (500g)",
    category: "fish",
    price: 790,
    badges: ["Premium"],
    image:
      "https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: "best-murrel-steaks",
    slug: "murrel-korameenu-steaks",
    name: "Murrel / Korameenu Fresh Steaks",
    sub: "fish • 500g",
    category: "fish",
    price: 640,
    badges: ["Fresh Cut"],
    image:
      "https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: "best-quails-cuts",
    slug: "quails-cuts-battay",
    name: "Quails Cuts (Battay)",
    sub: "exotic • 4 Birds",
    category: "exotic",
    price: 260,
    badges: [],
    image:
      "https://images.unsplash.com/photo-1587593810167-a84920ea0781?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: "best-mutton-boti-liver",
    slug: "mutton-boti-liver-mix",
    name: "Mutton Boti & Liver Mix",
    sub: "mutton • 500g",
    category: "mutton",
    price: 360,
    badges: [],
    image:
      "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: "best-natu-kodi",
    slug: "natu-kodi-curry-cut",
    name: "Country Fowl / Natu Kodi Curry Cut",
    sub: "chicken • 500g",
    category: "chicken",
    price: 380,
    badges: [],
    image:
      "https://images.unsplash.com/photo-1587593810167-a84920ea0781?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: "best-mud-crabs",
    slug: "mud-crabs-whole-cleaned",
    name: "Mud Crabs (Whole Cleaned)",
    sub: "crabs • 500g",
    category: "crabs",
    price: 490,
    badges: [],
    image:
      "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: "best-crispy-tenders",
    slug: "crispy-chicken-tenders",
    name: "Crispy Chicken Tenders",
    sub: "starters • 350g",
    category: "starters",
    price: 160,
    badges: ["New"],
    image:
      "https://images.unsplash.com/photo-1562967914-608f82629710?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: "best-mutton-pickle",
    slug: "hyderabadi-boneless-mutton-pickle",
    name: "Hyderabadi Boneless Mutton Pickle",
    sub: "pickles • 250g Jar",
    category: "pickles",
    price: 390,
    badges: [],
    image:
      "https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: "best-brown-eggs",
    slug: "free-range-brown-farm-eggs",
    name: "Free Range Brown Farm Eggs",
    sub: "exotic • Pack of 6",
    category: "exotic",
    price: 110,
    badges: [],
    image:
      "https://images.unsplash.com/photo-1582722872445-44dc5f7e3c8f?auto=format&fit=crop&w=600&q=80",
  },
];

const BEST_SELLING_PAGES = [
  BEST_SELLING_ITEMS.slice(0, 6),
  BEST_SELLING_ITEMS.slice(6, 12),
];

function getDiscountPercent(price, regularPrice) {
  if (
    typeof regularPrice !== "number" ||
    typeof price !== "number" ||
    regularPrice <= price ||
    price <= 0
  ) {
    return 0;
  }

  return Math.floor(((regularPrice - price) * 100) / regularPrice);
}

const textEase = [0.22, 0.61, 0.36, 1];

function BestPillCard({ item }) {
  const [hovered, setHovered] = useState(false);
  const reduceMotion = useReducedMotion();
  const addItem = useCartStore((state) => state.addItem);
  const discount = getDiscountPercent(item.price, item.regularPrice);
  const isActive = hovered;
  const showMotion = isActive && !reduceMotion;

  const handleAddToCart = (event) => {
    event.preventDefault();
    event.stopPropagation();

    addItem({
      product: {
        id: item.id,
        slug: item.slug,
        name: item.name,
        image: item.image,
        price: item.price,
        stock: 99,
      },
      selectedCut: "Standard",
      quantity: 1,
    });
    toast.success("Added to cart");
  };

  return (
    <motion.article
      className="relative isolate grid min-h-[148px] grid-cols-[minmax(0,clamp(96px,12vw,140px))_minmax(0,1fr)] items-stretch gap-3 rounded-xl border border-[#f1d4d6] bg-white p-4 shadow-[0_8px_24px_rgba(0,0,0,0.055)] sm:min-h-[160px] sm:gap-4 sm:p-5"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      animate={
        reduceMotion
          ? undefined
          : {
              borderColor: showMotion ? "#f3263d" : "#f1d4d6",
              boxShadow: showMotion
                ? "0 14px 30px rgba(0,0,0,0.11)"
                : "0 8px 24px rgba(0,0,0,0.055)",
            }
      }
      transition={{ duration: reduceMotion ? 0 : 0.22, ease: "easeOut" }}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden rounded-[inherit]"
      >
        <motion.div
          className="absolute bg-brand"
          style={{ inset: "-100%" }}
          animate={
            reduceMotion
              ? { x: "100%", y: "100%" }
              : {
                  x: showMotion ? "0%" : "100%",
                  y: showMotion ? "0%" : "100%",
                }
          }
          transition={{
            duration: reduceMotion ? 0 : 1.4,
            ease: textEase,
          }}
        />
      </div>

      <motion.img
        src={item.image}
        alt={item.name}
        loading="lazy"
        decoding="async"
        className="relative z-[1] aspect-square w-full self-center rounded-full object-cover"
        animate={{ scale: showMotion ? 1.08 : 1 }}
        transition={{ duration: reduceMotion ? 0 : 0.22, ease: "easeOut" }}
      />

      <div className="relative z-[1] flex min-w-0 flex-col">
        <motion.h4
          className="text-lg font-bold leading-tight"
          animate={{ color: showMotion ? "#ffffff" : "#262626" }}
          transition={{ duration: reduceMotion ? 0 : 1.4, ease: textEase }}
        >
          <Link
            to={`/products?category=${encodeURIComponent(item.category)}`}
            className="line-clamp-2"
          >
            {item.name}
          </Link>
        </motion.h4>

        <motion.span
          className="mt-1.5 text-sm leading-snug"
          animate={{
            color: showMotion ? "rgba(255,255,255,0.84)" : "#858585",
          }}
          transition={{ duration: reduceMotion ? 0 : 1.4, ease: textEase }}
        >
          {item.sub}
        </motion.span>

        {item.badges.length > 0 || discount > 0 ? (
          <span className="mt-2 flex flex-wrap items-center gap-1.5">
            {item.badges.map((badge) => (
              <span
                key={badge}
                className={cn(
                  "rounded-full px-2.5 py-1 text-[11px] font-extrabold leading-tight",
                  BADGE_STYLES[badge] || "bg-[#153650] text-white",
                )}
              >
                {badge}
              </span>
            ))}
            {discount > 0 ? (
              <span
                className={cn(
                  "rounded-full px-2.5 py-1 text-[11px] font-extrabold leading-tight",
                  BADGE_STYLES.discount,
                )}
              >
                {discount}% OFF
              </span>
            ) : null}
          </span>
        ) : null}

        <motion.span
          className="mt-auto inline-flex flex-wrap items-baseline gap-x-2 pt-3 pr-12 text-lg font-extrabold leading-tight"
          animate={{ color: showMotion ? "#ffffff" : "#ac202d" }}
          transition={{ duration: reduceMotion ? 0 : 1.4, ease: textEase }}
        >
          <span>₹{item.price}</span>
          {typeof item.regularPrice === "number" &&
          item.regularPrice > item.price ? (
            <del
              className="text-[0.78em] font-semibold opacity-80"
              aria-label={`Regular price ₹${item.regularPrice}`}
            >
              ₹{item.regularPrice}
            </del>
          ) : null}
        </motion.span>
      </div>

      <motion.button
        type="button"
        onClick={handleAddToCart}
        aria-label={`Add ${item.name} to cart`}
        className="absolute right-0 bottom-0 z-[4] flex size-12 cursor-pointer items-center justify-center rounded-[12px_0_12px_0] text-white"
        animate={
          reduceMotion
            ? { backgroundColor: "#d32323", color: "#ffffff" }
            : showMotion
              ? { backgroundColor: "#ffffff", color: "#0f375b" }
              : { backgroundColor: "#d32323", color: "#ffffff" }
        }
        whileHover={
          reduceMotion
            ? undefined
            : { backgroundColor: "#0f375b", color: "#ffffff" }
        }
        transition={{ duration: 0.18, ease: "easeOut" }}
      >
        <FaPlus size={14} aria-hidden="true" />
      </motion.button>
    </motion.article>
  );
}

export default function BestSellingSection() {
  const trackRef = useRef(null);

  const scrollPages = (direction) => {
    const row = trackRef.current;
    const page = row?.querySelector("[data-best-selling-page]");
    if (!row || !page) return;

    row.scrollBy({
      left: direction * page.getBoundingClientRect().width,
      behavior: "smooth",
    });
  };

  return (
    <FrontendLayout
      className="min-h-0 bg-transparent font-sans"
      style={{
        background:
          'url("/images/food-outline-pattern.png") left top / clamp(230px, 26vw, 300px) repeat #fff',
      }}
    >
      <section id="best-selling" className="scroll-mt-20 pb-12" aria-label="Best selling">
        <div className="flex flex-col gap-3 border-b border-brand/30 py-8 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="font-sans text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
            Best Selling
          </h2>
          <div className="flex gap-2.5">
            <button
              type="button"
              onClick={() => scrollPages(-1)}
              aria-label="Previous"
              className="grid size-[42px] cursor-pointer place-items-center rounded-full bg-brand text-white shadow-[0_4px_12px_rgba(211,35,35,0.24)] transition hover:scale-[1.08] hover:bg-brand-hover"
            >
              <FaChevronLeft size={14} aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => scrollPages(1)}
              aria-label="Next"
              className="grid size-[42px] cursor-pointer place-items-center rounded-full bg-brand text-white shadow-[0_4px_12px_rgba(211,35,35,0.24)] transition hover:scale-[1.08] hover:bg-brand-hover"
            >
              <FaChevronRight size={14} aria-hidden="true" />
            </button>
          </div>
        </div>

        <div
          id="bestSellingRow"
          ref={trackRef}
          className="mt-8 flex gap-5 overflow-x-auto overflow-y-hidden overscroll-x-contain scroll-smooth snap-x snap-mandatory [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {BEST_SELLING_PAGES.map((pageItems, pageIndex) => (
            <div
              key={`best-page-${pageIndex}`}
              data-best-selling-page
              aria-label={`Best Selling products ${pageIndex + 1}`}
              className="grid w-full min-w-0 flex-[0_0_100%] snap-start grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5"
            >
              {pageItems.map((item) => (
                <BestPillCard key={item.id} item={item} />
              ))}
            </div>
          ))}
        </div>
      </section>
    </FrontendLayout>
  );
}
