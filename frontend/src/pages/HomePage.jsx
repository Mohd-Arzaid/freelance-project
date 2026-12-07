import ExploreCategories from "@/components/home/ExploreCategories";
import HeroSection from "@/components/home/HeroSection";
import PromoGridSection from "@/components/home/PromoGridSection";

export default function HomePage() {
  const scrollToCategories = () => {
    document
      .getElementById("explore-categories")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="min-h-screen bg-background">
      <HeroSection onBrowseCategories={scrollToCategories} />
      <ExploreCategories />
      <PromoGridSection />
    </div>
  );
}
