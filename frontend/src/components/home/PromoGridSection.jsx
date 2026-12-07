import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "motion/react";

import FrontendLayout from "@/pages/FrontendLayout";
import { cn } from "@/lib/utils";

const GOLD = "#ffc940";

const promoBtnClass =
  "inline-flex min-h-[46px] items-center justify-center rounded-lg bg-white px-5 py-2.5 text-sm font-semibold text-[#b71c1c] shadow-[0_4px_12px_rgba(0,0,0,0.18)] transition hover:-translate-y-0.5 hover:scale-[1.04] hover:bg-white hover:shadow-[0_8px_18px_rgba(0,0,0,0.28)]";

function PromoCard({ className, style, children }) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      className={cn(
        "relative flex overflow-hidden rounded-xl p-6 shadow-sm",
        className,
      )}
      style={style}
      whileHover={reduceMotion ? undefined : { y: -3 }}
      transition={{ duration: 0.2, ease: "easeOut" }}
    >
      {children}
    </motion.div>
  );
}

function FloatingImage({
  src,
  alt,
  className,
  style,
  y = -7,
  rotate = 0,
  duration = 3.5,
}) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.img
      src={src}
      alt={alt}
      className={className}
      style={style}
      animate={
        reduceMotion
          ? { y: 0, rotate: 0 }
          : { y: [0, y, 0], rotate: [0, rotate, 0] }
      }
      transition={
        reduceMotion
          ? { duration: 0 }
          : { duration, ease: "easeInOut", repeat: Infinity }
      }
    />
  );
}

export default function PromoGridSection() {
  return (
    <FrontendLayout className="min-h-0 bg-background">
      <section className="py-6 pb-12" aria-label="Promotions">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-[1.1fr_1fr_1fr] lg:grid-rows-[minmax(220px,1fr)_minmax(180px,0.82fr)]">
          {/* Promo 1: Premium Seafood */}
          <PromoCard
            className="min-h-85 flex-col justify-between isolation-isolate lg:row-span-2 lg:min-h-105"
            style={{
              background:
                '#07544d url("/images/friday-special-background.png") center / cover no-repeat',
            }}
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-0"
              style={{
                background:
                  "repeating-linear-gradient(105deg, transparent 0 48px, rgba(16,137,122,.18) 49px 51px, transparent 52px 95px)",
              }}
            />
            <FloatingImage
              src="/images/sunday-seafood-plate.png"
              alt="Mackerel fish, lobster, prawns and blue crabs on a white plate"
              className="pointer-events-none absolute inset-x-0 bottom-0 z-1 h-[78%] w-full object-contain object-bottom drop-shadow-[0_14px_16px_rgba(0,0,0,0.3)]"
              y={-8}
              rotate={0}
              duration={3.2}
            />
            <div className="relative z-2 flex w-full flex-col items-center gap-2.5 text-center">
              <h3
                className="m-0 mb-[5%] text-[clamp(1.8rem,3vw,2.75rem)] font-black tracking-tight"
                style={{ color: GOLD, textShadow: "0 2px 8px rgba(0,0,0,0.55)" }}
              >
                PREMIUM SEAFOOD
              </h3>
              <span
                className="block text-[clamp(1.05rem,1.6vw,1.4rem)] font-extrabold tracking-wide text-white"
                style={{ textShadow: "0 2px 8px rgba(0,0,0,0.55)" }}
              >
                EVERY SUNDAY SPECIAL
              </span>
              <Link
                to="/products?category=seafood"
                className={cn(promoBtnClass, "relative z-3 mt-[10%]")}
              >
                Order Now
              </Link>
            </div>
          </PromoCard>

          {/* Promo 2: Tender Mutton */}
          <PromoCard
            className="min-h-52.5 items-center overflow-hidden"
            style={{
              background:
                '#d32323 url("/images/deep-red-solid-background.png") center / cover no-repeat',
            }}
          >
            <FloatingImage
              src="/images/tender-mutton-cutout.png"
              alt="Raw mutton chops with herbs and spices"
              className="pointer-events-none absolute top-[-20%] right-0 z-1 h-full w-[55%] object-contain object-bottom-right drop-shadow-[0_10px_14px_rgba(0,0,0,0.25)]"
              y={-7}
              rotate={0.35}
              duration={3.5}
            />
            <div className="relative z-2 mr-auto w-[48%] text-left text-white">
              <span
                className="text-xs font-extrabold tracking-wide"
                style={{ color: GOLD }}
              >
                TODAY SPECIAL
              </span>
              <h3 className="my-1.5 text-[clamp(1.6rem,2.4vw,2.4rem)] font-extrabold leading-tight">
                TENDER MUTTON
              </h3>
              <span
                className="mb-2.5 block text-xl font-extrabold"
                style={{ color: GOLD }}
              >
                40% OFF
              </span>
              <Link to="/products?category=mutton" className={promoBtnClass}>
                Order Now
              </Link>
            </div>
          </PromoCard>

          {/* Promo 3: Chicken Boneless & Cuts */}
          <PromoCard
            className="min-h-52.5 items-center"
            style={{
              background:
                '#17191b url("/images/smoke.jpg") center / cover no-repeat',
            }}
          >
            <img
              src="/images/raw-chicken-board.png"
              alt="Raw chicken pieces on a wooden board"
              className="pointer-events-none absolute top-0 bottom-0 left-0 z-1 h-full w-[50.6%] rounded-xl object-contain object-center p-2.5"
            />
            <div className="relative z-2 ml-auto w-[52%] text-white">
              <span
                className="text-xs font-extrabold tracking-wide"
                style={{ color: GOLD }}
              >
                WEEKEND SPECIAL
              </span>
              <h3 className="mt-1 mb-3.5 text-[clamp(1.4rem,2vw,2rem)] font-extrabold leading-tight">
                CHICKEN BONELESS &amp; CUTS
              </h3>
              <Link to="/products?category=chicken" className={promoBtnClass}>
                Order Now
              </Link>
            </div>
          </PromoCard>

          {/* Promo 4: Wide 35% Offer */}
          <PromoCard
            className="min-h-47.5 items-center overflow-hidden md:col-span-2"
            style={{
              background:
                '#17191b url("/images/dark-smoky-mist-panorama.png") center / cover no-repeat',
            }}
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-0 bg-linear-to-r from-black/10 to-black/80"
            />
            <FloatingImage
              src="/images/promo-products-cutouts.png"
              alt="Marinated chicken, assorted pickles, and fresh eggs"
              className="pointer-events-none absolute bottom-0 left-0 z-1 h-full w-[58%] object-contain object-bottom-left max-sm:h-[58%] max-sm:w-full max-sm:opacity-80"
              y={-7}
              rotate={-0.4}
              duration={3.6}
            />
            <div className="relative z-2 ml-auto text-right max-sm:text-center">
              <span
                className="text-xs font-extrabold tracking-wide"
                style={{ color: GOLD }}
              >
                FOR LIMITED TIME ONLY
              </span>
              <h2 className="my-1.5 text-[clamp(2rem,3.5vw,3rem)] font-black leading-tight text-white">
                35% Offer
              </h2>
              <Link to="/products" className={promoBtnClass}>
                Order Now
              </Link>
            </div>
          </PromoCard>
        </div>
      </section>
    </FrontendLayout>
  );
}
