import type { Product } from "@/lib/mock-products";

export type ApiCartItem = {
  id: number;
  user_id: number;
  product_id: number;
  quantity: number;
  name: string;
  price: number;
  image: string | null;
  stock: number;
  seller_id: number;
};

export type BackendCartResponse = {
  items: ApiCartItem[];
  total: { amount: number; currency: string; display: string };
};

export type CartItem = {
  id: string;
  productId: string;
  name: string;
  price: number;
  image: string;
  quantity: number;
};

export const mapApiCartItem = (item: ApiCartItem): CartItem => ({
  id: String(item.id),
  productId: String(item.product_id),
  name: item.name,
  price: Number(item.price),
  image: item.image || "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=600&h=600&fit=crop",
  quantity: Number(item.quantity),
});

export const mapProductToCartPayload = (product: Product, quantity = 1) => ({
  productId: Number(product.id),
  quantity,
});
