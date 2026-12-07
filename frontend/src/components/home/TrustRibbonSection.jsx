import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { FaBan, FaBoxOpen, FaClock, FaShieldHalved } from "react-icons/fa6";

import FrontendLayout from "@/pages/FrontendLayout";

const TRUST_FEATURES = [
  {
    title: "100% Farm Fresh",
    sub: "Direct biosecure sourcing",
    Icon: FaShieldHalved,
  },
  {
    title: "No Antibiotic Residue",
    sub: "Zero hormones or formalin",
    Icon: FaBan,
  },
  {
    title: "Hygienic Vacuum Pack",
    sub: "Chilled 0°C - 4°C freshness",
    Icon: FaBoxOpen,
  },
  {
    title: "Fresh Cut After Order",
    sub: "Never pre-cut or frozen",
    Icon: FaClock,
  },
];

function TrustFeatureCard({ feature, isAutoHovered }) {
  const [hovered, setHovered] = useState(false);
  const reduceMotion = useReducedMotion();
  const { Icon, title, sub } = feature;
  const isActive = hovered || isAutoHovered;

  return (
    <motion.div
      className="relative flex min-h-42.5 flex-col items-center justify-center rounded-xl border border-border bg-white px-3 py-5 text-center sm:min-h-47.5 sm:px-4 sm:py-6"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      animate={
        reduceMotion
          ? { y: 0 }
          : {
              y: isActive ? -5 : 0,
              borderColor: isActive
                ? "rgba(211, 35, 35, 0.35)"
                : "var(--color-border)",
              boxShadow: isActive
                ? "0 12px 28px rgba(0, 0, 0, 0.08)"
                : "0 0 0 rgba(0, 0, 0, 0)",
            }
      }
      transition={{ duration: reduceMotion ? 0 : 0.24, ease: "easeOut" }}
    >
      <motion.span
        className="mb-4 flex size-14.5 items-center justify-center rounded-full text-white shadow-[0_7px_15px_rgba(211,35,35,0.2)]"
        animate={{
          backgroundColor: isActive && !reduceMotion ? "#0f375b" : "#d32323",
          scale: isActive && !reduceMotion ? 1.08 : 1,
          rotate: isActive && !reduceMotion ? -4 : 0,
        }}
        transition={{
          backgroundColor: {
            duration: reduceMotion ? 0 : 0.4,
            ease: "easeInOut",
          },
          scale: { duration: reduceMotion ? 0 : 0.3, ease: "easeOut" },
          rotate: { duration: reduceMotion ? 0 : 0.3, ease: "easeOut" },
        }}
      >
        <Icon size={20} aria-hidden="true" />
      </motion.span>
      <span className="mb-1 font-sans text-sm font-semibold text-foreground sm:text-base">
        {title}
      </span>
      <span className="max-w-52.5 font-sans text-sm leading-relaxed text-muted-foreground">
        {sub}
      </span>
    </motion.div>
  );
}

export default function TrustRibbonSection() {
  const [activeIndex, setActiveIndex] = useState(0);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (reduceMotion) return undefined;

    const intervalId = window.setInterval(() => {
      setActiveIndex((index) => (index + 1) % TRUST_FEATURES.length);
    }, 1000);

    return () => window.clearInterval(intervalId);
  }, [reduceMotion]);

  return (
    <FrontendLayout
      className="min-h-0 bg-transparent font-sans"
      style={{
        background:
          'url("/images/food-outline-pattern.png") left top / clamp(230px, 26vw, 300px) repeat #eef3f6',
      }}
    >
      <section className="pb-12" aria-label="Trust features">
        <div className="border-b border-brand/30 py-8">
          <h2 className="font-sans text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
            Fresh and Healthy. Always.
          </h2>
        </div>

        <div className="mt-10 grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
          {TRUST_FEATURES.map((feature, index) => (
            <TrustFeatureCard
              key={feature.title}
              feature={feature}
              isAutoHovered={activeIndex === index}
            />
          ))}
        </div>
      </section>
    </FrontendLayout>
  );
}
