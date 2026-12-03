import { create } from "zustand";

export const useAuthStore = create((set) => ({
  user: null,
  isAuthLoading: true,
  pendingContact: "",
  pendingChannel: "phone",

  setUser: (user) => set({ user }),
  clearUser: () => set({ user: null }),
  setAuthLoading: (isAuthLoading) => set({ isAuthLoading }),

  setPendingAuth: ({ contact, channel }) =>
    set({
      pendingContact: contact,
      pendingChannel: channel,
    }),

  clearPendingAuth: () =>
    set({
      pendingContact: "",
      pendingChannel: "phone",
    }),
}));
