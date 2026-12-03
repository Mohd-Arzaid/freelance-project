import { create } from "zustand";

export const useAuthStore = create((set) => ({
  user: null,
  pendingContact: "",
  pendingChannel: "phone",

  setUser: (user) => set({ user }),
  clearUser: () => set({ user: null }),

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
