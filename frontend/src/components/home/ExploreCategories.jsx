import { Link } from "react-router-dom";

import SectionHeader from "@/components/ui/section-header";
import FrontendLayout from "@/pages/FrontendLayout";

export default function ExploreCategories({ categories, isLoading }) {
  return (
    <FrontendLayout
      className="min-h-0 bg-transparent"
      style={{
        background:
          'url("/images/food-outline-pattern.png") left top / clamp(230px, 26vw, 300px) repeat #fff',
      }}
    >
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <section id="explore-categories" className="scroll-mt-20">
          <SectionHeader
            title="Explore categories"
            subTitle="Browse by type, then shop the full product list."
          />

          <div className="my-10">
            {isLoading ? (
              <p className="py-8 text-center text-sm text-muted-foreground">
                Loading categories...
              </p>
            ) : (
              <div className="grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-6">
                {categories.map((category) => (
                  <Link
                    key={category.slug}
                    to={`/products?category=${encodeURIComponent(category.slug)}`}
                    className="group flex flex-col items-center gap-3 text-center"
                  >
                    <span className="flex size-24 items-center justify-center overflow-hidden rounded-full border border-border bg-surface transition group-hover:border-primary sm:size-28">
                      {category.image ? (
                        <img
                          src={category.image}
                          alt={category.name}
                          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                        />
                      ) : (
                        <span className="px-2 text-xs font-medium text-muted-foreground">
                          {category.name}
                        </span>
                      )}
                    </span>
                    <span className="text-sm font-medium text-foreground">
                      {category.name}
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </section>
      </div>
    </FrontendLayout>
  );
}
