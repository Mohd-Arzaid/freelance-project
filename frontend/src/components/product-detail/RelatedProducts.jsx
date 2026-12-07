import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { FiChevronLeft, FiChevronRight, FiPackage } from "react-icons/fi";

import { getActiveProducts } from "@/api-services/product.service";
import { getCategorySlug } from "@/components/product-detail/product-detail-content";
import { cn } from "@/lib/utils";

/**
 * RelatedProducts
 * Same-category first carousel with prev/next controls.
 */
export default function RelatedProducts({ product }) {
  const trackRef = useRef(null);
  const [items, setItems] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);

  const categorySlug = getCategorySlug(product);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      setIsLoading(true);
      try {
        const response = await getActiveProducts(
          categorySlug ? { category: categorySlug } : {},
        );
        const list = (response?.data || []).filter(
          (item) => item.id !== product.id,
        );
        if (!cancelled) setItems(list.slice(0, 9));
      } catch (error) {
        console.error(
          "GET RELATED PRODUCTS API ERROR............",
          error.response?.data || error.message,
        );
        if (!cancelled) setItems([]);
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, [categorySlug, product.id]);

  const updateEdges = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    const max = track.scrollWidth - track.clientWidth;
    setCanPrev(track.scrollLeft > 4);
    setCanNext(track.scrollLeft < max - 4);
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return undefined;

    updateEdges();
    track.addEventListener("scroll", updateEdges, { passive: true });
    window.addEventListener("resize", updateEdges);
    return () => {
      track.removeEventListener("scroll", updateEdges);
      window.removeEventListener("resize", updateEdges);
    };
  }, [items, updateEdges]);

  const scrollByCard = (direction) => {
    const track = trackRef.current;
    if (!track) return;
    const card = track.querySelector("[data-related-card]");
    const amount = card
      ? card.getBoundingClientRect().width + 16
      : track.clientWidth * 0.8;
    track.scrollBy({ left: direction * amount, behavior: "smooth" });
  };

  if (isLoading) {
    return (
      <section className="mt-10 py-6" aria-labelledby="relatedTitle">
        <p className="text-sm text-muted-foreground">Loading related products...</p>
      </section>
    );
  }

  if (!items.length) return null;

  return (
    <section className="mt-10 py-6" aria-labelledby="relatedTitle">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2
          id="relatedTitle"
          className="text-xl font-semibold text-[#17364a] sm:text-2xl"
        >
          More Cuts & Meal Favourites
        </h2>
        <div className="flex gap-2">
          <button
            type="button"
            aria-label="Previous products"
            aria-controls="related"
            disabled={!canPrev}
            onClick={() => scrollByCard(-1)}
            className="grid size-10 place-items-center rounded-full border border-[#d32323] text-[#d32323] transition hover:bg-[#d32323] hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
          >
            <FiChevronLeft size={18} />
          </button>
          <button
            type="button"
            aria-label="Next products"
            aria-controls="related"
            disabled={!canNext}
            onClick={() => scrollByCard(1)}
            className="grid size-10 place-items-center rounded-full border border-[#d32323] text-[#d32323] transition hover:bg-[#d32323] hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
          >
            <FiChevronRight size={18} />
          </button>
        </div>
      </div>

      <div
        id="related"
        ref={trackRef}
        tabIndex={0}
        role="region"
        aria-label="Recommended products"
        className="flex gap-4 overflow-x-auto scroll-smooth pb-2 [-ms-overflow-style:none] [scrollbar-width:none] snap-x snap-mandatory [&::-webkit-scrollbar]:hidden"
      >
        {items.map((item) => (
          <Link
            key={item.id}
            data-related-card
            to={`/products/${item.slug}`}
            className={cn(
              "group flex h-full w-[76%] shrink-0 snap-start flex-col overflow-hidden rounded-xl border border-[#eddee1] bg-white transition hover:border-[#d32323]",
              "sm:w-[calc((100%-1rem)/2)] lg:w-[calc((100%-3rem)/4)]",
            )}
          >
            {/* Fixed equal image frame */}
            <div className="aspect-[4/3] w-full shrink-0 overflow-hidden bg-[#f4eaeb]">
              {item.image ? (
                <img
                  src={item.image}
                  alt=""
                  loading="lazy"
                  className="size-full object-cover object-center transition duration-300 group-hover:scale-[1.03]"
                />
              ) : (
                <span className="flex size-full items-center justify-center text-muted-foreground">
                  <FiPackage size={28} />
                </span>
              )}
            </div>
            <div className="flex min-h-[6.5rem] flex-1 flex-col gap-1 p-3">
              <span className="line-clamp-2 min-h-[2.5rem] text-sm font-semibold leading-snug text-[#281c20]">
                {item.name}
              </span>
              <span className="text-base font-bold text-[#d32323]">
                ₹{item.price}
              </span>
              <small className="mt-auto text-xs font-medium text-[#d32323]">
                View product
              </small>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
