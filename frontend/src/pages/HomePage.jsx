import BestSellingSection from "@/components/home/BestSellingSection";
import ExploreCategories from "@/components/home/ExploreCategories";
import HeroSection from "@/components/home/HeroSection";
import OrderGuideSection from "@/components/home/OrderGuideSection";
import PromoGridSection from "@/components/home/PromoGridSection";
import SellerShowcaseSection from "@/components/home/SellerShowcaseSection";
import ServicesSection from "@/components/home/ServicesSection";
import TestimonialsSection from "@/components/home/TestimonialsSection";
import TodayMenuSection from "@/components/home/TodayMenuSection";
import TrustRibbonSection from "@/components/home/TrustRibbonSection";
import WhyChooseSection from "@/components/home/WhyChooseSection";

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
      <TrustRibbonSection />
      <TodayMenuSection />
      <BestSellingSection />
      <SellerShowcaseSection />
      <WhyChooseSection />
      <OrderGuideSection />
      <ServicesSection />
      <TestimonialsSection />
    </div>
  );
}
