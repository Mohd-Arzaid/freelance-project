import { create } from "zustand";
import { persist } from "zustand/middleware";

const normalizeCut = (selectedCut) => {
  const cut = typeof selectedCut === "string" ? selectedCut.trim() : "";
  return cut || "Standard";
};

const makeLineId = (productId, selectedCut) =>
  `${productId}__${normalizeCut(selectedCut)}`;

export const useCartStore = create(
  persist(
    (set, get) => ({
      items: [],

      addItem: ({ product, selectedCut, quantity }) => {
        if (!product?.id) return;

        const maxStock = Math.max(0, Number(product.stock) || 0);
        if (maxStock <= 0) return;

        const cut = normalizeCut(selectedCut);
        const id = makeLineId(product.id, cut);
        const qtyToAdd = Math.max(1, Number(quantity) || 1);

        set((state) => {
          const existing = state.items.find((item) => item.id === id);

          if (existing) {
            const nextQty = Math.min(
              existing.maxStock,
              existing.quantity + qtyToAdd,
            );

            return {
              items: state.items.map((item) =>
                item.id === id ? { ...item, quantity: nextQty } : item,
              ),
            };
          }

          return {
            items: [
              ...state.items,
              {
                id,
                productId: product.id,
                slug: product.slug,
                name: product.name,
                image: product.image || "",
                price: product.price,
                selectedCut: cut,
                quantity: Math.min(maxStock, qtyToAdd),
                maxStock,
              },
            ],
          };
        });
      },

      updateQuantity: (id, quantity) => {
        const nextQty = Number(quantity);
        if (!Number.isFinite(nextQty)) return;

        set((state) => ({
          items: state.items
            .map((item) => {
              if (item.id !== id) return item;

              const clamped = Math.min(
                item.maxStock,
                Math.max(1, Math.floor(nextQty)),
              );

              return { ...item, quantity: clamped };
            })
            .filter((item) => item.quantity > 0),
        }));
      },

      removeItem: (id) => {
        set((state) => ({
          items: state.items.filter((item) => item.id !== id),
        }));
      },

      clearCart: () => set({ items: [] }),

      getItemCount: () =>
        get().items.reduce((sum, item) => sum + item.quantity, 0),

      getSubtotal: () =>
        get().items.reduce(
          (sum, item) => sum + item.price * item.quantity,
          0,
        ),
    }),
    {
      name: "elite-nonveg-cart",
      partialize: (state) => ({ items: state.items }),
    },
  ),
);
