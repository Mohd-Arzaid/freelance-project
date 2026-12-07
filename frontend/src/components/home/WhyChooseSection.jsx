import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useReducedMotion } from "motion/react";
import {
  FaArrowUpRightFromSquare,
  FaAward,
  FaBan,
  FaCheck,
  FaClipboardCheck,
  FaClock,
  FaLocationCrosshairs,
  FaMotorcycle,
  FaScaleBalanced,
  FaShieldHalved,
  FaWarehouse,
} from "react-icons/fa6";

import FrontendLayout from "@/pages/FrontendLayout";
import { cn } from "@/lib/utils";

const QUALITY_POINTS = [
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
      "We don’t use chlorine or nitrites to extend shelf life, add weight or mask odours.",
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

const QUALITY_SLIDES = [
  {
    id: "chicken",
    label: "Chicken",
    image: "/images/chicken-fresh-poster.jpg",
    alt: "Order fresh chicken. Freshly prepared. Never frozen.",
    href: "/products?category=chicken",
    variant: "poster",
  },
  {
    id: "fish",
    label: "Fresh Fish",
    image: "/images/quality-fish.png",
    alt: "Whole red fish on a wooden board with lemon and rosemary",
    caption: "Fresh Fish",
    variant: "fish",
  },
  {
    id: "mutton",
    label: "Mutton",
    image: "/images/quality-mutton.jpg",
    alt: "Fresh mutton cuts with parsley and lemon",
    caption: "Mutton",
  },
  {
    id: "prawns",
    label: "Prawns",
    image: "/images/quality-prawns.jpg",
    alt: "Fresh prawns with lemon and herbs",
    caption: "Prawns",
  },
  {
    id: "ready-to-cook",
    label: "Ready-to-Cook",
    image: "/images/quality-ready-to-cook.jpg",
    alt: "Marinated chicken tikka on a platter",
    caption: "Ready-to-Cook",
  },
  {
    id: "pickles",
    label: "Non-Veg Pickles",
    image: "/images/quality-pickles.jpg",
    alt: "Assorted non-veg pickles in jars and bowls",
    caption: "Non-Veg Pickles",
  },
];

function QualitySlide({ slide }) {
  const isContain =
    slide.variant === "poster" || slide.variant === "fish";

  const image = (
    <img
      src={slide.image}
      alt={slide.alt}
      loading="lazy"
      className={cn(
        "absolute inset-0 size-full object-center transition-transform duration-300",
        isContain
          ? "object-contain"
          : "object-cover group-hover/slide:scale-[1.035] motion-reduce:group-hover/slide:scale-100",
        slide.variant === "fish" && "bg-[#322621]",
      )}
    />
  );

  return (
    <figure
      className={cn(
        "group/slide relative m-0 w-full min-h-[290px] min-w-0 flex-[0_0_100%] snap-start overflow-hidden bg-[#321e1d]",
        "max-[650px]:min-h-[220px] max-[650px]:aspect-[4/3]",
      )}
    >
      {slide.href ? (
        <Link
          to={slide.href}
          className="absolute inset-0 z-[1]"
          aria-label={slide.label}
        >
          {image}
        </Link>
      ) : (
        image
      )}

      {slide.caption ? (
        <>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-[40%] bottom-0 z-[1] bg-linear-to-b from-transparent to-[rgba(21,14,13,0.92)]"
          />
          <figcaption className="absolute right-[1.15rem] bottom-[1.15rem] left-[1.15rem] z-[2] font-sans text-white [text-shadow:0_1px_4px_#000]">
            <strong className="block text-[clamp(1.25rem,2.5vw,1.7rem)] font-extrabold leading-[1.2]">
              {slide.caption}
            </strong>
          </figcaption>
        </>
      ) : null}
    </figure>
  );
}

export default function WhyChooseSection() {
  const trackRef = useRef(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const reduceMotion = useReducedMotion();

  const handleScroll = () => {
    const track = trackRef.current;
    if (!track?.clientWidth) return;
    const current = Math.round(track.scrollLeft / track.clientWidth);
    setActiveIndex(current);
  };

  const scrollToSlide = (index) => {
    const track = trackRef.current;
    if (!track) return;
    track.scrollTo({
      left: index * track.clientWidth,
      behavior: reduceMotion ? "auto" : "smooth",
    });
  };

  return (
    <FrontendLayout
      className="min-h-0 bg-transparent font-sans"
      style={{
        background:
          'url("/images/food-outline-pattern.png") left top / clamp(230px, 26vw, 300px) repeat #eef3f6',
      }}
    >
      <section
        id="about"
        className="scroll-mt-20 pb-12"
        aria-labelledby="why-choose-heading"
      >
        <div className="border-b border-brand/30 py-8">
          <h2
            id="why-choose-heading"
            className="font-sans text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl"
          >
            Why Choose Elite Non-Veg?
          </h2>
        </div>

        <div className="mt-8 grid grid-cols-1 items-stretch gap-4 min-[981px]:grid-cols-[minmax(0,1.55fr)_minmax(300px,0.8fr)] min-[981px]:gap-5">
          {/* Quality panel */}
          <div className="flex flex-col rounded-3xl border border-[#ebe6e3] bg-white p-[clamp(1.25rem,3vw,2.4rem)] shadow-[0_16px_45px_rgba(43,27,24,0.07)]">
            <span className="mb-2 block font-sans text-xs font-bold tracking-wider text-brand uppercase">
              Freshness you can trust
            </span>
            <p className="mb-6 max-w-[700px] font-sans text-sm leading-relaxed text-muted-foreground">
              We prepare fresh cuts to order and keep them chilled from
              preparation to your doorstep.
            </p>

            <div className="grid flex-1 grid-cols-1 items-stretch gap-4 min-[650px]:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] min-[650px]:gap-6">
              <ul className="m-0 grid list-none rounded-[18px] border border-[#f0e8e5] bg-[#fcf9f8] px-3.5 py-1">
                {QUALITY_POINTS.map((point) => {
                  const Icon = point.icon;
                  return (
                    <li
                      key={point.title}
                      className={cn(
                        "group/point flex items-center gap-2.5 border-t border-[#efe6e2] py-2.5 first:border-t-0",
                        "transition-colors duration-[180ms] hover:bg-[#fff0ef]",
                        "motion-reduce:transition-none",
                      )}
                    >
                      <span
                        className={cn(
                          "grid size-8 shrink-0 place-items-center rounded-lg bg-[#fae9e9] text-brand transition-colors duration-[180ms]",
                          "group-hover/point:bg-brand group-hover/point:text-white",
                          "motion-reduce:transition-none",
                        )}
                      >
                        <Icon size={14} aria-hidden="true" />
                      </span>
                      <div className="min-w-0 font-sans">
                        <strong
                          className={cn(
                            "block text-sm font-semibold leading-snug text-foreground transition-colors duration-[180ms]",
                            "group-hover/point:text-[#922330]",
                            "motion-reduce:transition-none",
                          )}
                        >
                          {point.title}
                        </strong>
                        {point.detail ? (
                          <span className="mt-0.5 block text-xs leading-relaxed text-muted-foreground">
                            {point.detail}
                          </span>
                        ) : null}
                      </div>
                    </li>
                  );
                })}
              </ul>

              {/* Gallery */}
              <div
                className="grid min-w-0 grid-rows-[1fr_auto] gap-1.5"
                role="region"
                aria-label="Product categories"
                aria-roledescription="carousel"
              >
                <div
                  id="quality-slides"
                  ref={trackRef}
                  tabIndex={0}
                  role="group"
                  aria-label="Swipe or use the arrow keys to browse"
                  onScroll={handleScroll}
                  className={cn(
                    "flex overflow-x-auto overflow-y-hidden rounded-[18px] border border-[#f1d4d6] overscroll-x-contain snap-x snap-mandatory [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand",
                    reduceMotion ? "scroll-auto" : "scroll-smooth",
                  )}
                >
                  {QUALITY_SLIDES.map((slide) => (
                    <QualitySlide key={slide.id} slide={slide} />
                  ))}
                </div>

                <div
                  className="flex justify-center gap-0.5"
                  role="group"
                  aria-label="Choose a category photo"
                >
                  {QUALITY_SLIDES.map((slide, index) => (
                    <button
                      key={slide.id}
                      type="button"
                      aria-controls="quality-slides"
                      aria-label={`Show ${slide.label}`}
                      aria-current={activeIndex === index ? "true" : "false"}
                      onClick={() => scrollToSlide(index)}
                      className={cn(
                        "grid h-7 w-6 cursor-pointer place-items-center border-0 bg-transparent p-0 text-[#9c8983] focus-visible:rounded-md focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand",
                        activeIndex === index && "text-brand",
                      )}
                    >
                      <span
                        aria-hidden="true"
                        className={cn(
                          "block h-1.5 rounded-[10px] bg-current transition-[width] duration-200",
                          activeIndex === index ? "w-[18px]" : "w-1.5",
                        )}
                      />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Order / delivery aside */}
          <aside
            className="grid grid-cols-1 gap-4 max-[980px]:min-[761px]:grid-cols-3 min-[981px]:grid-cols-1"
            aria-label="Ordering and delivery information"
          >
            {/* Track order */}
            <article
              className={cn(
                "group flex flex-col items-start rounded-[20px] border border-[rgba(15,55,91,0.1)] bg-white p-5 shadow-[0_14px_32px_rgba(15,55,91,0.08)]",
                "transition-[transform,border-color,box-shadow] duration-200",
                "hover:translate-x-1 hover:border-[#e6b5ba] hover:shadow-[0_14px_32px_rgba(153,28,44,0.16)]",
                "motion-reduce:transition-none motion-reduce:hover:translate-x-0",
              )}
            >
              <div className="grid w-full grid-cols-[minmax(0,1fr)_clamp(48px,6vw,76px)] items-center gap-2.5">
                <div className="font-sans">
                  <span className="mb-2.5 grid size-10 place-items-center rounded-xl bg-brand text-white transition-colors duration-200 group-hover:bg-[#891b2a]">
                    <FaLocationCrosshairs size={18} aria-hidden="true" />
                  </span>
                  <span className="block text-xs font-bold tracking-wider text-brand uppercase">
                    Order updates
                  </span>
                  <h3 className="mt-1.5 mb-2 text-[1.23rem] font-extrabold text-[#0f375b]">
                    Track your order
                  </h3>
                  <p className="m-0 text-sm leading-relaxed text-muted-foreground">
                    Visit your Elite Non-Veg account to view your orders and
                    check their status.
                  </p>
                </div>
                <img
                  src="/images/order-tracking-map.png"
                  alt=""
                  width={188}
                  height={265}
                  loading="lazy"
                  decoding="async"
                  className="block w-full rounded-lg"
                />
              </div>
              <Link
                to="/profile"
                className="mt-auto inline-flex items-center gap-2 pt-4 font-sans text-sm font-semibold text-brand transition-colors hover:text-[#0f375b] focus-visible:rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
              >
                Check order status
                <FaArrowUpRightFromSquare size={12} aria-hidden="true" />
              </Link>
            </article>

            {/* Seafood slots */}
            <article
              className={cn(
                "group flex flex-col items-start rounded-[20px] border-0 bg-linear-to-br from-[#0f375b] to-[#174d75] p-5 text-white shadow-[0_16px_34px_rgba(15,55,91,0.2)]",
                "transition-[transform,border-color,box-shadow] duration-200",
                "hover:translate-x-1",
                "motion-reduce:transition-none motion-reduce:hover:translate-x-0",
              )}
            >
              <span className="mb-2.5 grid size-10 place-items-center rounded-xl bg-white text-[#0f375b] transition-colors duration-200 group-hover:bg-[#fff1f2] group-hover:text-brand">
                <FaClock size={18} aria-hidden="true" />
              </span>
              <span className="block font-sans text-xs font-bold tracking-wider text-white uppercase transition-colors group-hover:text-brand">
                Seafood pre-booking
              </span>
              <h3 className="mt-1.5 mb-2 font-sans text-[1.23rem] font-extrabold text-white">
                Two seafood delivery slots
              </h3>
              <p className="m-0 font-sans text-sm leading-relaxed text-white/85">
                Pre-book fish, prawns, crab and other seafood for one of these
                slots.
              </p>
              <ul className="mt-3 grid w-full list-none gap-1.5 p-0 font-sans text-sm">
                <li className="flex flex-wrap justify-between gap-x-2.5 gap-y-1 border-t border-white/25 pt-1.5">
                  <strong className="font-semibold">Morning</strong>
                  <span>7:00 AM – 12:00 PM</span>
                </li>
                <li className="flex flex-wrap justify-between gap-x-2.5 gap-y-1 border-t border-white/25 pt-1.5">
                  <strong className="font-semibold">Evening</strong>
                  <span>5:00 PM – 9:00 PM</span>
                </li>
              </ul>
            </article>

            {/* Same-day delivery */}
            <article
              className={cn(
                "group flex flex-col items-start rounded-[20px] border border-[rgba(15,55,91,0.1)] bg-white p-5 shadow-[0_14px_32px_rgba(15,55,91,0.08)]",
                "transition-[transform,border-color,box-shadow] duration-200",
                "hover:translate-x-1 hover:border-[#e6b5ba] hover:shadow-[0_14px_32px_rgba(153,28,44,0.16)]",
                "motion-reduce:transition-none motion-reduce:hover:translate-x-0",
              )}
            >
              <span className="mb-2.5 grid size-10 place-items-center rounded-xl bg-brand text-white transition-colors duration-200 group-hover:bg-[#891b2a]">
                <FaMotorcycle size={18} aria-hidden="true" />
              </span>
              <span className="block font-sans text-xs font-bold tracking-wider text-brand uppercase">
                All other products
              </span>
              <h3 className="mt-1.5 mb-2 font-sans text-[1.23rem] font-extrabold text-[#0f375b]">
                Same-day delivery
              </h3>
              <p className="m-0 font-sans text-sm leading-relaxed text-muted-foreground">
                Get your order at your Hyderabad doorstep within{" "}
                <strong className="font-semibold text-muted-foreground">
                  180 minutes (3 hours)
                </strong>{" "}
                of placing it.
              </p>
            </article>
          </aside>
        </div>
      </section>
    </FrontendLayout>
  );
}
