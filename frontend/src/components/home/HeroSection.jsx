import { Link } from "react-router-dom";

import Button from "@/components/ui/button";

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
          <span className="inline-flex rounded-full bg-surface px-4 py-2 text-sm font-medium text-muted-foreground">
            ✨ Fresh · Hyderabad
          </span>

          <h1 className="mt-6 text-4xl font-bold leading-tight text-foreground sm:text-5xl lg:text-6xl">
            Premium cuts, delivered fresh to your door
          </h1>

          <p className="mt-6 text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8">
            Chicken, mutton, fish, and seafood — cut after you order, with
            hygienic packing and reliable Hyderabad delivery slots.
          </p>

          <div className="mt-10 flex flex-col gap-4 sm:flex-row sm:justify-center lg:justify-start">
            <Link to="/products">
              <Button
                type="button"
                className="h-auto w-full px-8 py-4 font-semibold sm:w-auto"
              >
                Shop products
              </Button>
            </Link>
            <Button
              type="button"
              variant="outline"
              className="h-auto px-8 py-4 font-semibold"
              onClick={onBrowseCategories}
            >
              Browse categories
            </Button>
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
