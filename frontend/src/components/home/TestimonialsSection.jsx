import { useCallback, useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import {
  FaDrumstickBite,
  FaFish,
  FaMotorcycle,
  FaPepperHot,
  FaShrimp,
  FaUtensils,
} from "react-icons/fa6";

import { cn } from "@/lib/utils";

const PORTRAIT = "clamp(100px,9vw,120px)";

const TESTIMONIALS = [
  {
    id: "mirza",
    name: "Mirza Baig",
    location: "Jubilee Hills, Hyderabad",
    avatar:
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=240&q=80",
    quote:
      "The mutton biryani cuts are exceptionally tender. Zero blood residue, completely fresh and the curry came out heavenly!",
  },
  {
    id: "sunitha",
    name: "Sunitha Reddy",
    location: "Gachibowli, Hyderabad",
    avatar:
      "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=240&q=80",
    quote:
      "We ordered 5kg Seer fish and Jumbo Prawns for our family gathering. Cleaned, sliced and packed in ice cold vacuum bags. Outstanding!",
  },
  {
    id: "farhan",
    name: "Farhan Ahmed",
    location: "Banjara Hills, Hyderabad",
    avatar:
      "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=240&q=80",
    quote:
      "The pre-order next-day 8am delivery is like clockwork. Fresh country chicken and farm eggs right before Sunday breakfast.",
  },
  {
    id: "curry-cut",
    name: "Chicken Curry Cut",
    Icon: FaDrumstickBite,
    quote:
      "The chicken was cut into even pieces for curry, so everything cooked at the same pace.",
  },
  {
    id: "seafood-prebook",
    name: "Seafood Pre-booking",
    Icon: FaFish,
    quote:
      "Booking the morning slot made it easy to plan lunch. The fish was cleaned and sliced for frying.",
  },
  {
    id: "prawns",
    name: "Cleaned Prawns",
    Icon: FaShrimp,
    quote:
      "The cleaned prawns went straight into the pan. That saved me time when I was making dinner.",
  },
  {
    id: "tikka",
    name: "Ready-to-Cook Tikka",
    Icon: FaPepperHot,
    quote:
      "The marinated tikka made a quick weeknight dinner. I could cook it without mixing a marinade first.",
  },
  {
    id: "pickle",
    name: "Chicken Pickle",
    Icon: FaUtensils,
    quote: "The pickle had a good level of heat and went well with plain rice and curd.",
  },
  {
    id: "same-day",
    name: "Same-Day Delivery",
    Icon: FaMotorcycle,
    quote:
      "I ordered chicken in the afternoon and had it in time to cook dinner that evening.",
  },
];

function getVisibleCount() {
  if (typeof window === "undefined") return 3;
  if (window.matchMedia("(max-width: 640px)").matches) return 1;
  if (window.matchMedia("(max-width: 980px)").matches) return 2;
  return 3;
}

function TestimonialCard({ item, reduceMotion }) {
  const Icon = item.Icon;

  return (
    <motion.article
      data-testi-card
      className={cn(
        "group relative isolate flex min-w-0 snap-start flex-col gap-4 rounded-[24px_24px_24px_8px] border border-[#224d6c] bg-linear-to-br from-[#174d75] to-[#0c395a] pt-[1.1rem] px-[clamp(1.15rem,2vw,1.6rem)] pb-6 text-white shadow-[0_14px_28px_rgba(12,57,90,0.22)]",
        "flex-[0_0_100%] md:flex-[0_0_calc((100%-1.5rem)/2)] lg:flex-[0_0_calc((100%-5rem)/3)]",
      )}
      whileHover={
        reduceMotion
          ? undefined
          : {
              y: -3,
              boxShadow: "0 17px 30px rgba(12,57,90,0.3)",
            }
      }
      transition={
        reduceMotion
          ? { duration: 0 }
          : { type: "spring", stiffness: 380, damping: 28, mass: 0.6 }
      }
    >
      {/* Red L-frame accent (Elite testi-card::before) */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -top-[0.65rem] -right-[0.65rem] bottom-4 left-[calc(clamp(100px,9vw,120px)/2)] -z-10 rounded-tr-[32px] border-t-2 border-r-2 border-brand"
      />

      {/* Avatar is card-relative (Elite .testi-card), not user-relative */}
      {item.avatar ? (
        <img
          src={item.avatar}
          alt=""
          width={120}
          height={120}
          loading="lazy"
          className="absolute left-[0.85rem] z-[1] rounded-full border-[3px] border-brand object-cover bg-[#0c395a] shadow-[0_6px_15px_rgba(0,0,0,0.28)]"
          style={{
            top: `calc(${PORTRAIT} / -2.4)`,
            width: PORTRAIT,
            height: PORTRAIT,
          }}
        />
      ) : (
        <span
          aria-hidden="true"
          className="absolute left-[0.85rem] z-[1] grid place-items-center rounded-full border-[3px] border-brand bg-[#f9e7e9] text-[clamp(1.9rem,3vw,2.5rem)] text-[#ac202d] shadow-[0_6px_15px_rgba(0,0,0,0.28)]"
          style={{
            top: `calc(${PORTRAIT} / -2.4)`,
            width: PORTRAIT,
            height: PORTRAIT,
          }}
        >
          {Icon ? <Icon /> : null}
        </span>
      )}

      <div
        className="font-sans"
        style={{
          minHeight: `calc(${PORTRAIT} / 2)`,
          paddingInlineStart: `calc(${PORTRAIT} - 0.2rem)`,
        }}
      >
        <div className="relative z-10">
          <strong className="block text-[clamp(1.05rem,1.6vw,1.25rem)] font-semibold leading-tight text-white">
            {item.name}
          </strong>
          {item.location ? (
            <span className="mt-0.5 block text-[0.78rem] text-[#dce9f2]">
              {item.location}
            </span>
          ) : null}
          <div
            className="mt-1 text-[0.9rem] tracking-[0.12em] text-[#ffd700]"
            role="img"
            aria-label="5 out of 5 stars"
          >
            ★★★★★
          </div>
        </div>
      </div>

      <blockquote className="m-0 flex items-start gap-[0.55rem] border-t border-white/20 pt-4 font-sans text-[0.92rem] leading-relaxed text-[#f4f2ee]">
        <span
          aria-hidden="true"
          className="shrink-0 pt-0.5 text-[2.6rem] leading-none font-bold text-[#ffd700]"
        >
          “
        </span>
        <p className="m-0">{item.quote}</p>
      </blockquote>
    </motion.article>
  );
}

export default function TestimonialsSection() {
  const trackRef = useRef(null);
  const reduceMotion = useReducedMotion();
  const [pageOffsets, setPageOffsets] = useState([0]);
  const [activePage, setActivePage] = useState(0);

  const updatePages = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;

    const cards = [...track.querySelectorAll("[data-testi-card]")];
    if (!cards.length) return;

    const visible = getVisibleCount();
    const end = track.scrollWidth - track.clientWidth;
    const firstLeft = cards[0].offsetLeft;
    const count = Math.ceil(cards.length / visible);

    const offsets = Array.from({ length: count }, (_, index) => {
      const card = cards[Math.min(index * visible, cards.length - 1)];
      return Math.min(end, Math.max(0, card.offsetLeft - firstLeft));
    });

    setPageOffsets(offsets.length ? offsets : [0]);
    setActivePage((current) => Math.min(current, Math.max(0, offsets.length - 1)));
  }, []);

  const updateActiveFromScroll = useCallback(() => {
    const track = trackRef.current;
    if (!track || !pageOffsets.length) return;

    let current = 0;
    pageOffsets.forEach((offset, index) => {
      if (
        Math.abs(track.scrollLeft - offset) <
        Math.abs(track.scrollLeft - pageOffsets[current])
      ) {
        current = index;
      }
    });
    setActivePage(current);
  }, [pageOffsets]);

  useEffect(() => {
    updatePages();
    window.addEventListener("resize", updatePages);
    return () => window.removeEventListener("resize", updatePages);
  }, [updatePages]);

  const scrollToPage = (index) => {
    const track = trackRef.current;
    if (!track) return;
    track.scrollTo({
      left: pageOffsets[index] ?? 0,
      behavior: reduceMotion ? "auto" : "smooth",
    });
  };

  return (
    <section
      id="testimonials"
      className="relative isolate w-full scroll-mt-20 overflow-hidden pb-12 font-sans"
      style={{
        background:
          'url("/images/food-outline-pattern.png") left top / clamp(230px, 26vw, 300px) repeat #fff',
      }}
      aria-labelledby="testimonials-title"
    >
      {/* Elite full-bleed red ellipse wash */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-[58%] w-full bg-brand"
        style={{ clipPath: "ellipse(83% 88% at 68% 100%)" }}
      />

      <div className="relative mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="border-b border-brand/30 py-8">
          <h2
            id="testimonials-title"
            className="font-sans text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl"
          >
            Customer Testimonials
          </h2>
        </div>

        <div
          id="testimonial-slides"
          ref={trackRef}
          tabIndex={0}
          role="group"
          aria-label="Sample testimonial cards"
          onScroll={updateActiveFromScroll}
          className={cn(
            "mt-8 flex gap-5 overflow-x-auto overflow-y-visible overscroll-x-contain pt-[3.55rem] px-[0.85rem] pb-[1.4rem] scroll-px-[0.85rem] snap-x snap-mandatory [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0c395a] md:gap-6 lg:gap-10",
            reduceMotion ? "scroll-auto" : "scroll-smooth",
          )}
        >
          {TESTIMONIALS.map((item) => (
            <TestimonialCard
              key={item.id}
              item={item}
              reduceMotion={reduceMotion}
            />
          ))}
        </div>

        <div
          className="mt-1 flex justify-center gap-0.5"
          role="group"
          aria-label="Testimonial pages"
        >
          {pageOffsets.map((_, index) => (
            <button
              key={`testi-page-${index}`}
              type="button"
              aria-label={`Show testimonial page ${index + 1}`}
              aria-controls="testimonial-slides"
              aria-current={activePage === index ? "true" : "false"}
              onClick={() => scrollToPage(index)}
              className="grid h-7 w-[26px] cursor-pointer place-items-center rounded-md border-0 bg-transparent p-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <span
                aria-hidden="true"
                className={cn(
                  "block rounded-full border border-white transition-[width,background-color] duration-[240ms]",
                  activePage === index
                    ? "h-2 w-[17px] rounded-[10px] bg-white"
                    : "size-2 bg-transparent",
                )}
              />
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
