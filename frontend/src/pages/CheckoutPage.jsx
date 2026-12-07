import { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";

import CheckoutAddressStep from "@/components/checkout/CheckoutAddressStep";
import CheckoutOrderSummary from "@/components/checkout/CheckoutOrderSummary";
import CheckoutPaymentStep from "@/components/checkout/CheckoutPaymentStep";
import CheckoutSlotStep from "@/components/checkout/CheckoutSlotStep";
import CheckoutStepper from "@/components/checkout/CheckoutStepper";
import CheckoutSuccessStep from "@/components/checkout/CheckoutSuccessStep";
import {
  LAST_ORDER_STORAGE_KEY,
  createEmptyAddressForm,
  generateOrderId,
  isValidPhone,
  mapSavedAddressToForm,
} from "@/components/checkout/checkout-constants";
import { computeCartBill } from "@/components/cart/cart-pricing";
import FrontendLayout from "@/pages/FrontendLayout";
import { getMyAddresses } from "@/api-services/address.service";
import { useAuthStore } from "@/store/auth.store";
import { useCartStore } from "@/store/cart.store";

export default function CheckoutPage() {
  const navigate = useNavigate();
  const location = useLocation();

  const items = useCartStore((state) => state.items);
  const clearCart = useCartStore((state) => state.clearCart);
  const user = useAuthStore((state) => state.user);

  const couponCode = location.state?.couponCode || "";

  const [step, setStep] = useState(1);
  const [addressForm, setAddressForm] = useState(createEmptyAddressForm);
  const [selectedSavedId, setSelectedSavedId] = useState("");
  const [savedAddresses, setSavedAddresses] = useState([]);
  const [selectedSlot, setSelectedSlot] = useState("morning");
  const [selectedPayment, setSelectedPayment] = useState("upi");
  const [orderId, setOrderId] = useState("");
  const [isConfirming, setIsConfirming] = useState(false);
  // Keep item snapshot after cart clear for success summary
  const [confirmedItems, setConfirmedItems] = useState([]);

  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [items],
  );

  const displayItems = step === 4 && confirmedItems.length ? confirmedItems : items;

  // Empty cart → /cart (unless success / already confirmed)
  useEffect(() => {
    if (step === 4 || orderId) return;
    if (items.length === 0) {
      navigate("/cart", { replace: true });
    }
  }, [items.length, navigate, step, orderId]);

  // Prefill name/phone from auth user
  useEffect(() => {
    if (!user) return;
    setAddressForm((prev) => ({
      ...prev,
      fullName: prev.fullName || user.fullName || "",
      phoneNumber: prev.phoneNumber || user.phoneNumber || "",
    }));
  }, [user]);

  // Load saved addresses when logged in
  useEffect(() => {
    if (!user) {
      setSavedAddresses([]);
      return undefined;
    }

    let cancelled = false;

    const load = async () => {
      try {
        const response = await getMyAddresses();
        if (cancelled) return;
        const list = response?.data || [];
        setSavedAddresses(list);

        const defaultAddress =
          list.find((address) => address.isDefault) || list[0];
        if (defaultAddress) {
          setSelectedSavedId(defaultAddress.id);
          setAddressForm(mapSavedAddressToForm(defaultAddress));
        }
      } catch (error) {
        console.error(
          "GET MY ADDRESSES API ERROR............",
          error.response?.data || error.message,
        );
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, [user]);

  const handleSelectSaved = (address) => {
    setSelectedSavedId(address.id);
    setAddressForm(mapSavedAddressToForm(address));
  };

  const goToSlot = () => {
    const name = addressForm.fullName.trim();
    const phone = addressForm.phoneNumber.trim();
    const street = addressForm.street.trim();

    if (!name || !phone || !street) {
      toast.error("Please fill name, phone, and address.");
      return;
    }

    if (!isValidPhone(phone)) {
      toast.error("Enter a valid 10-digit mobile number.");
      return;
    }

    setStep(2);
  };

  const handleConfirmOrder = () => {
    if (isConfirming) return;
    if (!items.length) {
      toast.error("Your cart is empty.");
      navigate("/cart", { replace: true });
      return;
    }

    setIsConfirming(true);

    const bill = computeCartBill({ subtotal, couponCode });
    const nextOrderId = generateOrderId();
    const snapshot = {
      orderId: nextOrderId,
      createdAt: Date.now(),
      items: items.map((item) => ({ ...item })),
      bill,
      address: { ...addressForm },
      slot: selectedSlot,
      payment: selectedPayment,
      couponCode,
    };

    try {
      localStorage.setItem(LAST_ORDER_STORAGE_KEY, JSON.stringify(snapshot));
    } catch (error) {
      console.error("SAVE LAST ORDER ERROR............", error.message);
    }

    // Set success state before clearing cart (avoids empty-cart redirect race)
    setConfirmedItems(snapshot.items);
    setOrderId(nextOrderId);
    setStep(4);
    clearCart();
    setIsConfirming(false);
    toast.success(`Order ${nextOrderId} placed successfully`);
  };

  return (
    <FrontendLayout>
      <section className="py-8 sm:py-10" aria-labelledby="checkoutPageTitle">
        {/* Shop crumb */}
        <div className="mb-5 flex flex-col gap-3 sm:mb-6 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
          <h1
            id="checkoutPageTitle"
            className="text-xl font-semibold text-foreground sm:text-2xl"
          >
            Checkout
          </h1>
          <nav
            className="inline-flex w-fit items-center gap-2 rounded-lg bg-[#b80e32] px-3 py-2 text-sm text-white"
            aria-label="Breadcrumb"
          >
            <Link to="/" className="transition hover:underline">
              Home
            </Link>
            <span aria-hidden="true">›</span>
            <Link to="/cart" className="transition hover:underline">
              Cart
            </Link>
            <span aria-hidden="true">›</span>
            <span aria-current="page">Checkout</span>
          </nav>
        </div>

        {step < 4 ? <CheckoutStepper step={step} /> : null}

        <div
          className={
            step === 4
              ? "mt-6"
              : "mt-6 grid gap-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(260px,0.9fr)] lg:gap-8"
          }
        >
          <div className="rounded-2xl border border-[#eddee1] bg-white p-4 shadow-[0_8px_24px_rgba(40,28,32,0.05)] sm:p-6">
            {step === 1 ? (
              <CheckoutAddressStep
                form={addressForm}
                onChange={setAddressForm}
                savedAddresses={savedAddresses}
                selectedSavedId={selectedSavedId}
                onSelectSaved={handleSelectSaved}
                onContinue={goToSlot}
                onBackToCart={() => navigate("/cart")}
              />
            ) : null}

            {step === 2 ? (
              <CheckoutSlotStep
                selectedSlot={selectedSlot}
                onSelectSlot={setSelectedSlot}
                onBack={() => setStep(1)}
                onContinue={() => setStep(3)}
              />
            ) : null}

            {step === 3 ? (
              <CheckoutPaymentStep
                selectedPayment={selectedPayment}
                onSelectPayment={setSelectedPayment}
                subtotal={subtotal}
                couponCode={couponCode}
                onBack={() => setStep(2)}
                onConfirm={handleConfirmOrder}
                isConfirming={isConfirming}
              />
            ) : null}

            {step === 4 ? (
              <CheckoutSuccessStep
                orderId={orderId}
                onDone={() => navigate("/", { replace: true })}
              />
            ) : null}
          </div>

          {step < 4 ? (
            <CheckoutOrderSummary
              items={displayItems}
              subtotal={subtotal}
              couponCode={couponCode}
            />
          ) : null}
        </div>
      </section>
    </FrontendLayout>
  );
}
