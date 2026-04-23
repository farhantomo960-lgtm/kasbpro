import { create } from "zustand";
import { persist } from "zustand/middleware";

interface AuthState {
  isAuthenticated: boolean;
  principal: string | null;
  login: (principal: string) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      isAuthenticated: false,
      principal: null,
      login: (principal: string) => set({ isAuthenticated: true, principal }),
      logout: () => set({ isAuthenticated: false, principal: null }),
    }),
    { name: "kasbpro-auth" },
  ),
);
