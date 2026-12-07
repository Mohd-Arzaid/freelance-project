import { useState } from "react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "motion/react";
import { FaMotorcycle } from "react-icons/fa6";

import FrontendLayout from "@/pages/FrontendLayout";

const EXPLORE_CATEGORIES = [
  {
    name: "Prawns",
    slug: "prawns",
    image: "/images/explore-prawns.jpg",
  },
  {
    name: "Crabs",
    slug: "crabs",
    image: "/images/explore-crabs.jpg",
  },
  {
    name: "Chicken",
    slug: "chicken",
    image: "/images/explore-chicken.jpg",
  },
  {
    name: "Mutton",
    slug: "mutton",
    image: "/images/explore-mutton.jpg",
  },
  {
    name: "Sea Food",
    slug: "seafood",
    image: "/images/explore-sea-food.jpg",
  },
  {
    name: "Fresh Water Fish",
    slug: "fish",
    image: "/images/explore-fresh-water-fish.jpg",
  },
  {
    name: "Ready to Cook",
    slug: "starters",
    image: "/images/explore-ready-to-cook.jpg",
  },
  {
    name: "Ready to Fry",
    slug: "starters",
    image: "/images/explore-ready-to-fry.jpg",
  },
  {
    name: "Combos",
    slug: "combos",
    image:
      "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=300&q=80",
  },
  {
    name: "Eggs",
    slug: "eggs",
    image:
      "https://images.unsplash.com/photo-1582722872445-44dc5f7e3c8f?auto=format&fit=crop&w=300&q=80",
  },
  {
    name: "Pickles",
    slug: "pickles",
    image: "/images/explore-pickles.jpg",
  },
];

const RING_IDLE_SHADOW = "0 4px 14px rgba(0, 0, 0, 0.06), 0 0 0 0 rgba(211, 35, 35, 0.08)";
const RING_GLOW_SHADOW =
  "0 4px 16px rgba(0, 0, 0, 0.07), 0 0 0 5px rgba(211, 35, 35, 0.08)";
const RING_HOVER_SHADOW = "0 8px 20px rgba(211, 35, 35, 0.2)";

function CategoryCircleCard({ category }) {
  const [hovered, setHovered] = useState(false);
  const reduceMotion = useReducedMotion();

  const ringAnimate = reduceMotion
    ? {
        scale: 1,
        borderColor: "#d9252a",
        boxShadow: RING_IDLE_SHADOW,
      }
    : hovered
      ? {
          scale: 1.12,
          borderColor: "#d32323",
          boxShadow: RING_HOVER_SHADOW,
        }
      : {
          scale: 1,
          borderColor: ["#d9252a", "#a8141a", "#d9252a"],
          boxShadow: [RING_IDLE_SHADOW, RING_GLOW_SHADOW, RING_IDLE_SHADOW],
        };

  const ringTransition = reduceMotion
    ? { duration: 0 }
    : hovered
      ? { duration: 0.25, ease: "easeOut" }
      : {
          borderColor: { duration: 3.2, ease: "easeInOut", repeat: Infinity },
          boxShadow: { duration: 3.2, ease: "easeInOut", repeat: Infinity },
          scale: { duration: 0.25, ease: "easeOut" },
        };

  return (
    <Link
      to={`/products?category=${encodeURIComponent(category.slug)}`}
      className="flex flex-col items-center gap-3 text-center"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <motion.span
        className="flex size-24 items-center justify-center overflow-hidden rounded-full border-2 bg-white sm:size-28"
        style={{ borderStyle: "solid" }}
        animate={ringAnimate}
        transition={ringTransition}
      >
        <motion.img
          src={category.image}
          alt={category.name}
          className="max-w-none rounded-full object-cover"
          style={{ width: "124%", height: "124%", flex: "0 0 124%" }}
          animate={
            reduceMotion
              ? { rotate: 0 }
              : hovered
                ? { rotate: [0, 360] }
                : { rotate: 0 }
          }
          transition={
            reduceMotion
              ? { duration: 0 }
              : hovered
                ? { repeat: Infinity, duration: 3, ease: "linear" }
                : { duration: 0.3, ease: "easeOut" }
          }
        />
      </motion.span>
      <motion.span
        className="text-sm font-semibold"
        animate={{
          color: hovered ? "#d32323" : "#333333",
        }}
        transition={{ duration: reduceMotion ? 0 : 0.2 }}
      >
        {category.name}
      </motion.span>
    </Link>
  );
}

export default function ExploreCategories() {
  return (
    <FrontendLayout
      className="min-h-0 bg-transparent"
      style={{
        background:
          'url("/images/food-outline-pattern.png") left top / clamp(230px, 26vw, 300px) repeat #fff',
      }}
    >
      <section id="explore-categories" className="scroll-mt-20 pb-12">
        <div className="flex flex-col gap-3 border-b border-brand/30 py-8 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
            Explore categories
          </h2>
          <span className="inline-flex items-center gap-2 text-base font-semibold text-brand sm:text-lg">
            <FaMotorcycle size={22} aria-hidden="true" />
            <span>Hyderabad doorstep delivery</span>
          </span>
        </div>

        <div className="mt-10">
          <div className="grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-6">
            {EXPLORE_CATEGORIES.map((category) => (
              <CategoryCircleCard
                key={`${category.slug}-${category.name}`}
                category={category}
              />
            ))}
          </div>
        </div>
      </section>
    </FrontendLayout>
  );
}
