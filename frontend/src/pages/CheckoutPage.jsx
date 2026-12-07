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
  CHECKOUT_PAYMENT_FORM_ID,
  LAST_ORDER_STORAGE_KEY,
  createEmptyAddressForm,
  mapSavedAddressToForm,
} from "@/components/checkout/checkout-constants";
import { computeCartBill } from "@/components/cart/cart-pricing";
import FrontendLayout from "@/pages/FrontendLayout";
import { getMyAddresses } from "@/api-services/address.service";
import { createOrder } from "@/api-services/order.service";
import {
  createRazorpayOrder,
  verifyRazorpayPayment,
} from "@/api-services/payment.service";
import openRazorpayCheckout from "@/lib/openRazorpayCheckout";
import { useAuthStore } from "@/store/auth.store";
import { useCartStore } from "@/store/cart.store";
import { cn } from "@/lib/utils";

const buildSuccessSnapshot = ({
  placedOrder,
  validatedAddress,
  validatedSlot,
  paymentMethod,
  couponCode,
  fallbackBill,
}) => ({
  orderId: placedOrder.orderNumber,
  createdAt: Date.now(),
  items: (placedOrder.items || []).map((line) => ({
    id: `${line.product}__${line.selectedCuttingStyle}`,
    productId: line.product,
    name: line.productNameAtOrderTime,
    image: line.productImageAtOrderTime || "",
    price: line.pricePerPackAtOrderTime,
    selectedCut: line.selectedCuttingStyle,
    quantity: line.packQuantity,
  })),
  bill: {
    subtotal: placedOrder.billBreakdown?.itemsSubtotal ?? fallbackBill.subtotal,
    itemsSubtotal: placedOrder.billBreakdown?.itemsSubtotal,
    discount: placedOrder.billBreakdown?.discount ?? fallbackBill.discount,
    deliveryFee:
      placedOrder.billBreakdown?.deliveryFee ?? fallbackBill.deliveryFee,
    toPay: placedOrder.billBreakdown?.amountPayable ?? fallbackBill.toPay,
  },
  address: {
    ...validatedAddress,
    locality:
      placedOrder.deliveryAddressSnapshot?.deliveryLocality ||
      validatedAddress.locality,
  },
  slot: placedOrder.selectedDeliverySlot || validatedSlot,
  payment: placedOrder.selectedPaymentMethod || paymentMethod,
  couponCode: placedOrder.appliedCouponCode || couponCode,
});

