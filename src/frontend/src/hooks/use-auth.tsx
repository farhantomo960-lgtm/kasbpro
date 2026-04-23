import { useAuthStore } from "@/stores/auth-store";
import { useInternetIdentity } from "@caffeineai/core-infrastructure";
import { useCallback, useEffect } from "react";

export interface UseAuthReturn {
  isAuthenticated: boolean;
  principal: string | null;
  login: () => void;
  logout: () => void;
  isLoading: boolean;
}

export function useAuth(): UseAuthReturn {
  const {
    isAuthenticated,
    isLoggingIn,
    identity,
    login: iiLogin,
    clear,
  } = useInternetIdentity();
  const { login: storeLogin, logout: storeLogout } = useAuthStore();

  // Keep the Zustand store in sync so beforeLoad guards can read it synchronously
  useEffect(() => {
    if (isAuthenticated && identity) {
      storeLogin(identity.getPrincipal().toText());
    } else if (!isAuthenticated) {
      storeLogout();
    }
  }, [isAuthenticated, identity, storeLogin, storeLogout]);

  const login = useCallback(() => {
    iiLogin();
  }, [iiLogin]);

  const logout = useCallback(() => {
    clear();
    storeLogout();
  }, [clear, storeLogout]);

  return {
    isAuthenticated,
    principal: identity ? identity.getPrincipal().toText() : null,
    login,
    logout,
    isLoading: isLoggingIn,
  };
}
