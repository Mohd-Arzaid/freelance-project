import { FiChevronDown } from "react-icons/fi";

import { CHECKOUT_LOCALITIES } from "@/components/checkout/checkout-constants";
import { cn } from "@/lib/utils";

/**
 * CheckoutAddressStep
 * Elite address form + optional saved-address picker when logged in.
 */
export default function CheckoutAddressStep({
  form,
  onChange,
  savedAddresses = [],
  selectedSavedId = "",
  onSelectSaved,
  onContinue,
  onBackToCart,
}) {
  const handleField = (key) => (event) => {
    onChange?.({ ...form, [key]: event.target.value });
  };

  return (
    <div>
      <h2 className="text-lg font-bold text-[#281c20]">Delivery Address</h2>
      <p className="mt-1 text-sm text-[#594950]">
        Hyderabad delivery only. Fields marked * are required.
      </p>

      {savedAddresses.length > 0 ? (
        <div className="mt-4 space-y-2">
          <p className="text-xs font-semibold tracking-wide text-[#594950] uppercase">
            Saved addresses
          </p>
          <div className="grid gap-2 sm:grid-cols-2">
            {savedAddresses.map((address) => {
              const selected = selectedSavedId === address.id;
              return (
                <button
                  key={address.id}
                  type="button"
                  onClick={() => onSelectSaved?.(address)}
                  className={cn(
                    "rounded-xl border p-3 text-left text-sm transition",
                    selected
                      ? "border-[#d32323] bg-[#fff7f8]"
                      : "border-[#eddee1] bg-white hover:border-[#d32323]",
                  )}
                >
                  <span className="font-semibold text-[#281c20]">
                    {address.label || "Address"}
                    {address.isDefault ? " · Default" : ""}
                  </span>
                  <span className="mt-1 block text-xs text-[#594950]">
                    {address.fullName} · {address.phoneNumber}
                  </span>
                  <span className="mt-1 block line-clamp-2 text-xs text-[#594950]">
                    {[address.street, address.city, address.pincode]
                      .filter(Boolean)
                      .join(", ")}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      ) : null}

      <div className="mt-5 space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-sm">
            <span className="mb-1.5 block font-medium text-[#281c20]">
              Full Name *
            </span>
            <input
              type="text"
              value={form.fullName}
              onChange={handleField("fullName")}
              placeholder="Full Name"
              className="w-full rounded-lg border border-[#e7e7e7] bg-[#f8f8f9] px-3 py-2.5 text-sm text-[#1a1a1a] outline-none focus:border-[#d32323]"
            />
          </label>
          <label className="block text-sm">
            <span className="mb-1.5 block font-medium text-[#281c20]">
              Mobile Number *
            </span>
            <input
              type="tel"
              inputMode="numeric"
              maxLength={10}
              value={form.phoneNumber}
              onChange={handleField("phoneNumber")}
              placeholder="10-Digit Mobile Number"
              className="w-full rounded-lg border border-[#e7e7e7] bg-[#f8f8f9] px-3 py-2.5 text-sm text-[#1a1a1a] outline-none focus:border-[#d32323]"
            />
          </label>
        </div>

        <label className="block text-sm">
          <span className="mb-1.5 block font-medium text-[#281c20]">
            Address *
          </span>
          <input
            type="text"
            value={form.street}
            onChange={handleField("street")}
            placeholder="Flat / House No., Street, Landmark"
            className="w-full rounded-lg border border-[#e7e7e7] bg-[#f8f8f9] px-3 py-2.5 text-sm text-[#1a1a1a] outline-none focus:border-[#d32323]"
          />
        </label>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-sm">
            <span className="mb-1.5 block font-medium text-[#281c20]">
              Locality
            </span>
            <div className="relative">
              <select
                value={form.locality}
                onChange={handleField("locality")}
                className="w-full appearance-none rounded-lg border border-[#e7e7e7] bg-[#f8f8f9] py-2.5 pl-3 pr-9 text-sm text-[#1a1a1a] outline-none focus:border-[#d32323]"
              >
                {CHECKOUT_LOCALITIES.map((locality) => (
                  <option key={locality} value={locality}>
                    {locality}
                  </option>
                ))}
              </select>
              <FiChevronDown
                size={14}
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#555]"
              />
            </div>
          </label>
          <label className="block text-sm">
            <span className="mb-1.5 block font-medium text-[#281c20]">
              Pincode
            </span>
            <input
              type="text"
              inputMode="numeric"
              maxLength={6}
              value={form.pincode}
              onChange={handleField("pincode")}
              placeholder="e.g. 500034"
              className="w-full rounded-lg border border-[#e7e7e7] bg-[#f8f8f9] px-3 py-2.5 text-sm text-[#1a1a1a] outline-none focus:border-[#d32323]"
            />
          </label>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBackToCart}
          className="rounded-lg border border-[#eddee1] bg-white px-4 py-2.5 text-sm font-semibold text-[#444] transition hover:border-[#d32323] hover:text-[#d32323]"
        >
          Back to cart
        </button>
        <button
          type="button"
          onClick={onContinue}
          className="rounded-lg bg-[#d32323] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#b71c1c]"
        >
          Continue to Slot Selection
        </button>
      </div>
    </div>
  );
}
