import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { ApiUser } from "@/lib/api";
import { apiRequest } from "@/lib/api";

type AuthState = {
  user: ApiUser | null;
  token: string | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (payload: { name: string; email: string; password: string; role: "buyer" | "seller" }) => Promise<void>;
  logout: () => void;
};

const AuthContext = createContext<AuthState | null>(null);

const TOKEN_KEY = "apex-auth-token";
const USER_KEY = "apex-auth-user";

const canUseStorage = () => typeof globalThis.localStorage?.getItem === "function";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<ApiUser | null>(null);

  useEffect(() => {
    if (!canUseStorage()) {
      return;
    }

    setToken(globalThis.localStorage.getItem(TOKEN_KEY));

    const storedUser = globalThis.localStorage.getItem(USER_KEY);
    setUser(storedUser ? (JSON.parse(storedUser) as ApiUser) : null);
  }, []);

  useEffect(() => {
    if (!canUseStorage()) {
      return;
    }

    if (token) {
      globalThis.localStorage.setItem(TOKEN_KEY, token);
    } else {
      globalThis.localStorage.removeItem(TOKEN_KEY);
    }
  }, [token]);

  useEffect(() => {
    if (!canUseStorage()) {
      return;
    }

    if (user) {
      globalThis.localStorage.setItem(USER_KEY, JSON.stringify(user));
    } else {
      globalThis.localStorage.removeItem(USER_KEY);
    }
  }, [user]);

  const login = async (email: string, password: string) => {
    const data = await apiRequest<{ user: ApiUser; token: string }>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });

    setUser(data.user);
    setToken(data.token);
  };

  const register = async (payload: { name: string; email: string; password: string; role: "buyer" | "seller" }) => {
    const data = await apiRequest<{ user: ApiUser; token: string }>("/auth/register", {
      method: "POST",
      body: JSON.stringify(payload),
    });

    setUser(data.user);
    setToken(data.token);
  };

  const logout = () => {
    setUser(null);
    setToken(null);
  };

  const value = useMemo<AuthState>(
    () => ({
      user,
      token,
      isAuthenticated: Boolean(token && user),
      login,
      register,
      logout,
    }),
    [token, user]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return ctx;
}
