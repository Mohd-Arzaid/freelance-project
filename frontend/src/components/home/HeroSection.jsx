import { FaShoppingCart } from "react-icons/fa";

export default function HeroSection({ onBrowseCategories }) {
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
          <h1 className="mt-6 text-base font-bold italic leading-snug text-neutral-800 sm:text-lg lg:text-xl">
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
              className="inline-flex h-auto w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-brand px-8 py-4 text-base font-semibold tracking-wide text-brand-foreground uppercase shadow-[0_8px_20px_rgba(211,35,35,0.35)] transition hover:-translate-y-0.5 hover:bg-brand-hover hover:shadow-[0_12px_26px_rgba(211,35,35,0.45)] sm:w-auto"
            >
              <FaShoppingCart size={16} aria-hidden="true" />
              Buy now
            </button>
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
