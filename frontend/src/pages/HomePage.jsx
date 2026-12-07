import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";

import HeroSection from "@/components/home/HeroSection";
import SectionHeader from "@/components/ui/section-header";
import { getActiveCategories } from "@/api-services/category.service";

// Static fallback — same seeded slugs + local images if API fails
const FALLBACK_CATEGORIES = [
  { name: "Chicken", slug: "chicken", image: "/images/category-hen.png" },
  { name: "Mutton", slug: "mutton", image: "/images/category-goat.png" },
  { name: "Seafood", slug: "seafood", image: "/images/category-seafood.png" },
  {
    name: "Fish",
    slug: "fish",
    image: "/images/explore-fresh-water-fish.jpg",
  },
  {
    name: "Ready-to-Cook",
    slug: "ready-to-cook",
    image: "/images/explore-ready-to-cook.jpg",
  },
  { name: "Pickles", slug: "pickles", image: "/images/explore-pickles.jpg" },
];

const getApiErrorMessage = (error, fallback) =>
  error.response?.data?.errors?.[0] ||
  error.response?.data?.message ||
  error.message ||
  fallback;

export default function HomePage() {
  const [categories, setCategories] = useState([]);
  const [isLoadingCategories, setIsLoadingCategories] = useState(true);

  const scrollToCategories = () => {
    document
      .getElementById("explore-categories")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  useEffect(() => {
    const loadCategories = async () => {
      setIsLoadingCategories(true);

      try {
        const response = await getActiveCategories();
        const rows = response?.data || [];

        if (rows.length > 0) {
          setCategories(
            rows.map((category) => ({
              name: category.name,
              slug: category.slug,
              image: category.image || "",
            })),
          );
        } else {
          setCategories(FALLBACK_CATEGORIES);
        }
      } catch (error) {
        console.error(
          "GET ACTIVE CATEGORIES API ERROR............",
          error.response?.data || error.message,
        );
        toast.error(getApiErrorMessage(error, "Failed to load categories."));
        setCategories(FALLBACK_CATEGORIES);
      } finally {
        setIsLoadingCategories(false);
      }
    };

    loadCategories();
  }, []);

  return (
    <div className="w-full">
      {/* Hero */}
      <HeroSection onBrowseCategories={scrollToCategories} />

      {/* Explore */}
      <section id="explore-categories" className="scroll-mt-20">
        <SectionHeader
          title="Explore categories"
          subTitle="Browse by type, then shop the full product list."
        />

        <div className="my-10">
          {isLoadingCategories ? (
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
  );
}
