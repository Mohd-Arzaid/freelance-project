import { useCallback, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link } from "react-router-dom";
import { FiMapPin } from "react-icons/fi";
import toast from "react-hot-toast";

import Button from "@/components/ui/button";
import ConfirmModal from "@/components/ui/confirm-modal";
import Input from "@/components/ui/input";
import FrontendLayout from "@/pages/FrontendLayout";
import { addressFormSchema } from "@/schemas/address.schema";
import {
  getMyAddresses,
  createAddress,
  updateAddress,
  deleteAddress,
} from "@/api-services/address.service";
import { useAuthStore } from "@/store/auth.store";
import { cn } from "@/lib/utils";

const LABEL_OPTIONS = ["Home", "Work", "Other"];

const getCreateDefaults = (user) => ({
  label: "Home",
  fullName: user?.fullName || "",
  phoneNumber: user?.phoneNumber || "",
  street: "",
  landmark: "",
  city: "",
  state: "",
  pincode: "",
  country: "India",
  isDefault: false,
});

const getEditDefaults = (address) => ({
  label: address.label || "Home",
  fullName: address.fullName || "",
  phoneNumber: address.phoneNumber || "",
  street: address.street || "",
  landmark: address.landmark || "",
  city: address.city || "",
  state: address.state || "",
  pincode: address.pincode || "",
  country: address.country || "India",
  isDefault: Boolean(address.isDefault),
});

const getApiErrorMessage = (error, fallback) =>
  error.response?.data?.errors?.[0] ||
  error.response?.data?.message ||
  error.message ||
  fallback;

