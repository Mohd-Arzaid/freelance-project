import { useRef } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import {
  FaArrowLeft,
  FaArrowRight,
  FaCartShopping,
} from "react-icons/fa6";

import FrontendLayout from "@/pages/FrontendLayout";
import { useCartStore } from "@/store/cart.store";
import { cn } from "@/lib/utils";

const SHOWCASE_ITEMS = [
  {
    id: "showcase-chicken-tikka",
    slug: "chicken-tikka",
    name: "Chicken Tikka",
    description: "Chicken pieces in a spiced tikka marinade.",
    category: "starters",
    price: null,
    image: "/images/showcase-chicken-tikka.jpg",
  },
  {
    id: "showcase-chicken-pickle",
    slug: "chicken-pickle",
    name: "Chicken Pickle",
    description: "Chicken pieces in a chilli pickle.",
    category: "pickles",
    price: null,
    image: "/images/showcase-chicken-pickle.jpg",
  },
  {
    id: "showcase-crispy-chicken-tenders",
    slug: "crispy-chicken-tenders",
    name: "Crispy Chicken Tenders",
    description: "Chicken tenders with a crunchy coating.",
    category: "starters",
    price: 160,
    image: "/images/showcase-crispy-chicken-tenders.jpg",
  },
  {
    id: "showcase-hyderabadi-boneless-mutton-pickle",
    slug: "hyderabadi-boneless-mutton-pickle",
    name: "Hyderabadi Boneless Mutton Pickle",
    description: "Boneless mutton in a Hyderabadi pickle.",
    category: "pickles",
    price: 390,
    image: "/images/showcase-hyderabadi-boneless-mutton-pickle.jpg",
  },
  {
    id: "showcase-malai-chicken-tikka",
    slug: "malai-chicken-tikka",
    name: "Malai Chicken Tikka",
    description: "Chicken in a creamy malai marinade.",
    category: "starters",
    price: null,
    image: "/images/showcase-malai-chicken-tikka.jpg",
  },
  {
    id: "showcase-prawn-pickle",
    slug: "prawn-pickle",
    name: "Prawn Pickle",
    description: "Prawns in a spiced pickle.",
    category: "pickles",
    price: null,
    image: "/images/showcase-prawn-pickle.jpg",
  },
  {
    id: "showcase-hariyali-chicken-tikka",
    slug: "hariyali-chicken-tikka",
    name: "Hariyali Chicken Tikka",
    description: "Chicken coated in a green herb marinade.",
    category: "starters",
    price: null,
    image: "/images/showcase-hariyali-chicken-tikka.jpg",
  },
  {
    id: "showcase-fish-pickle",
    slug: "fish-pickle",
    name: "Fish Pickle",
    description: "Fish pieces in a chilli pickle.",
    category: "pickles",
    price: null,
    image: "/images/showcase-fish-pickle.jpg",
  },
];

function PriceLabel({ price, className, onOverlay = false }) {
  if (price == null) {
    return (
      <span
        className={cn(
          "mt-2 block text-sm font-semibold",
          onOverlay ? "text-white" : "text-brand",
          className,
        )}
      >
        Price unavailable
      </span>
    );
  }

  return (
    <span
      className={cn(
        "mt-2 inline-flex text-lg font-extrabold leading-tight",
        onOverlay ? "text-white" : "text-brand",
        className,
      )}
    >
      ₹{price}
    </span>
  );
}

