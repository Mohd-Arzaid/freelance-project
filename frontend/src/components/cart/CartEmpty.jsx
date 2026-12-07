import { Link } from "react-router-dom";
import { IoBagHandleOutline } from "react-icons/io5";
import { FaLeaf, FaLocationDot, FaScissors } from "react-icons/fa6";

const TRUST_POINTS = [
  { icon: FaScissors, label: "Cut after order" },
  { icon: FaLeaf, label: "Hygienic packing" },
  { icon: FaLocationDot, label: "Hyderabad delivery" },
];

/**
 * CartEmpty
 * Elite empty cart — blush composition + trust chips + shop CTA.
 */
export default function CartEmpty() {
  return (
    <section
      className="relative flex min-h-[70vh] flex-col items-center justify-center overflow-hidden py-16 text-center"
      style={{
        backgroundImage:
          'url("/images/food-outline-pattern.png")',
        backgroundPosition: "left top",
        backgroundSize: "clamp(230px, 26vw, 300px)",
        backgroundRepeat: "repeat",
      }}
      aria-labelledby="cartEmptyTitle"
    >
      <div className="relative w-full max-w-lg rounded-3xl border border-[#eddee1] bg-white/95 px-6 py-10 shadow-[0_12px_32px_rgba(40,28,32,0.06)] sm:px-10 sm:py-12">
        <div className="relative mx-auto grid size-28 place-items-center">
          <span
            aria-hidden="true"
            className="absolute inset-0 rounded-full bg-[#fff0f2] ring-8 ring-[#fef7f7]"
          />
          <span className="relative grid size-20 place-items-center rounded-full bg-[#fff0f2] text-[#d32323]">
            <IoBagHandleOutline size={42} aria-hidden="true" />
          </span>
        </div>

        <h1
          id="cartEmptyTitle"
          className="mt-8 text-2xl font-extrabold tracking-tight text-[#281c20] sm:text-3xl"
        >
          Your cart is empty
        </h1>
        <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-[#594950]">
          Add fresh cuts from today&apos;s menu and start your Hyderabad order.
        </p>

        <ul className="mx-auto mt-6 flex max-w-md flex-wrap items-center justify-center gap-2">
          {TRUST_POINTS.map(({ icon: Icon, label }) => (
            <li
              key={label}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#f3dce2] bg-[#fff7f8] px-3 py-1.5 text-[11px] font-semibold text-[#594950]"
            >
              <Icon size={11} className="text-[#d32323]" aria-hidden="true" />
              {label}
            </li>
          ))}
        </ul>

        <div className="mt-8 flex flex-col items-stretch gap-3 sm:flex-row sm:items-center sm:justify-center">
          <Link
            to="/products"
            className="inline-flex h-12 items-center justify-center rounded-lg bg-[#d32323] px-7 text-sm font-bold text-white shadow-[0_6px_16px_rgba(211,35,35,0.28)] transition hover:-translate-y-0.5 hover:bg-[#b71c1c] motion-reduce:hover:translate-y-0"
          >
            Browse Today&apos;s Menu
          </Link>
          <Link
            to="/"
            className="inline-flex h-12 items-center justify-center rounded-lg border border-[#eddee1] bg-white px-6 text-sm font-semibold text-[#444] transition hover:border-[#d32323] hover:text-[#d32323]"
          >
            Back to Home
          </Link>
        </div>
      </div>
    </section>
  );
}
