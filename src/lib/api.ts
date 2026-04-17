export const API_BASE_URL = import.meta.env.VITE_API_URL ?? "http://localhost:5000/api";

export type ApiResponse<T> = {
  success: boolean;
  message: string;
  data: T;
};

export type ApiUser = {
  id: number;
  name: string;
  email: string;
  role: "buyer" | "seller";
};

const safeGetToken = () => {
  if (typeof globalThis.localStorage?.getItem !== "function") {
    return null;
  }

  return globalThis.localStorage.getItem("apex-auth-token");
};

export const getAuthHeaders = () => {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };

  const token = safeGetToken();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  return headers;
};

export async function apiRequest<T>(path: string, options: RequestInit = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: {
      ...getAuthHeaders(),
      ...(options.headers || {}),
    },
  });

  const payload = (await response.json()) as ApiResponse<T>;

  if (!response.ok || !payload.success) {
    throw new Error(payload.message || "Request failed");
  }

  return payload.data;
}
