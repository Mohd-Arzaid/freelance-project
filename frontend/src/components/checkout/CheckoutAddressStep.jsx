import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import Input from "@/components/ui/input";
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
      locality: "",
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
          <Input
            label="Locality *"
            placeholder="e.g. Banjara Hills, Madhapur"
            error={errors.locality?.message}
            {...register("locality")}
          />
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

        <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:items-center sm:justify-between">
          <button
            type="button"
            onClick={onBackToCart}
            className="order-2 rounded-lg border border-[#eddee1] bg-white px-4 py-2.5 text-sm font-semibold text-[#444] transition hover:border-[#d32323] hover:text-[#d32323] sm:order-1"
          >
            Back to cart
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="order-1 w-full rounded-lg bg-[#d32323] py-3 text-sm font-bold text-white shadow-[0_6px_16px_rgba(211,35,35,0.28)] transition hover:bg-[#b71c1c] disabled:opacity-60 sm:order-2 sm:max-w-xs"
          >
            Continue to Slot Selection
          </button>
        </div>
      </form>
    </div>
  );
}