export default function AddressesPage() {
  const user = useAuthStore((state) => state.user);

  const [addresses, setAddresses] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [formMode, setFormMode] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [pendingId, setPendingId] = useState(null);
  const [confirmAddressId, setConfirmAddressId] = useState(null);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(addressFormSchema),
    defaultValues: getCreateDefaults(user),
  });

  const selectedLabel = watch("label");
  const isDefaultChecked = watch("isDefault");

  const fetchAddresses = useCallback(async () => {
    try {
      const response = await getMyAddresses();
      setAddresses(response?.data || []);
    } catch (error) {
      console.error(
        "GET ADDRESSES API ERROR............",
        error.response?.data || error.message,
      );
      toast.error(getApiErrorMessage(error, "Failed to load addresses."));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAddresses();
  }, [fetchAddresses]);

  const closeForm = () => {
    setFormMode(null);
    setEditingId(null);
    reset(getCreateDefaults(user));
  };

  const openCreateForm = () => {
    setFormMode("create");
    setEditingId(null);
    reset(getCreateDefaults(user));
  };

  const openEditForm = (address) => {
    setFormMode("edit");
    setEditingId(address.id);
    reset(getEditDefaults(address));
  };

  const handleSaveAddress = async (data) => {
    const payload = {
      ...data,
      landmark: data.landmark || "",
      country: data.country || "India",
    };

    try {
      const response =
        formMode === "edit" && editingId
          ? await updateAddress(editingId, payload)
          : await createAddress(payload);

      toast.success(
        response?.message ||
          (formMode === "edit"
            ? "Address updated successfully"
            : "Address created successfully"),
      );

      closeForm();
      await fetchAddresses();
    } catch (error) {
      console.error(
        "SAVE ADDRESS API ERROR............",
        error.response?.data || error.message,
      );
      toast.error(getApiErrorMessage(error, "Failed to save address."));
    }
  };

  const handleSetDefault = async (addressId) => {
    setPendingId(addressId);

    try {
      const response = await updateAddress(addressId, { isDefault: true });
      toast.success(response?.message || "Default address updated");
      await fetchAddresses();
    } catch (error) {
      console.error(
        "SET DEFAULT ADDRESS API ERROR............",
        error.response?.data || error.message,
      );
      toast.error(getApiErrorMessage(error, "Failed to set default address."));
    } finally {
      setPendingId(null);
    }
  };

  const requestDelete = (addressId) => {
    setConfirmAddressId(addressId);
  };

  const closeDeleteModal = () => {
    if (pendingId) return;
    setConfirmAddressId(null);
  };

  const confirmDelete = async () => {
    if (!confirmAddressId) return;

    setPendingId(confirmAddressId);

    try {
      const response = await deleteAddress(confirmAddressId);
      toast.success(response?.message || "Address deleted successfully");

      if (editingId === confirmAddressId) {
        closeForm();
      }

      setConfirmAddressId(null);
      await fetchAddresses();
    } catch (error) {
      console.error(
        "DELETE ADDRESS API ERROR............",
        error.response?.data || error.message,
      );
      toast.error(getApiErrorMessage(error, "Failed to delete address."));
    } finally {
      setPendingId(null);
    }
  };

  return (
    <FrontendLayout>
        <section className="space-y-6 py-8 sm:py-10" aria-labelledby="addressesPageTitle">
          <div className="mb-5 flex flex-col gap-3 sm:mb-0 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
            <div>
              <h1
                id="addressesPageTitle"
                className="text-xl font-semibold text-foreground sm:text-2xl"
              >
                Delivery addresses
              </h1>
              <p className="mt-1 text-sm text-[#594950]">
                Add Home, Work, or Other and set a default for checkout.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-3">
              <nav
                className="inline-flex w-fit items-center gap-2 rounded-lg bg-[#b80e32] px-3 py-2 text-sm text-white"
                aria-label="Breadcrumb"
              >
                <Link to="/" className="transition hover:underline">
                  Home
                </Link>
                <span aria-hidden="true">›</span>
                <Link to="/profile" className="transition hover:underline">
                  Profile
                </Link>
                <span aria-hidden="true">›</span>
                <span aria-current="page">Addresses</span>
              </nav>

              {formMode === null ? (
                <Button type="button" onClick={openCreateForm}>
                  Add address
                </Button>
              ) : null}
            </div>
          </div>

        {formMode && (
          <form
            onSubmit={handleSubmit(handleSaveAddress)}
            className="space-y-6"
          >
            <div className="rounded-3xl border border-border bg-card p-6 sm:p-8">
              <div className="mb-6 flex items-center gap-3 border-b border-border pb-5">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-surface text-primary">
                  <FiMapPin size={20} />
                </span>
                <h2 className="text-lg font-semibold text-foreground">
                  {formMode === "edit" ? "Edit address" : "New address"}
                </h2>
              </div>

              <div className="space-y-5">
                <div className="space-y-2">
                  <p className="text-sm font-medium text-foreground">Label</p>
                  <div className="grid grid-cols-3 gap-3">
                    {LABEL_OPTIONS.map((label) => (
                      <button
                        key={label}
                        type="button"
                        onClick={() =>
                          setValue("label", label, { shouldValidate: true })
                        }
                        className={cn(
                          "rounded-xl border p-3 text-sm font-medium transition-colors",
                          selectedLabel === label
                            ? "border-primary bg-surface text-foreground"
                            : "border-border text-muted-foreground hover:border-primary/40",
                        )}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                  {errors.label?.message && (
                    <p className="text-sm text-destructive">
                      {errors.label.message}
                    </p>
                  )}
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <Input
                      label="Full name"
                      placeholder="Delivery recipient name"
                      error={errors.fullName?.message}
                      {...register("fullName")}
                    />
                  </div>

                  <Input
                    label="Phone number"
                    placeholder="Delivery contact number"
                    inputMode="numeric"
                    error={errors.phoneNumber?.message}
                    {...register("phoneNumber")}
                  />

                  <Input
                    label="Pincode"
                    placeholder="6-digit pincode"
                    inputMode="numeric"
                    error={errors.pincode?.message}
                    {...register("pincode")}
                  />

                  <div className="sm:col-span-2">
                    <Input
                      label="Street address"
                      placeholder="House no., street, area"
                      error={errors.street?.message}
                      {...register("street")}
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <Input
                      label="Landmark (optional)"
                      placeholder="Nearby landmark"
                      error={errors.landmark?.message}
                      {...register("landmark")}
                    />
                  </div>

                  <Input
                    label="City"
                    placeholder="City"
                    error={errors.city?.message}
                    {...register("city")}
                  />

                  <Input
                    label="State"
                    placeholder="State"
                    error={errors.state?.message}
                    {...register("state")}
                  />

                  <Input
                    label="Country"
                    placeholder="India"
                    error={errors.country?.message}
                    {...register("country")}
                  />
                </div>

                <label className="flex cursor-pointer items-center gap-3 text-sm text-foreground">
                  <input
                    type="checkbox"
                    className="h-4 w-4 accent-primary"
                    checked={Boolean(isDefaultChecked)}
                    onChange={(event) =>
                      setValue("isDefault", event.target.checked, {
                        shouldValidate: true,
                      })
                    }
                  />
                  Set as default address
                </label>
              </div>
            </div>

            <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <Button type="button" variant="ghost" onClick={closeForm}>
                Cancel
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting
                  ? "Saving..."
                  : formMode === "edit"
                    ? "Save changes"
                    : "Save address"}
              </Button>
            </div>
          </form>
        )}

        {isLoading ? (
          <p className="text-sm text-muted-foreground">Loading addresses...</p>
        ) : addresses.length === 0 && formMode === null ? (
          <div className="rounded-3xl border border-border bg-card p-6 sm:p-8">
            <p className="text-muted-foreground">No delivery addresses yet.</p>
            <div className="mt-4">
              <Button type="button" onClick={openCreateForm}>
                Add address
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {addresses.map((address) => (
              <div
                key={address.id}
                className="rounded-3xl border border-border bg-card p-6 sm:p-8"
              >
                <div className="mb-4 flex flex-wrap items-center gap-2">
                  <h2 className="text-lg font-semibold text-foreground">
                    {address.label}
                  </h2>
                  {address.isDefault && (
                    <span className="rounded-md bg-surface px-2 py-1 text-xs font-medium text-primary">
                      Default
                    </span>
                  )}
                </div>

                <div className="space-y-1 text-sm text-foreground">
                  <p className="font-medium">{address.fullName}</p>
                  <p className="text-muted-foreground">{address.phoneNumber}</p>
                  <p>{address.street}</p>
                  {address.landmark ? (
                    <p className="text-muted-foreground">{address.landmark}</p>
                  ) : null}
                  <p>
                    {address.city}, {address.state} {address.pincode}
                  </p>
                  <p className="text-muted-foreground">{address.country}</p>
                </div>

                <div className="mt-5 flex w-full flex-col gap-2 sm:flex-row">
                  <Button
                    type="button"
                    variant="outline"
                    fullWidth
                    className="h-10 text-sm sm:flex-1"
                    onClick={() => openEditForm(address)}
                    disabled={pendingId === address.id}
                  >
                    Edit
                  </Button>

                  {!address.isDefault && (
                    <Button
                      type="button"
                      variant="outline"
                      fullWidth
                      className="h-10 text-sm sm:flex-1"
                      onClick={() => handleSetDefault(address.id)}
                      disabled={pendingId === address.id}
                    >
                      {pendingId === address.id
                        ? "Updating..."
                        : "Set as default"}
                    </Button>
                  )}

                  <Button
                    type="button"
                    variant="ghost"
                    fullWidth
                    className="h-10 bg-surface text-sm text-destructive hover:bg-[#e8e8e8] hover:text-destructive sm:flex-1"
                    onClick={() => requestDelete(address.id)}
                    disabled={pendingId === address.id}
                  >
                    Delete
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}

      <div className="flex justify-start">
        <Link
          to="/"
          className="inline-flex h-12 items-center justify-center px-1 text-sm font-semibold text-foreground hover:underline"
        >
          Back to home
        </Link>
      </div>

          <ConfirmModal
            open={Boolean(confirmAddressId)}
            title="Delete address"
            description="Delete this address? This cannot be undone."
            confirmLabel="Delete"
            cancelLabel="Cancel"
            variant="destructive"
            isLoading={Boolean(pendingId && confirmAddressId)}
            onCancel={closeDeleteModal}
            onConfirm={confirmDelete}
          />
        </section>
    </FrontendLayout>
  );
}
