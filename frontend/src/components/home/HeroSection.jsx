import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { animate, motion, useMotionValue } from "motion/react";
import {
  FaCartShopping,
  FaEgg,
  FaFire,
  FaFish,
  FaJar,
  FaUtensils,
} from "react-icons/fa6";
import { GiCrab, GiShrimp } from "react-icons/gi";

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
  const x = useMotionValue(0);
  const isAnimatingRef = useRef(false);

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
    <section id="hero" className="relative overflow-x-clip">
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

      <div className="mx-auto mt-6 flex flex-col-reverse items-center gap-12 lg:mt-0 lg:grid lg:min-h-[calc(100vh-64px)] lg:grid-cols-2 lg:px-8">
        <div className="max-w-xl text-center lg:text-left">
          <h1 className="mx-auto mt-6 max-w-md text-base font-bold italic leading-snug text-neutral-800 sm:text-lg lg:mx-0 lg:text-xl">
            Premium Black Pomfret hygienically filleted and cold-packed to lock
            in freshness.
          </h1>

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
            className="mt-10 w-full max-w-[508px] overflow-hidden pt-2"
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

        <div className="relative w-full max-w-md lg:max-w-none">
          <div className="absolute inset-0 rounded-3xl bg-surface" />

          <div className="relative overflow-hidden rounded-3xl">
            <img
              src="/images/hero-chicken.png"
              alt="Fresh chicken"
              className="h-auto w-full object-cover lg:h-130"
            />
          </div>

          <div className="absolute bottom-4 left-4 rounded-2xl bg-white p-4 shadow-xl sm:bottom-6 sm:left-6 sm:p-5">
            <p className="text-sm text-muted-foreground">Cut after order</p>
            <h3 className="mt-1 text-xl font-bold text-foreground sm:text-2xl">
              Fresh daily
            </h3>
          </div>
        </div>
      </div>
    </section>
  );
}
