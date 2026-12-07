import { Link } from "react-router-dom";
import { IoBagHandleOutline } from "react-icons/io5";

/**
 * CartEmpty
 * Elite-style empty cart — bag icon + shop CTA.
 */
export default function CartEmpty() {
  return (
    <section className="flex min-h-[70vh] flex-col items-center justify-center py-16 text-center">
      <div className="grid size-24 place-items-center rounded-full bg-[#fff0f2] text-[#d32323]">
        <IoBagHandleOutline size={44} aria-hidden="true" />
      </div>

      <h1 className="mt-8 text-2xl font-bold text-[#281c20] sm:text-3xl">
        Your cart is empty
      </h1>
      <p className="mt-3 max-w-md text-sm text-[#594950]">
        Add fresh cuts from today&apos;s menu and start your order.
      </p>

      <Link
        to="/products"
        className="mt-8 inline-flex h-11 items-center justify-center rounded-lg bg-[#d32323] px-6 text-sm font-semibold text-white transition hover:bg-[#b71c1c]"
      >
        Continue Shopping
      </Link>
    </section>
  );
}
