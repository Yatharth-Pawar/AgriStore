import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { User } from "@/lib/types";
import { api, clearTokens } from "@/lib/api";

interface AuthState {
  user: User | null;
  login: (email: string, password: string) => Promise<void>;
  register: (payload: {
    email: string;
    fullName: string;
    phone: string;
    password: string;
    role?: "CUSTOMER" | "DELIVERY";
  }) => Promise<void>;
  loginWithOtp: (phone: string, otp: string) => Promise<void>;
  sendOtp: (phone: string) => Promise<void>;
  setUser: (user: User | null) => void;
  logout: () => Promise<void>;
}

export const useAuth = create<AuthState>()(
  persist(
    (set) => ({
      user: null,

      login: async (email, password) => {
        const user = await api.login(email, password);
        set({ user });
      },

      register: async (payload) => {
        const user = await api.register(payload);
        set({ user });
      },

      sendOtp: async (phone) => {
        await api.sendOtp(phone);
      },

      loginWithOtp: async (phone, otp) => {
        const user = await api.loginWithOtp(phone, otp);
        set({ user });
      },

      setUser: (user) => set({ user }),

      logout: async () => {
        try {
          await api.logout();
        } catch {
          clearTokens();
        }
        set({ user: null });
      },
    }),
    { name: "agristore.auth", partialize: (s) => ({ user: s.user }) }
  )
);

/** Demo accounts seeded in backend (dev profile) */
export const DEMO_ACCOUNTS = {
  admin: { email: "admin@agristore.in", password: "Admin@123" },
  customer: { email: "customer@agristore.in", password: "Customer@123" },
  delivery: { email: "delivery@agristore.in", password: "Delivery@123" },
} as const;