function SellerShowcaseCard({ item }) {
  const addItem = useCartStore((state) => state.addItem);
  const hasPrice = item.price != null;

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
    <article
      data-seller-card
      className={cn(
        "group relative flex min-h-[320px] flex-[0_0_86%] snap-start flex-col overflow-hidden rounded-[11px] border border-[#f1d4d6] bg-white shadow-[0_8px_22px_rgba(46,61,33,0.08)] transition-[border-color,box-shadow] duration-300",
        "sm:flex-[0_0_calc((100%-1.25rem)/2)]",
        "lg:flex-[0_0_calc((100%-4.5rem)/4)]",
        "hover:border-[#f3263d] hover:shadow-[0_12px_28px_rgba(15,55,91,0.15)]",
        "focus-within:border-[#f3263d] focus-within:shadow-[0_12px_28px_rgba(15,55,91,0.15)]",
      )}
    >
      {/* Product link hit area */}
      <Link
        to={
          hasPrice
            ? `/products/${item.slug}`
            : `/products?category=${encodeURIComponent(item.category)}`
        }
        className="absolute inset-0 z-[2]"
        aria-label={item.name}
      />

      {/* Photo */}
      <div
        className={cn(
          "absolute inset-x-0 top-0 z-0 h-[clamp(155px,18vw,255px)] overflow-hidden bg-[#dfe5d7] transition-[height] duration-[350ms] ease-out",
          "group-hover:h-full group-focus-within:h-full",
          "[@media(hover:none)]:h-full",
          "motion-reduce:transition-none",
        )}
      >
        <img
          src={item.image}
          alt={item.name}
          loading="lazy"
          className={cn(
            "block size-full object-cover transition-transform duration-[450ms] ease-out",
            "group-hover:scale-[1.045] group-focus-within:scale-[1.045]",
            "motion-reduce:transition-none motion-reduce:group-hover:scale-100 motion-reduce:group-focus-within:scale-100",
          )}
        />
      </div>

      {/* Idle info */}
      <div
        className={cn(
          "relative z-[1] mt-[clamp(155px,18vw,255px)] flex min-h-[125px] flex-1 flex-col items-center bg-white px-4 pb-5 pt-4 text-center transition-opacity duration-200",
          "group-hover:opacity-0 group-focus-within:opacity-0",
          "[@media(hover:none)]:opacity-0",
          "motion-reduce:transition-none",
        )}
      >
        <h3 className="mb-2 text-lg font-extrabold leading-tight text-[#202020] sm:text-xl">
          {item.name}
        </h3>
        <p className="mx-auto max-w-[250px] text-sm leading-relaxed text-[#777]">
          {item.description}
        </p>
        <PriceLabel price={item.price} />
      </div>

      {/* Overlay */}
      <div
        className={cn(
          "pointer-events-none absolute inset-0 z-[3] flex items-end justify-between gap-2.5 bg-linear-to-b from-transparent from-[28%] to-[rgba(12,25,34,0.87)] px-[1.15rem] py-5 text-white opacity-0 transition-opacity duration-[250ms]",
          "group-hover:opacity-100 group-focus-within:opacity-100",
          "[@media(hover:none)]:opacity-100",
          "motion-reduce:transition-none",
        )}
      >
        <div className="min-w-0">
          <span className="block text-lg font-extrabold leading-tight" aria-hidden="true">
            {item.name}
          </span>
          <PriceLabel price={item.price} onOverlay className="mt-1" />
        </div>

        {hasPrice ? (
          <button
            type="button"
            onClick={handleAddToCart}
            aria-label={`Add ${item.name} to cart`}
            className={cn(
              "relative z-[4] grid size-[46px] shrink-0 cursor-pointer place-items-center rounded-lg bg-white text-[#333] transition",
              "pointer-events-none group-hover:pointer-events-auto group-focus-within:pointer-events-auto",
              "[@media(hover:none)]:pointer-events-auto",
              "hover:-translate-y-0.5 hover:text-brand",
              "focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-white",
              "motion-reduce:hover:translate-y-0",
            )}
          >
            <FaCartShopping size={18} aria-hidden="true" />
          </button>
        ) : (
          <Link
            to={`/products?category=${encodeURIComponent(item.category)}`}
            aria-label={`Browse ${item.category}`}
            className={cn(
              "relative z-[4] grid size-[46px] shrink-0 place-items-center rounded-lg bg-white text-[#333] transition",
              "pointer-events-none group-hover:pointer-events-auto group-focus-within:pointer-events-auto",
              "[@media(hover:none)]:pointer-events-auto",
              "hover:-translate-y-0.5 hover:text-brand",
              "focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-white",
              "motion-reduce:hover:translate-y-0",
            )}
          >
            <FaCartShopping size={18} aria-hidden="true" />
          </Link>
        )}
      </div>
    </article>
  );
}

export default function SellerShowcaseSection() {
  const trackRef = useRef(null);

  const scrollCarousel = (direction) => {
    const row = trackRef.current;
    if (!row) return;

    const end = row.scrollWidth - row.clientWidth;
    if (end <= 1) return;

    const firstCard = row.querySelector("[data-seller-card]");
    if (!firstCard) return;

    const styles = getComputedStyle(row);
    const gap =
      Number.parseFloat(styles.columnGap || styles.gap) || 0;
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
          'url("/images/food-outline-pattern.png") left top / clamp(230px, 26vw, 300px) repeat #fff',
      }}
    >
      <section
        id="ready-to-cook-pickles"
        className="scroll-mt-20 pb-12"
        aria-labelledby="seller-showcase-title"
      >
        <div className="flex flex-col gap-3 border-b border-brand/30 py-8 sm:flex-row sm:items-center sm:justify-between">
          <h2
            id="seller-showcase-title"
            className="font-sans text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl"
          >
            Ready-to-Cook{" "}
            <span className="px-1 text-brand" aria-hidden="true">
              |
            </span>{" "}
            Homemade Pickles
          </h2>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => scrollCarousel(-1)}
              aria-label="Previous product"
              aria-controls="seller-showcase-slides"
              className="grid size-10.5 cursor-pointer place-items-center rounded-full border border-brand bg-white text-brand transition hover:bg-brand hover:text-white hover:shadow-[0_4px_12px_rgba(211,35,35,0.25)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
            >
              <FaArrowLeft size={13} aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => scrollCarousel(1)}
              aria-label="Next product"
              aria-controls="seller-showcase-slides"
              className="grid size-10.5 cursor-pointer place-items-center rounded-full border border-brand bg-white text-brand transition hover:bg-brand hover:text-white hover:shadow-[0_4px_12px_rgba(211,35,35,0.25)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
            >
              <FaArrowRight size={13} aria-hidden="true" />
            </button>
          </div>
        </div>

        <div
          id="seller-showcase-slides"
          ref={trackRef}
          tabIndex={0}
          role="group"
          aria-label="Ready-to-cook and homemade pickle products"
          className="mt-8 flex gap-5 overflow-x-auto overflow-y-hidden overscroll-x-contain scroll-smooth snap-x snap-mandatory [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {SHOWCASE_ITEMS.map((item) => (
            <SellerShowcaseCard key={item.id} item={item} />
          ))}
        </div>
      </section>
    </FrontendLayout>
  );
}
