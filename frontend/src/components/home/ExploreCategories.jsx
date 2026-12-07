import { Link } from "react-router-dom";
import { FaMotorcycle } from "react-icons/fa6";

import FrontendLayout from "@/pages/FrontendLayout";

const EXPLORE_CATEGORIES = [
  {
    name: "Prawns",
    slug: "prawns",
    image: "/images/explore-prawns.jpg",
  },
  {
    name: "Crabs",
    slug: "crabs",
    image: "/images/explore-crabs.jpg",
  },
  {
    name: "Chicken",
    slug: "chicken",
    image: "/images/explore-chicken.jpg",
  },
  {
    name: "Mutton",
    slug: "mutton",
    image: "/images/explore-mutton.jpg",
  },
  {
    name: "Sea Food",
    slug: "seafood",
    image: "/images/explore-sea-food.jpg",
  },
  {
    name: "Fresh Water Fish",
    slug: "fish",
    image: "/images/explore-fresh-water-fish.jpg",
  },
  {
    name: "Ready to Cook",
    slug: "starters",
    image: "/images/explore-ready-to-cook.jpg",
  },
  {
    name: "Ready to Fry",
    slug: "starters",
    image: "/images/explore-ready-to-fry.jpg",
  },
  {
    name: "Combos",
    slug: "combos",
    image:
      "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=300&q=80",
  },
  {
    name: "Eggs",
    slug: "eggs",
    image:
      "https://images.unsplash.com/photo-1582722872445-44dc5f7e3c8f?auto=format&fit=crop&w=300&q=80",
  },
  {
    name: "Pickles",
    slug: "pickles",
    image: "/images/explore-pickles.jpg",
  },
];

export default function ExploreCategories() {
  return (
    <FrontendLayout
      className="min-h-0 bg-transparent"
      style={{
        background:
          'url("/images/food-outline-pattern.png") left top / clamp(230px, 26vw, 300px) repeat #fff',
      }}
    >
      <section id="explore-categories" className="scroll-mt-20">
        <div className="flex flex-col gap-3 border-b border-border py-8 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
            Explore categories
          </h2>
          <span className="inline-flex items-center gap-2 text-base font-semibold text-brand sm:text-lg">
            <FaMotorcycle size={22} aria-hidden="true" />
            <span>Hyderabad doorstep delivery</span>
          </span>
        </div>

        <div className="my-10">
          <div className="grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-6">
            {EXPLORE_CATEGORIES.map((category) => (
              <Link
                key={`${category.slug}-${category.name}`}
                to={`/products?category=${encodeURIComponent(category.slug)}`}
                className="group flex flex-col items-center gap-3 text-center"
              >
                <span className="flex size-24 items-center justify-center overflow-hidden rounded-full border border-border bg-surface transition group-hover:border-primary sm:size-28">
                  <img
                    src={category.image}
                    alt={category.name}
                    className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                  />
                </span>
                <span className="text-sm font-medium text-foreground">
                  {category.name}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </FrontendLayout>
  );
}
