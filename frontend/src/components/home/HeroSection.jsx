import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  AnimatePresence,
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
} from "motion/react";
import {
  FaCartShopping,
  FaEgg,
  FaFire,
  FaFish,
  FaJar,
  FaUtensils,
} from "react-icons/fa6";
import { GiCrab, GiShrimp } from "react-icons/gi";

import FrontendLayout from "@/pages/FrontendLayout";

const HERO_SLIDES = [
  {
    headline: "Fresh Prawns",
    image: "/images/hero-prawns.png",
    alt: "Fresh prawns served with lemon and herbs",
    caption:
      "Ocean-fresh prawns, hygienically cleaned and vacuum-sealed for peak flavor.",
  },
  {
    headline: "Authentic Pickles",
    image: "/images/hero-pickles.png",
    alt: "Assorted chicken, mutton, fish and prawn pickles",
    caption:
      "Preservative-free pickles, crafted in a spotless kitchen for authentic homestyle flavor.",
  },
  {
    headline: "Fresh Mutton",
    image: "/images/hero-mutton.png",
    alt: "Fresh mutton cuts on a serving platter",
    caption:
      "Tender, farm-fresh cuts processed under strict hygiene standards for safe cooking.",
  },
  {
    headline: "Fresh Fish",
    image: "/images/hero-fish.png",
    alt: "Fresh fish cuts served with herbs and lemon",
    caption:
      "Sustainably sourced catch, hygienically gutted and chilled straight from the coast.",
  },
  {
    headline: "Fresh Chicken",
    image: "/images/hero-chicken.png",
    alt: "Fresh chicken cuts served with herbs and lemon",
    caption:
      "Farm-fresh, antibiotic-free poultry handled with uncompromising hygiene from farm to pack.",
  },
  {
    headline: "Black Pomfret",
    image: "/images/hero-black-fish.png",
    alt: "Premium Black Pomfret, filleted and cold-packed",
    caption:
      "Premium Black Pomfret hygienically filleted and cold-packed to lock in freshness.",
  },
  {
    headline: "Ready-to-Cook Favorites",
    image: "/images/hero-ready-to-cook.png",
    alt: "Marinated ready-to-cook chicken pieces",
    caption:
      "Chef-crafted, hygienically marinated meals ready for your pan in minutes.",
  },
  {
    headline: "Fresh Sare Fish",
    image: "/images/hero-sarefish.png",
    alt: "Whole fresh sare fish with fish cuts and lemon",
    caption:
      "Finest Sare fish cuts, cleaned in purified water and packed for zero-compromise freshness.",
  },
];

const CROSSFADE = { duration: 0.95, ease: "easeInOut" };

const HERO_PILLS = [
  { label: "Fish", slug: "fish", Icon: FaFish },
  { label: "Prawns", slug: "seafood", Icon: GiShrimp },
  {
    label: "Sea Food",
    slug: "seafood",
    image: "/images/category-seafood.png",
  },
  { label: "Crabs", slug: "seafood", Icon: GiCrab },
  {
    label: "Chicken",
    slug: "chicken",
    image: "/images/category-hen.png",
  },
  {
    label: "Mutton",
    slug: "mutton",
    image: "/images/category-goat.png",
  },
  { label: "Pickles", slug: "pickles", Icon: FaJar },
  { label: "Ready to Cook", slug: "ready-to-cook", Icon: FaFire },
  { label: "Eggs", slug: "eggs", Icon: FaEgg },
  { label: "Combo", slug: "combos", Icon: FaUtensils },
];

const SPIN_KEYFRAMES = {
  rotate: [0, 190, 360],
  scale: [1, 1.16, 1],
};