export default function CheckoutPage() {
  const navigate = useNavigate();
  const location = useLocation();

  const items = useCartStore((state) => state.items);
  const clearCart = useCartStore((state) => state.clearCart);
  const user = useAuthStore((state) => state.user);

  const couponCode = location.state?.couponCode || "";

  const [step, setStep] = useState(1);
  const [addressDefaults, setAddressDefaults] = useState(() =>
    createEmptyAddressForm(),
  );
  const [validatedAddress, setValidatedAddress] = useState(null);
  const [selectedSavedId, setSelectedSavedId] = useState("");
  const [savedAddresses, setSavedAddresses] = useState([]);
  const [validatedSlot, setValidatedSlot] = useState("morning");
  const [validatedPayment, setValidatedPayment] = useState("upi");
  const [orderId, setOrderId] = useState("");
  const [isConfirming, setIsConfirming] = useState(false);
  const [orderSnapshot, setOrderSnapshot] = useState(null);

  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [items],
  );

  const liveBill = useMemo(
    () => computeCartBill({ subtotal, couponCode }),
    [subtotal, couponCode],
  );

  const displayItems =
    step === 4 && orderSnapshot?.items?.length ? orderSnapshot.items : items;

  const displaySubtotal =
    step === 4 && orderSnapshot?.bill
      ? orderSnapshot.bill.subtotal ?? orderSnapshot.bill.itemsSubtotal
      : subtotal;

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
    setAddressDefaults((prev) => ({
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
          setAddressDefaults(mapSavedAddressToForm(defaultAddress));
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

  const handleSelectSaved = (address, mapped) => {
    setSelectedSavedId(address.id);
    if (mapped) {
      setAddressDefaults(mapped);
    }
  };

  const handleAddressContinue = (data) => {
    setValidatedAddress(data);
    setAddressDefaults(data);
    setStep(2);
  };

  const handleSlotContinue = (data) => {
    setValidatedSlot(data.slot);
    setStep(3);
  };

  const finishPlacedOrder = ({
    placedOrder,
    paymentMethod,
    fallbackBill,
  }) => {
    if (!placedOrder?.orderNumber) {
      throw new Error("Order placed but no order number returned");
    }

    const snapshot = buildSuccessSnapshot({
      placedOrder,
      validatedAddress,
      validatedSlot,
      paymentMethod,
      couponCode,
      fallbackBill,
    });

    try {
      localStorage.setItem(LAST_ORDER_STORAGE_KEY, JSON.stringify(snapshot));
    } catch (storageError) {
      console.error("SAVE LAST ORDER ERROR............", storageError.message);
    }

    setValidatedPayment(paymentMethod);
    setOrderSnapshot(snapshot);
    setOrderId(placedOrder.orderNumber);
    setStep(4);
    clearCart();
    toast.success(`Order ${placedOrder.orderNumber} placed successfully`);
  };

  const handleConfirmOrder = async ({ payment }) => {
    if (isConfirming) return;

    if (!user) {
      toast.error("Please log in to place your order.");
      navigate("/login", { state: { from: "/checkout" } });
      return;
    }

    if (!items.length) {
      toast.error("Your cart is empty.");
      navigate("/cart", { replace: true });
      return;
    }

    if (!validatedAddress) {
      toast.error("Please complete your delivery address.");
      setStep(1);
      return;
    }

    setIsConfirming(true);

    const paymentMethod = payment || validatedPayment;
    const bill = computeCartBill({ subtotal, couponCode });

    // API body — field names Order validator / model se match
    const orderPayload = {
      items: items.map((item) => ({
        product: item.productId,
        productNameAtOrderTime: item.name,
        productImageAtOrderTime: item.image || "",
        selectedCuttingStyle: item.selectedCut || "Standard",
        pricePerPackAtOrderTime: item.price,
        packQuantity: item.quantity,
      })),
      deliveryAddressSnapshot: {
        fullName: validatedAddress.fullName,
        phoneNumber: validatedAddress.phoneNumber,
        street: validatedAddress.street,
        deliveryLocality: validatedAddress.locality,
        pincode: validatedAddress.pincode || "",
      },
      linkedSavedAddress: selectedSavedId || undefined,
      selectedDeliverySlot: validatedSlot,
      selectedPaymentMethod: paymentMethod,
      billBreakdown: {
        itemsSubtotal: bill.subtotal,
        discount: bill.discount,
        deliveryFee: bill.deliveryFee,
        hygienePackagingFee: 0,
        amountPayable: bill.toPay,
      },
      appliedCouponCode: couponCode || "",
    };

    try {
      // COD — direct Elite order (pending)
      if (paymentMethod === "cod") {
        const response = await createOrder(orderPayload);
        finishPlacedOrder({
          placedOrder: response?.data,
          paymentMethod,
          fallbackBill: bill,
        });
        return;
      }

      // UPI / card — Razorpay Order → Checkout → verify → paid Elite order
      const razorpayResponse = await createRazorpayOrder({
        items: items.map((item) => ({
          product: item.productId,
          packQuantity: item.quantity,
        })),
        appliedCouponCode: couponCode || "",
      });

      const razorpayData = razorpayResponse?.data;

      if (!razorpayData?.razorpayOrderId || !razorpayData?.keyId) {
        throw new Error("Could not start online payment");
      }

      const paymentResult = await openRazorpayCheckout({
        key: razorpayData.keyId,
        amount: razorpayData.amount,
        currency: razorpayData.currency || "INR",
        orderId: razorpayData.razorpayOrderId,
        description: "Elite Nonveg fresh order",
        prefill: {
          name: user.fullName || validatedAddress.fullName || "",
          email: user.email || "",
          contact: user.phoneNumber || validatedAddress.phoneNumber || "",
        },
      });

      const { billBreakdown: _clientBill, ...verifyBase } = orderPayload;

      const verifyResponse = await verifyRazorpayPayment({
        ...verifyBase,
        razorpay_order_id: paymentResult.razorpay_order_id,
        razorpay_payment_id: paymentResult.razorpay_payment_id,
        razorpay_signature: paymentResult.razorpay_signature,
      });

      finishPlacedOrder({
        placedOrder: verifyResponse?.data,
        paymentMethod,
        fallbackBill: {
          subtotal: razorpayData.billBreakdown?.itemsSubtotal ?? bill.subtotal,
          discount: razorpayData.billBreakdown?.discount ?? bill.discount,
          deliveryFee:
            razorpayData.billBreakdown?.deliveryFee ?? bill.deliveryFee,
          toPay: razorpayData.billBreakdown?.amountPayable ?? bill.toPay,
        },
      });
    } catch (error) {
      console.error(
        "CHECKOUT PLACE ORDER ERROR............",
        error.response?.data || error.message,
      );

      const isCancelled =
        error?.message === "Payment cancelled" ||
        /cancelled|canceled/i.test(String(error?.message || ""));

      if (isCancelled) {
        toast.error("Payment cancelled. Your cart is still saved.");
      } else {
        const errorMessage =
          error.response?.data?.errors?.[0] ||
          error.response?.data?.message ||
          error.message ||
          "Failed to place order. Please try again.";

        toast.error(errorMessage);
      }
    } finally {
      setIsConfirming(false);
    }
  };

  return (
    <FrontendLayout>
      <section
        className={cn("py-8 sm:py-10", step === 3 && "pb-28 lg:pb-10")}
        aria-labelledby="checkoutPageTitle"
      >
        {/* Shop crumb */}
        <div className="mb-5 flex flex-col gap-3 sm:mb-6 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
          <div>
            <h1
              id="checkoutPageTitle"
              className="text-xl font-semibold text-foreground sm:text-2xl"
            >
              Checkout
            </h1>
            <p className="mt-1 text-sm text-[#594950]">
              Fresh cut · Hygienic pack · Hyderabad
            </p>
          </div>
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
          <div className="rounded-3xl border border-[#eddee1] bg-white p-4 shadow-[0_12px_32px_rgba(40,28,32,0.06)] sm:p-6">
            {step === 1 ? (
              <CheckoutAddressStep
                defaultValues={addressDefaults}
                savedAddresses={savedAddresses}
                selectedSavedId={selectedSavedId}
                onSelectSaved={handleSelectSaved}
                onContinue={handleAddressContinue}
                onBackToCart={() => navigate("/cart")}
              />
            ) : null}

            {step === 2 ? (
              <CheckoutSlotStep
                defaultSlot={validatedSlot}
                onBack={() => setStep(1)}
                onContinue={handleSlotContinue}
              />
            ) : null}

            {step === 3 ? (
              <CheckoutPaymentStep
                defaultPayment={validatedPayment}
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
                snapshot={orderSnapshot}
                onDone={() => navigate("/", { replace: true })}
              />
            ) : null}
          </div>

          {step < 4 ? (
            <CheckoutOrderSummary
              items={displayItems}
              subtotal={displaySubtotal}
              couponCode={couponCode}
              address={validatedAddress}
              slot={step >= 2 ? validatedSlot : ""}
              payment={step >= 3 ? validatedPayment : ""}
              emphasizeTotal={step === 3}
            />
          ) : null}
        </div>
      </section>

      {/* Mobile sticky Place Order — payment step only */}
      {step === 3 ? (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-[#eddee1] bg-white/95 px-4 py-3 shadow-[0_-8px_24px_rgba(40,28,32,0.08)] backdrop-blur-sm lg:hidden">
          <div className="mx-auto flex max-w-7xl items-center gap-3">
            <div className="min-w-0">
              <p className="text-[11px] font-semibold tracking-wide text-[#594950] uppercase">
                To Pay
              </p>
              <p className="text-lg font-extrabold text-[#d32323]">
                ₹{liveBill.toPay}
              </p>
            </div>
            <button
              type="submit"
              form={CHECKOUT_PAYMENT_FORM_ID}
              disabled={isConfirming}
              className="min-w-0 flex-1 rounded-lg bg-[#d32323] py-3 text-sm font-bold text-white shadow-[0_6px_16px_rgba(211,35,35,0.28)] transition hover:bg-[#b71c1c] disabled:opacity-60"
            >
              {isConfirming ? "Placing order..." : "Place Order Now"}
            </button>
          </div>
        </div>
      ) : null}
    </FrontendLayout>
  );
}
