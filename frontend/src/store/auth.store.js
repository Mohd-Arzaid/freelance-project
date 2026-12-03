import { create } from "zustand";
import { getMyProfile } from "@/api-services/profile.service";

export const useAuthStore = create((set, get) => ({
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

  // Job-portal style: hydrate session from cookie once on app load
  initializeAuth: async ({ signal } = {}) => {
    try {
      const response = await getMyProfile({ signal });

      if (signal?.aborted) return;

      set({ user: response?.data || null });
    } catch (error) {
      if (signal?.aborted || error?.code === "ERR_CANCELED") return;

      if (error.response?.status !== 401) {
        console.error(
          "GET MY PROFILE API ERROR............",
          error.response?.data || error.message,
        );
      }

      // Never wipe a user set by a concurrent successful login (stale hydrate 401)
      if (!get().user) {
        set({ user: null });
      }
    } finally {
      if (!signal?.aborted) {
        set({ isAuthLoading: false });
      }
    }
  },
}));
