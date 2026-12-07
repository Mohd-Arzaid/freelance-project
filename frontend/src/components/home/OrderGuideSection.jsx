import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "motion/react";

import FrontendLayout from "@/pages/FrontendLayout";
import { cn } from "@/lib/utils";

const ORDER_STEPS = [
  {
    title: "Choose your items",
    copy: "Select your cuts and quantity, then add them to your cart.",
    artX: "0%",
  },
  {
    title: "Place your order",
    copy: "Enter your Hyderabad address and confirm. For seafood, pre-book a delivery slot.",
    artX: "25%",
  },
  {
    title: "We prepare and pack",
    copy: "We cut fresh meat to your preference and pack your order for delivery.",
    artX: "50%",
  },
  {
    title: "Out for delivery",
    copy: "Seafood arrives in your booked slot. Other products arrive within 180 minutes.",
    artX: "75%",
  },
  {
    title: "Receive your order",
    copy: "Collect your pack at the door and check the items against your order.",
    artX: "100%",
  },
];

function scrollToCategories() {
  document
    .getElementById("explore-categories")
    ?.scrollIntoView({ behavior: "smooth", block: "start" });
}

function OrderStepItem({ step, isLast, isAutoHovered }) {
  const [hovered, setHovered] = useState(false);
  const reduceMotion = useReducedMotion();
  const isActive = hovered || isAutoHovered;

  return (
    <li
      className={cn(
        "relative text-center",
        "max-[840px]:grid max-[840px]:grid-cols-[92px_minmax(0,1fr)] max-[840px]:items-center max-[840px]:gap-4 max-[840px]:text-left",
      )}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {!isLast && (
        <span
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute top-[calc(clamp(100px,12vw,148px)/2)] left-1/2 z-0 h-0.5 w-[calc(100%+1rem)] bg-[#ac202d]",
            "max-[840px]:top-1/2 max-[840px]:left-[46px] max-[840px]:h-[calc(100%+1rem)] max-[840px]:w-0.5",
          )}
        />
      )}

      <motion.span
        aria-hidden="true"
        className={cn(
          "relative z-[1] mx-auto mb-4 block aspect-square w-[clamp(100px,12vw,148px)] rounded-full border-[3px] border-white",
          "max-[840px]:mx-0 max-[840px]:mb-0 max-[840px]:w-[92px]",
        )}
        style={{
          backgroundColor: "#fbe7ea",
          backgroundImage: 'url("/images/order-steps-fitted.jpg")',
          backgroundPosition: `${step.artX} center`,
          backgroundSize: "500% 100%",
          backgroundRepeat: "no-repeat",
        }}
        animate={
          reduceMotion
            ? { y: 0 }
            : {
                y: isActive ? -4 : 0,
                boxShadow: isActive
                  ? "0 0 0 2px #d32323, 0 9px 20px rgba(12,57,90,0.18)"
                  : "0 0 0 1px #dbbabb, 0 5px 16px rgba(12,57,90,0.12)",
              }
        }
        transition={{ duration: reduceMotion ? 0 : 0.24, ease: "easeOut" }}
      />

      <div className="relative z-[1] font-sans">
        <motion.h3
          className="mb-1.5 text-base font-semibold leading-snug"
          animate={{
            color: isActive && !reduceMotion ? "#d32323" : "#111827",
          }}
          transition={{ duration: reduceMotion ? 0 : 0.24, ease: "easeOut" }}
        >
          {step.title}
        </motion.h3>
        <p className="mx-auto max-w-[30ch] text-sm leading-relaxed text-muted-foreground max-[840px]:mx-0 max-[840px]:max-w-none">
          {step.copy}
        </p>
      </div>
    </li>
  );
}

export default function OrderGuideSection() {
  const [activeIndex, setActiveIndex] = useState(0);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (reduceMotion) return undefined;

    const intervalId = window.setInterval(() => {
      setActiveIndex((index) => (index + 1) % ORDER_STEPS.length);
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
      <section
        id="how-to-order"
        className="scroll-mt-20 pb-12"
        aria-labelledby="order-guide-title"
      >
        <div className="flex flex-col gap-3 border-b border-brand/30 py-8 sm:flex-row sm:items-center sm:justify-between">
          <h2
            id="order-guide-title"
            className="font-sans text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl"
          >
            How to Order
          </h2>
          <button
            type="button"
            onClick={scrollToCategories}
            className="group inline-flex cursor-pointer items-center gap-2 border-0 bg-transparent p-0 font-sans text-base font-semibold text-brand transition-colors hover:text-brand-hover focus-visible:rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand sm:text-lg"
          >
            Explore categories
            <span
              aria-hidden="true"
              className="inline-block transition-transform duration-200 group-hover:translate-x-1.5 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0"
            >
              →
            </span>
          </button>
        </div>

        <ol
          className={cn(
            "mt-8 grid list-none grid-cols-5 gap-4 p-0",
            "max-[840px]:mx-auto max-[840px]:max-w-lg max-[840px]:grid-cols-1",
          )}
        >
          {ORDER_STEPS.map((step, index) => (
            <OrderStepItem
              key={step.title}
              step={step}
              isLast={index === ORDER_STEPS.length - 1}
              isAutoHovered={activeIndex === index}
            />
          ))}
        </ol>
      </section>
    </FrontendLayout>
  );
}
