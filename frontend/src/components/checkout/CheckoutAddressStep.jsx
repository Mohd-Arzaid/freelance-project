import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { FiChevronDown } from "react-icons/fi";

import Input from "@/components/ui/input";
import { CHECKOUT_LOCALITIES } from "@/components/checkout/checkout-constants";
import { mapSavedAddressToForm } from "@/components/checkout/checkout-constants";
import { checkoutAddressSchema } from "@/schemas/checkout.schema";
import { cn } from "@/lib/utils";

/**
 * CheckoutAddressStep
 * Login/Addresses pattern — useForm + Zod + Input errors.
 */
export default function CheckoutAddressStep({
  defaultValues,
  savedAddresses = [],
  selectedSavedId = "",
  onSelectSaved,
  onContinue,
  onBackToCart,
}) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(checkoutAddressSchema),
    defaultValues: defaultValues || {
      fullName: "",
      phoneNumber: "",
      street: "",
      locality: CHECKOUT_LOCALITIES[0],
      pincode: "",
    },
  });

  // Sync defaults when parent prefills (user / saved address)
  useEffect(() => {
    if (!defaultValues) return;
    reset(defaultValues);
  }, [defaultValues, reset]);

  const handleSavedClick = (address) => {
    const mapped = mapSavedAddressToForm(address);
    reset(mapped);
    onSelectSaved?.(address, mapped);
  };

  const onSubmit = (data) => {
    onContinue?.(data);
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
                  onClick={() => handleSavedClick(address)}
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

      <form onSubmit={handleSubmit(onSubmit)} className="mt-5 space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Full Name *"
            placeholder="Full Name"
            error={errors.fullName?.message}
            {...register("fullName")}
          />
          <Input
            label="Mobile Number *"
            type="tel"
            inputMode="numeric"
            maxLength={10}
            placeholder="10-Digit Mobile Number"
            error={errors.phoneNumber?.message}
            {...register("phoneNumber")}
          />
        </div>

        <Input
          label="Address *"
          placeholder="Flat / House No., Street, Landmark"
          error={errors.street?.message}
          {...register("street")}
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="w-full space-y-2">
            <label className="block text-sm font-medium text-foreground">
              Locality
            </label>
            <div className="relative">
              <select
                {...register("locality")}
                className={cn(
                  "mt-1 h-12 w-full appearance-none rounded-lg border bg-background py-2.5 pl-4 pr-9 text-sm text-foreground outline-none",
                  errors.locality
                    ? "border-destructive focus:border-destructive"
                    : "border-border focus:border-primary",
                )}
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
            {errors.locality?.message ? (
              <p className="text-sm text-destructive">
                {errors.locality.message}
              </p>
            ) : null}
          </div>

          <Input
            label="Pincode"
            type="text"
            inputMode="numeric"
            maxLength={6}
            placeholder="e.g. 500034"
            error={errors.pincode?.message}
            {...register("pincode")}
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <button
            type="button"
            onClick={onBackToCart}
            className="rounded-lg border border-[#eddee1] bg-white px-4 py-2.5 text-sm font-semibold text-[#444] transition hover:border-[#d32323] hover:text-[#d32323]"
          >
            Back to cart
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="rounded-lg bg-[#d32323] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#b71c1c] disabled:opacity-60"
          >
            Continue to Slot Selection
          </button>
        </div>
      </form>
    </div>
  );
}