export default function HeroSection({ onBrowseCategories }) {
  const viewportRef = useRef(null);
  const trackRef = useRef(null);
  const firstCardRef = useRef(null);
  const [pills, setPills] = useState(HERO_PILLS);
  const [spinningLabel, setSpinningLabel] = useState(null);
  const [slideIndex, setSlideIndex] = useState(0);
  const x = useMotionValue(0);
  const isAnimatingRef = useRef(false);
  const reduceMotion = useReducedMotion();
  const slide = HERO_SLIDES[slideIndex];
  const crossfadeTransition = reduceMotion ? { duration: 0 } : CROSSFADE;

  useEffect(() => {
    const intervalId = window.setInterval(() => {
      setSlideIndex((current) => (current + 1) % HERO_SLIDES.length);
    }, 5000);

    return () => {
      window.clearInterval(intervalId);
    };
  }, []);

  useEffect(() => {
    const viewport = viewportRef.current;

    if (
      !viewport ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return undefined;
    }

    let intervalId;

    const slideNext = async () => {
      if (isAnimatingRef.current) return;

      const track = trackRef.current;
      const firstCard = firstCardRef.current;
      if (!track || !firstCard) return;

      const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
      const step = firstCard.getBoundingClientRect().width + gap;

      isAnimatingRef.current = true;

      try {
        await animate(x, -step, {
          duration: 0.42,
          ease: "easeInOut",
        });

        setPills((current) => [...current.slice(1), current[0]]);
        x.set(0);
      } finally {
        isAnimatingRef.current = false;
      }
    };

    const start = () => {
      window.clearInterval(intervalId);
      intervalId = window.setInterval(() => {
        void slideNext();
      }, 2200);
    };

    const pause = () => {
      window.clearInterval(intervalId);
    };

    const onFocusOut = (event) => {
      if (!viewport.contains(event.relatedTarget)) {
        start();
      }
    };

    viewport.addEventListener("mouseenter", pause);
    viewport.addEventListener("mouseleave", start);
    viewport.addEventListener("focusin", pause);
    viewport.addEventListener("focusout", onFocusOut);

    start();

    return () => {
      pause();
      viewport.removeEventListener("mouseenter", pause);
      viewport.removeEventListener("mouseleave", start);
      viewport.removeEventListener("focusin", pause);
      viewport.removeEventListener("focusout", onFocusOut);
    };
  }, [x]);

  const handlePillClick = (label) => {
    setSpinningLabel(label);
    window.setTimeout(() => {
      setSpinningLabel((current) => (current === label ? null : current));
    }, 700);
  };

  return (
    <FrontendLayout className="bg-white">
    <section
      id="hero"
      className="mx-auto w-full max-w-7xl px-4 sm:px-6 
        lg:px-8 relative overflow-x-clip"
    >
      {/* Full-bleed Elite background (no w-screen — avoids x-overflow) */}
      <div
        className="pointer-events-none absolute inset-y-0 -z-10"
        style={{
          left: "calc(50% - 50vw)",
          width: "100vw",
          backgroundColor: "#fff",
          backgroundImage:
            'url("/images/food-outline-pattern.png"), url("/images/hero-red-background.jpg")',
          backgroundPosition: "left top, right top",
          backgroundSize: "clamp(230px, 26vw, 300px), 55% auto",
          backgroundRepeat: "repeat, no-repeat",
        }}
        aria-hidden="true"
      />

      <div className="mx-auto mt-6 flex flex-col items-center gap-12 lg:mt-0 lg:grid lg:min-h-[calc(100vh-64px)] lg:grid-cols-2 lg:px-8">
        <div className="w-full max-w-xl text-center lg:text-left">
          <div
            className="mx-auto mt-6 grid w-full max-w-none px-4 sm:max-w-lg lg:mx-0 lg:max-w-md lg:px-0"
            aria-live="polite"
          >
            {HERO_SLIDES.map((item) => (
              <span
                key={`measure-${item.headline}`}
                className="invisible pointer-events-none col-start-1 row-start-1 w-full text-base font-bold italic leading-snug break-words text-neutral-800 sm:text-lg lg:text-xl"
                aria-hidden="true"
              >
                {item.caption}
              </span>
            ))}
            <AnimatePresence mode="sync" initial={false}>
              <motion.h1
                key={slide.caption}
                className="col-start-1 row-start-1 w-full text-base font-bold italic leading-snug break-words text-neutral-800 sm:text-lg lg:text-xl"
                initial={reduceMotion ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={crossfadeTransition}
              >
                {slide.caption}
              </motion.h1>
            </AnimatePresence>
          </div>

          <p className="mt-8 text-2xl font-bold italic text-brand sm:text-3xl lg:text-4xl">
            Only first order 20% OFF
          </p>

          <div className="mt-12 flex flex-col gap-4 sm:flex-row sm:justify-center lg:justify-start">
            <button
              type="button"
              onClick={onBrowseCategories}
              className="inline-flex h-auto w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-brand px-8 py-4 text-base font-semibold tracking-wide text-brand-foreground uppercase shadow-[0_4px_12px_rgba(211,35,35,0.2)] transition hover:-translate-y-0.5 hover:bg-brand-hover hover:shadow-[0_6px_16px_rgba(211,35,35,0.28)] sm:w-auto"
            >
              <FaCartShopping size={16} aria-hidden="true" />
              Buy now
            </button>
          </div>

          {/* Category pills — Motion marquee + spin */}
          <div
            ref={viewportRef}
            className="mt-12 w-full max-w-[508px] overflow-hidden pt-2"
            aria-label="Food categories"
          >
            <motion.div
              ref={trackRef}
              className="flex w-max gap-2"
              style={{ x }}
            >
              {pills.map((pill, index) => {
                const Icon = pill.Icon;
                const isSpinning = spinningLabel === pill.label;

                return (
                  <motion.div
                    key={`${pill.slug}-${pill.label}`}
                    ref={index === 0 ? firstCardRef : undefined}
                    whileHover={{ y: -4 }}
                    transition={{ type: "tween", duration: 0.2 }}
                  >
                    <Link
                      to={`/products?category=${encodeURIComponent(pill.slug)}`}
                      title={pill.label}
                      onClick={() => handlePillClick(pill.label)}
                      className="group flex w-[78px] shrink-0 flex-col items-center gap-1.5"
                    >
                      <span className="flex size-[74px] items-center justify-center overflow-hidden rounded-lg border-2 border-transparent bg-[#ffeaed] text-[#ff3048] transition group-hover:border-brand group-hover:shadow-[0_6px_14px_rgba(211,35,35,0.25)] group-focus-visible:border-brand group-focus-visible:shadow-[0_6px_14px_rgba(211,35,35,0.25)]">
                        {pill.image ? (
                          <motion.img
                            src={pill.image}
                            alt=""
                            className="size-[54px] object-contain"
                            animate={
                              isSpinning
                                ? SPIN_KEYFRAMES
                                : { rotate: 0, scale: 1 }
                            }
                            transition={
                              isSpinning
                                ? {
                                    duration: 0.65,
                                    ease: "easeInOut",
                                    times: [0, 0.45, 1],
                                  }
                                : { duration: 0 }
                            }
                          />
                        ) : Icon ? (
                          <motion.span
                            className="inline-flex"
                            animate={
                              isSpinning
                                ? SPIN_KEYFRAMES
                                : { rotate: 0, scale: 1 }
                            }
                            transition={
                              isSpinning
                                ? {
                                    duration: 0.65,
                                    ease: "easeInOut",
                                    times: [0, 0.45, 1],
                                  }
                                : { duration: 0 }
                            }
                          >
                            <Icon size={36} aria-hidden="true" />
                          </motion.span>
                        ) : null}
                      </span>
                      <span className="font-sans text-[11px] font-semibold text-neutral-700 transition group-hover:text-brand group-focus-visible:text-brand">
                        {pill.label}
                      </span>
                    </Link>
                  </motion.div>
                );
              })}
            </motion.div>
          </div>
        </div>

        <div className="relative isolate h-[min(460px,70vw)] w-full max-w-md lg:h-[460px] lg:max-w-none">
          {/* Old surface card — backdrop only */}
          <div
            className="absolute inset-0 rounded-3xl bg-surface"
            aria-hidden="true"
          />

          {/* Elite grey dot patches — mirrored corners */}
          <div
            className="pointer-events-none absolute bottom-3 left-3 z-[1] h-[28%] w-[24%]"
            style={{
              background:
                "radial-gradient(circle, #8195a4 2px, transparent 2.6px) 0 0 / 14px 14px",
            }}
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute top-3 right-3 z-[1] h-[28%] w-[24%]"
            style={{
              background:
                "radial-gradient(circle, #8195a4 2px, transparent 2.6px) 0 0 / 14px 14px",
            }}
            aria-hidden="true"
          />

          {/* Composite stage: dark blob + red organic blob + food */}
          <div className="absolute inset-0 z-[1] isolate overflow-hidden rounded-3xl">
            {/* Dark/blue blob — temporarily off
            <div
              className="pointer-events-none absolute inset-[10%_18%_9%_16%] z-0 rotate-[13deg] rounded-[15%_74%_48%_18%/22%_53%_33%_47%] bg-[#17364a]"
              aria-hidden="true"
            />
            */}
            {/* Red blob — temporarily off
            <div
              className="pointer-events-none absolute inset-[2%_9%_8%_9%] z-0 -rotate-[8deg] rounded-[55%_32%_29%_47%/57%_26%_54%_28%] bg-brand"
              aria-hidden="true"
            />
            */}

            <motion.div
              className="absolute inset-0"
              style={{ perspective: 1000, transformStyle: "preserve-3d" }}
              animate={
                reduceMotion
                  ? undefined
                  : {
                      y: [0, -9, 0],
                      rotateX: [0, 1.5, 0],
                      rotateY: [-1, 1.5, -1],
                      scale: [1, 1.012, 1],
                    }
              }
              transition={{
                duration: 4.8,
                ease: "easeInOut",
                repeat: Infinity,
              }}
            >
              <AnimatePresence mode="sync" initial={false}>
                <motion.img
                  key={slide.image}
                  src={slide.image}
                  alt={slide.alt}
                  className="absolute top-1/2 left-1/2 h-[92%] w-[92%] max-h-full max-w-full -translate-x-1/2 -translate-y-[56%] object-contain object-center"
                  initial={reduceMotion ? false : { opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={crossfadeTransition}
                />
              </AnimatePresence>
            </motion.div>
          </div>

          <div className="absolute top-4 left-4 z-20 flex items-center gap-2 rounded-2xl bg-white px-2.5 py-1.5 shadow-xl sm:top-6 sm:left-6 sm:px-4 sm:py-3">
            <span
              className="size-1.5 shrink-0 rounded-full bg-brand sm:size-2"
              aria-hidden="true"
            />
            <span className="text-xs font-semibold text-neutral-800 sm:text-sm">
              20% OFF
            </span>
          </div>

          <div className="absolute top-[28%] right-2 z-20 flex items-center gap-2 rounded-2xl bg-white px-2.5 py-1.5 shadow-xl sm:right-4 sm:px-4 sm:py-3">
            <span
              className="size-1.5 shrink-0 rounded-full bg-brand sm:size-2"
              aria-hidden="true"
            />
            <span className="text-xs font-semibold text-neutral-800 sm:text-sm">
              Hyderabad delivery
            </span>
          </div>

          <div className="absolute right-2 bottom-4 z-20 flex items-center gap-2 rounded-2xl bg-white px-2.5 py-1.5 shadow-xl sm:right-4 sm:bottom-6 sm:px-4 sm:py-3">
            <span
              className="size-1.5 shrink-0 rounded-full bg-brand sm:size-2"
              aria-hidden="true"
            />
            <span className="text-xs font-semibold text-neutral-800 sm:text-sm">
              Cut after you order
            </span>
          </div>
        </div>
      </div>
    </section>
    </FrontendLayout>
  );
}
