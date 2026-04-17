import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { apiRequest } from "@/lib/api";
import { useAuth } from "@/hooks/useAuth";
import { mapApiCartItem, type ApiCartItem, type BackendCartResponse, type CartItem } from "@/hooks/useCartApi";

interface CartContextType {
  items: CartItem[];
  addItem: (item: Omit<CartItem, "quantity"> & { quantity?: number }) => Promise<void> | void;
  removeItem: (id: string) => Promise<void> | void;
  updateQuantity: (id: string, quantity: number) => Promise<void> | void;
  clearCart: (persistBackend?: boolean) => Promise<void> | void;
  totalItems: number;
  totalPrice: number;
  isBackendCart: boolean;
}

const CartContext = createContext<CartContextType | null>(null);

const CART_KEY = "apex-guest-cart";
const GUEST_IMAGE = "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=600&h=600&fit=crop";
const canUseStorage = () => typeof globalThis.localStorage?.getItem === "function";

const loadGuestCart = (): CartItem[] => {
  if (!canUseStorage()) {
    return [];
  }

  const stored = globalThis.localStorage.getItem(CART_KEY);
  return stored ? (JSON.parse(stored) as CartItem[]) : [];
};

const persistGuestCart = (items: CartItem[]) => {
  if (!canUseStorage()) {
    return;
  }

  globalThis.localStorage.setItem(CART_KEY, JSON.stringify(items));
};

const guestAdd = (items: CartItem[], item: Omit<CartItem, "quantity">): CartItem[] => {
  const existing = items.find((currentItem) => currentItem.id === item.id);
  const quantity = (item as Omit<CartItem, "quantity"> & { quantity?: number }).quantity ?? 1;
  if (existing) {
    return items.map((currentItem) =>
      currentItem.id === item.id
        ? { ...currentItem, quantity: currentItem.quantity + quantity }
        : currentItem
    );
  }

  return [...items, { ...item, quantity }];
};

export function CartProvider({ children }: { children: ReactNode }) {
  const { user, isAuthenticated } = useAuth();
  const [items, setItems] = useState<CartItem[]>(() => loadGuestCart());
  const isBackendCart = isAuthenticated;

  useEffect(() => {
    if (!isAuthenticated || !user) {
      setItems(loadGuestCart());
      return;
    }

    let active = true;

    const loadCart = async () => {
      try {
        const data = await apiRequest<BackendCartResponse>(`/cart/${user.id}`, { method: "GET" });
        if (!active) return;

        const mappedItems = data.items.map(mapApiCartItem);
        setItems(mappedItems);
      } catch {
        if (active) {
          setItems([]);
        }
      }
    };

    void loadCart();

    return () => {
      active = false;
    };
  }, [isAuthenticated, user]);

  useEffect(() => {
    if (!isBackendCart) {
      persistGuestCart(items);
    }
  }, [items, isBackendCart]);

  const addItem = async (item: Omit<CartItem, "quantity"> & { quantity?: number }) => {
    if (!isBackendCart || !user) {
      setItems((prev) => guestAdd(prev, item));
      return;
    }

    await apiRequest("/cart", {
      method: "POST",
      body: JSON.stringify({
        userId: user.id,
        productId: Number(item.id),
        quantity: item.quantity ?? 1,
      }),
    });

    const data = await apiRequest<BackendCartResponse>(`/cart/${user.id}`, { method: "GET" });
    setItems(data.items.map(mapApiCartItem));
  };

  const removeItem = async (id: string) => {
    if (!isBackendCart || !user) {
      setItems((prev) => prev.filter((item) => item.id !== id));
      return;
    }

    await apiRequest(`/cart/${id}`, { method: "DELETE" });

    const data = await apiRequest<BackendCartResponse>(`/cart/${user.id}`, { method: "GET" });
    setItems(data.items.map(mapApiCartItem));
  };

  const updateQuantity = async (id: string, quantity: number) => {
    if (quantity <= 0) {
      await removeItem(id);
      return;
    }

    if (!isBackendCart || !user) {
      setItems((prev) => prev.map((item) => (item.id === id ? { ...item, quantity } : item)));
      return;
    }

    await apiRequest(`/cart/${id}`, {
      method: "PUT",
      body: JSON.stringify({ quantity }),
    });

    const data = await apiRequest<BackendCartResponse>(`/cart/${user.id}`, { method: "GET" });
    setItems(data.items.map(mapApiCartItem));
  };

  const clearCart = async (persistBackend = true) => {
    if (!isBackendCart || !user || !persistBackend) {
      setItems([]);
      if (canUseStorage()) {
        globalThis.localStorage.removeItem(CART_KEY);
      }
      return;
    }

    await Promise.all(
      items.map((item) => apiRequest(`/cart/${item.id}`, { method: "DELETE" }))
    );
    setItems([]);
  };

  const totalItems = useMemo(() => items.reduce((sum, item) => sum + item.quantity, 0), [items]);
  const totalPrice = useMemo(() => items.reduce((sum, item) => sum + item.price * item.quantity, 0), [items]);

  return (
    <CartContext.Provider
      value={{ items, addItem, removeItem, updateQuantity, clearCart, totalItems, totalPrice, isBackendCart }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
