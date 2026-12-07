import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "motion/react";
import toast from "react-hot-toast";
import { FaArrowLeft, FaArrowRight, FaPlus } from "react-icons/fa6";

import FrontendLayout from "@/pages/FrontendLayout";
import { useCartStore } from "@/store/cart.store";
import { cn } from "@/lib/utils";

const BADGE_STYLES = {
  "Fresh Cut": "bg-[#236346] text-white",
  "Top Seller": "bg-[#ac202d] text-white",
  Premium: "bg-[#153650] text-white",
  discount: "bg-[#ffc64d] text-[#261d12]",
};

const TODAY_MENU_ITEMS = [
  {
    id: "today-chicken-boneless-breast",
    slug: "chicken-boneless-breast",
    name: "Chicken Boneless Breast",
    category: "chicken",
    price: 229,
    regularPrice: 259,
    badges: ["Fresh Cut"],
    image:
      "https://images.unsplash.com/photo-1604503468506-a8da13d82791?auto=format&fit=crop&w=600&q=80",
    fallbackImage: "/images/hero-chicken.png",
  },
  {
    id: "today-chicken-biryani-cuts",
    slug: "chicken-biryani-cuts",
    name: "Chicken Biryani Cuts",
    category: "chicken",
    unit: "500 g",
    price: 190,
    badges: ["Fresh Cut"],
    image: "https://elitenonveg.com/WhatsApp-Image/Chicken-Biryani-Cuts.jpg",
    fallbackImage: "/images/raw-chicken-board.png",
  },
  {
    id: "today-mutton-biryani-cuts",
    slug: "mutton-biryani-cuts",
    name: "Mutton Biryani Cuts",
    category: "mutton",
    unit: "500 g",
    price: 590,
    badges: ["Top Seller", "Fresh Cut"],
    image: "/images/quality-mutton.jpg",
    fallbackImage: "/images/quality-mutton.jpg",
  },
  {
    id: "today-seer-fish-vanjaram",
    slug: "seer-fish-vanjaram",
    name: "Seer Fish / Vanjaram",
    category: "fish",
    unit: "300 g",
    price: 649,
    badges: ["Premium"],
    image: "/images/hero-fish.png",
    fallbackImage: "/images/hero-fish.png",
  },
  {
    id: "today-big-white-prawns",
    slug: "big-white-prawns",
    name: "Big White Prawns",
    category: "prawns",
    unit: "300 g",
    price: 579,
    badges: [],
    image: "/images/quality-prawns.jpg",
    fallbackImage: "/images/quality-prawns.jpg",
  },
  {
    id: "today-chicken-curry-cuts",
    slug: "chicken-curry-cuts",
    name: "Chicken Curry Cuts",
    category: "chicken",
    unit: "500 g",
    price: 180,
    badges: [],
    image: "https://elitenonveg.com/WhatsApp-Image/Chicken-Curry-Cuts.JPG",
    fallbackImage: "/images/raw-chicken-board.png",
  },
  {
    id: "today-mutton-boneless",
    slug: "mutton-boneless",
    name: "Mutton Boneless",
    category: "mutton",
    unit: "500 g",
    price: 769,
    badges: [],
    image: "/images/quality-mutton.jpg",
    fallbackImage: "/images/quality-mutton.jpg",
  },
  {
    id: "today-black-pomfret",
    slug: "black-pomfret-chanduva",
    name: "Black Pomfret / Chanduva",
    category: "fish",
    unit: "500 g",
    price: 339,
    badges: [],
    image: "/images/hero-black-fish.png",
    fallbackImage: "/images/hero-black-fish.png",
  },
  {
    id: "today-blue-crab",
    slug: "blue-crab-peetha",
    name: "Blue Crab / Peetha",
    category: "crabs",
    unit: "300 g",
    price: 580,
    badges: [],
    image: "https://elitenonveg.com/WhatsApp-Image/Crab-blue.jpg",
    fallbackImage: "/images/sunday-seafood-plate.png",
  },
  {
    id: "today-chicken-boneless",
    slug: "chicken-boneless",
    name: "Chicken Boneless",
    category: "chicken",
    unit: "500 g",
    price: 290,
    badges: [],
    image: "https://elitenonveg.com/WhatsApp-Image/Chicken-Boneless.jpg",
    fallbackImage: "/images/hero-chicken.png",
  },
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

function TodayMenuCard({ item }) {
  const [hovered, setHovered] = useState(false);
  const reduceMotion = useReducedMotion();
  const addItem = useCartStore((state) => state.addItem);
  const discount = getDiscountPercent(item.price, item.regularPrice);
  const hasBadges = item.badges.length > 0 || discount > 0;
  const isActive = hovered;

  const handleImageError = (event) => {
    if (event.currentTarget.dataset.fallbackApplied === "true") return;
    event.currentTarget.dataset.fallbackApplied = "true";
    event.currentTarget.src = item.fallbackImage;
  };

  const handleAddToCart = () => {
    addItem({
      product: {
        id: item.id,
        slug: item.slug,
        name: item.name,
        image: item.fallbackImage || item.image,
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
      data-today-card
      className={cn(
        "relative flex min-h-75 flex-[0_0_100%] snap-start flex-col overflow-hidden rounded-lg border border-[#f1d4d6] bg-white p-3.5 text-center",
        "md:flex-[0_0_calc((100%-1.25rem)/2)]",
        "lg:flex-[0_0_calc((100%-3.75rem)/4)]",
        hasBadges && "pt-9",
      )}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      animate={
        reduceMotion
          ? undefined
          : {
              borderColor: isActive ? "#f3263d" : "#f1d4d6",
              boxShadow: isActive
                ? "0 12px 24px rgba(243, 38, 61, 0.12)"
                : "0 3px 14px rgba(20, 35, 10, 0.035)",
            }
      }
      transition={{ duration: reduceMotion ? 0 : 0.35, ease: "easeOut" }}
    >
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-[-8%] z-0 h-36.25 w-[116%] origin-top rounded-b-[50%]"
        animate={
          reduceMotion
            ? { backgroundColor: "#f4f4f4", scaleY: 1 }
            : {
                backgroundColor: isActive ? "#f3263d" : "#f4f4f4",
                scaleY: isActive ? 1.1 : 1,
              }
        }
        transition={{ duration: reduceMotion ? 0 : 0.5, ease: "easeOut" }}
      />

      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 bg-linear-to-b from-[#f3263d]/10 to-[#f3263d]/5"
        animate={
          reduceMotion
            ? { opacity: 0, y: -24 }
            : {
                opacity: isActive ? 1 : 0,
                y: isActive ? 0 : -24,
              }
        }
        transition={{ duration: reduceMotion ? 0 : 0.5, ease: "easeOut" }}
      />

      {hasBadges ? (
        <span className="absolute inset-x-2 top-2 z-2 flex flex-wrap items-center gap-1.5 pointer-events-none">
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
                "ml-auto rounded-full px-2.5 py-1 text-[11px] font-extrabold leading-tight",
                BADGE_STYLES.discount,
              )}
            >
              {discount}% OFF
            </span>
          ) : null}
        </span>
      ) : null}

      <motion.span
        className={cn(
          "pointer-events-none absolute left-1/2 z-3 max-w-[calc(100%-1rem)] -translate-x-1/2 truncate rounded-full bg-white px-2.5 py-1 text-xs font-semibold whitespace-nowrap text-[#0f375b]",
          hasBadges ? "top-8" : "top-1.5",
        )}
        animate={{ opacity: isActive && !reduceMotion ? 1 : 0 }}
        transition={{ duration: reduceMotion ? 0 : 0.35, ease: "easeOut" }}
      >
        {item.name}
      </motion.span>

      <motion.div
        className="relative z-1 mx-auto mb-2.5 size-32 shrink-0 overflow-hidden rounded-full border-[9px] border-white shadow-[0_2px_12px_rgba(0,0,0,0.08)] sm:size-32"
        animate={
          reduceMotion
            ? { y: 0, scale: 1 }
            : {
                y: isActive ? 17 : 0,
                scale: isActive ? 0.86 : 1,
              }
        }
        transition={{ duration: reduceMotion ? 0 : 0.5, ease: "easeOut" }}
      >
        <motion.img
          src={item.image}
          alt=""
          loading="lazy"
          decoding="async"
          onError={handleImageError}
          className="h-full w-full object-cover"
          animate={
            reduceMotion
              ? { rotate: 0 }
              : isActive
                ? { rotate: [0, 360] }
                : { rotate: 0 }
          }
          transition={
            reduceMotion
              ? { duration: 0 }
              : isActive
                ? { repeat: Infinity, duration: 10, ease: "linear" }
                : { duration: 0.4, ease: "easeOut" }
          }
        />
      </motion.div>

      <motion.h4
        className="relative z-1 min-h-[2.4em] text-balance text-base font-semibold leading-tight"
        animate={{ color: isActive ? "#0f375b" : "#202020" }}
        transition={{
          duration: reduceMotion ? 0 : 0.4,
          ease: "easeInOut",
        }}
      >
        <Link
          to={`/products?category=${encodeURIComponent(item.category)}`}
          className="relative z-2"
        >
          {item.name}
        </Link>
      </motion.h4>

      <div className="relative z-4 mt-auto flex flex-col items-center gap-2.5 pt-2">
        <span className="inline-flex flex-wrap items-baseline justify-center gap-x-2 gap-y-0.5 text-lg font-extrabold leading-tight text-[#ac202d]">
          <span>₹{item.price}</span>
          {typeof item.regularPrice === "number" &&
          item.regularPrice > item.price ? (
            <del
              className="text-[0.78em] font-semibold text-[#66707d]"
              aria-label={`Regular price ₹${item.regularPrice}`}
            >
              ₹{item.regularPrice}
            </del>
          ) : null}
        </span>

        <button
          type="button"
          onClick={handleAddToCart}
          aria-label={`Add ${item.name} to cart`}
          className="inline-flex min-h-11.5 min-w-33 cursor-pointer items-center justify-center gap-2 rounded-lg border border-brand bg-brand px-4 py-2.5 text-sm font-bold text-white transition hover:-translate-y-0.5 hover:bg-brand-hover hover:shadow-[0_7px_16px_rgba(211,35,35,0.2)] active:scale-[0.96]"
        >
          <FaPlus size={12} aria-hidden="true" />
          Add To Cart
        </button>
      </div>
    </motion.article>
  );
}

export default function TodayMenuSection() {
  const trackRef = useRef(null);

  const scrollCarousel = (direction) => {
    const row = trackRef.current;
    if (!row) return;

    const end = row.scrollWidth - row.clientWidth;
    if (end <= 1) return;

    const firstCard = row.querySelector("[data-today-card]");
    if (!firstCard) return;

    const styles = window.getComputedStyle(row);
    const gap = Number.parseFloat(styles.columnGap || styles.gap) || 0;
    const step = firstCard.getBoundingClientRect().width + gap;

    if (direction > 0 && row.scrollLeft >= end - 8) {
      row.scrollTo({ left: 0, behavior: "smooth" });
    } else if (direction < 0 && row.scrollLeft <= 8) {
      row.scrollTo({ left: end, behavior: "smooth" });
    } else {
      row.scrollBy({ left: direction * step, behavior: "smooth" });
    }
  };

  return (
    <FrontendLayout
      className="min-h-0 bg-transparent font-sans"
      style={{
        background:
          'url("/images/food-outline-pattern.png") left top / clamp(230px, 26vw, 300px) repeat #eef3f6',
      }}
    >
      <section id="today-menu" className="scroll-mt-20 pb-10" aria-label="Today's menu">
        <div className="flex flex-col gap-3 border-b border-brand/30 py-8 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="font-sans text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
            Today&apos;s Menu
          </h2>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => scrollCarousel(-1)}
              aria-label="Previous menu item"
              aria-controls="today-menu-slides"
              className="grid size-10.5 cursor-pointer place-items-center rounded-full border border-brand bg-white text-brand transition hover:bg-brand hover:text-white hover:shadow-[0_4px_12px_rgba(211,35,35,0.25)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
            >
              <FaArrowLeft size={13} aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => scrollCarousel(1)}
              aria-label="Next menu item"
              aria-controls="today-menu-slides"
              className="grid size-10.5 cursor-pointer place-items-center rounded-full border border-brand bg-white text-brand transition hover:bg-brand hover:text-white hover:shadow-[0_4px_12px_rgba(211,35,35,0.25)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
            >
              <FaArrowRight size={13} aria-hidden="true" />
            </button>
          </div>
        </div>

        <div
          id="today-menu-slides"
          ref={trackRef}
          tabIndex={0}
          role="group"
          aria-label="Today's menu items"
          className="mt-8 flex gap-5 overflow-x-auto overflow-y-hidden overscroll-x-contain scroll-smooth snap-x snap-mandatory [-ms-overflow-style:none] scrollbar-none [&::-webkit-scrollbar]:hidden"
        >
          {TODAY_MENU_ITEMS.map((item) => (
            <TodayMenuCard key={item.id} item={item} />
          ))}
        </div>
      </section>
    </FrontendLayout>
  );
}
