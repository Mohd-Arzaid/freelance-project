import { useState } from "react";
import { FiChevronLeft, FiChevronRight, FiPackage } from "react-icons/fi";

import { getGallerySlides } from "@/components/product-detail/product-detail-content";
import { cn } from "@/lib/utils";

/**
 * ProductGallery
 * Main image + optional category reference; prev/next only (no Pause).
 */
export default function ProductGallery({ product }) {
  const slides = getGallerySlides(product);
  const [index, setIndex] = useState(0);

  const safeIndex = slides.length ? index % slides.length : 0;
  const active = slides[safeIndex] || null;
  const showControls = slides.length > 1;

  const goPrev = () => {
    if (!slides.length) return;
    setIndex((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const goNext = () => {
    if (!slides.length) return;
    setIndex((prev) => (prev + 1) % slides.length);
  };

  return (
    <div className="min-w-0">
      <figure className="overflow-hidden rounded-2xl bg-[#f4eaeb]">
        <div className="relative aspect-[1.12] w-full">
          {active ? (
            <img
              key={active.src}
              src={active.src}
              alt={product.name}
              className="absolute inset-0 size-full object-cover"
            />
          ) : (
            <span className="absolute inset-0 flex items-center justify-center text-muted-foreground">
              <FiPackage size={48} />
            </span>
          )}
        </div>
        {active?.caption ? (
          <figcaption className="px-3 py-2 text-center text-sm text-[#594950]">
            {active.caption}
          </figcaption>
        ) : null}
      </figure>

      {showControls ? (
        <div className="mt-3 flex items-center justify-end gap-2 max-md:justify-center">
          <button
            type="button"
            onClick={goPrev}
            aria-label="Previous photo"
            className={cn(
              "grid size-10 place-items-center rounded-full border border-[#eddee1] bg-white text-[#b51036]",
              "transition hover:border-[#d32323] hover:bg-[#fff0f2] hover:text-[#d32323]",
            )}
          >
            <FiChevronLeft size={18} />
          </button>

          <span
            className="min-w-12 text-center text-sm font-medium text-[#281c20]"
            aria-live="polite"
          >
            {safeIndex + 1} / {slides.length}
          </span>

          <button
            type="button"
            onClick={goNext}
            aria-label="Next photo"
            className={cn(
              "grid size-10 place-items-center rounded-full border border-[#eddee1] bg-white text-[#b51036]",
              "transition hover:border-[#d32323] hover:bg-[#fff0f2] hover:text-[#d32323]",
            )}
          >
            <FiChevronRight size={18} />
          </button>
        </div>
      ) : null}
    </div>
  );
}
