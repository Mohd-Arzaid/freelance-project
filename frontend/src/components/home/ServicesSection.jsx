import { motion, useReducedMotion } from "motion/react";
import {
  FaDrumstickBite,
  FaFish,
  FaMotorcycle,
  FaPepperHot,
} from "react-icons/fa6";

import FrontendLayout from "@/pages/FrontendLayout";
import { cn } from "@/lib/utils";

const SERVICES = [
  {
    title: "Chicken & Mutton Cuts",
    description:
      "Choose curry cuts, biryani pieces, boneless meat or keema. We prepare your chicken or mutton after you order.",
    Icon: FaDrumstickBite,
    featured: true,
  },
  {
    title: "Fresh Fish & Seafood",
    description:
      "Choose freshwater fish, sea fish, prawns or crab. For fish orders, tell us how you’d like it cut.",
    Icon: FaFish,
  },
  {
    title: "Ready-to-Cook & Pickles",
    description:
      "Cook marinated chicken tikka or spiced fish at home. Serve chicken, mutton, fish or prawn pickle alongside rice.",
    Icon: FaPepperHot,
  },
  {
    title: "Hyderabad Doorstep Delivery",
    description:
      "Pre-book a morning or evening slot for seafood. Other products arrive the same day within 180 minutes.",
    Icon: FaMotorcycle,
  },
];

function ServiceCard({ service }) {
  const reduceMotion = useReducedMotion();
  const { Icon, title, description, featured } = service;

  return (
    <motion.article
      className={cn(
        "rounded-[14px] border border-[#f1d4d6] p-6 sm:p-7",
        featured
          ? "bg-[#ac202d] text-white"
          : "bg-white shadow-[0_4px_16px_rgba(0,0,0,0.04)]",
      )}
      whileHover={
        reduceMotion
          ? undefined
          : {
              y: -4,
              borderColor: "#f3263d",
              boxShadow: featured
                ? "0 8px 24px rgba(172, 32, 45, 0.28)"
                : "0 8px 24px rgba(0, 0, 0, 0.08)",
            }
      }
      transition={{ duration: reduceMotion ? 0 : 0.24, ease: "easeOut" }}
    >
      <span
        className={cn(
          "mb-4 block text-[2rem] leading-none",
          featured ? "text-white" : "text-[#ac202d]",
        )}
      >
        <Icon aria-hidden="true" />
      </span>
      <h3
        className={cn(
          "mb-2 font-sans text-base font-semibold leading-snug sm:text-lg",
          featured ? "text-white" : "text-[#0c395a]",
        )}
      >
        {title}
      </h3>
      <p
        className={cn(
          "m-0 font-sans text-sm leading-relaxed",
          featured ? "text-white/90" : "text-muted-foreground",
        )}
      >
        {description}
      </p>
    </motion.article>
  );
}

export default function ServicesSection() {
  return (
    <FrontendLayout
      className="min-h-0 bg-transparent font-sans"
      style={{
        background:
          'url("/images/food-outline-pattern.png") left top / clamp(230px, 26vw, 300px) repeat #fff',
      }}
    >
      <section id="services" className="scroll-mt-20 pb-12" aria-label="Our services">
        <div className="border-b border-brand/30 py-8">
          <h2 className="font-sans text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
            Our Services
          </h2>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4 lg:gap-6">
          {SERVICES.map((service) => (
            <ServiceCard key={service.title} service={service} />
          ))}
        </div>
      </section>
    </FrontendLayout>
  );
}
