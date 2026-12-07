import { useEffect, useState } from "react";
import toast from "react-hot-toast";

import ExploreCategories from "@/components/home/ExploreCategories";
import HeroSection from "@/components/home/HeroSection";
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
    <div className="min-h-screen bg-background">
      <HeroSection onBrowseCategories={scrollToCategories} />
      <ExploreCategories
        categories={categories}
        isLoading={isLoadingCategories}
      />
    </div>
  );
}
