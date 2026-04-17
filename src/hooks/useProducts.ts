import { useEffect, useState } from "react";
import { apiRequest } from "@/lib/api";
import type { Product } from "@/lib/mock-products";

export type BackendProduct = {
  id: number;
  name: string;
  description: string;
  price: number;
  image: string | null;
  stock: number;
  status?: "draft" | "published" | "out_of_stock";
  seller_id: number;
  seller_name?: string;
  created_at: string;
};

const fallbackImage = "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=600&h=600&fit=crop";

const inferCategory = (name: string) => {
  const normalized = name.toLowerCase();

  if (normalized.includes("chair") || normalized.includes("desk") || normalized.includes("table")) return "Workspace";
  if (normalized.includes("keyboard") || normalized.includes("mouse") || normalized.includes("controller")) return "Peripherals";
  if (normalized.includes("monitor") || normalized.includes("projector")) return "Displays";
  if (normalized.includes("headphone") || normalized.includes("speaker") || normalized.includes("microphone")) return "Audio";
  if (normalized.includes("watch") || normalized.includes("tablet") || normalized.includes("camera") || normalized.includes("drone")) return "Devices";
  return "Accessories";
};

export function mapBackendProduct(product: BackendProduct): Product {
  const normalizedStatus = product.status ?? (Number(product.stock) > 0 ? "published" : "out_of_stock");

  return {
    id: String(product.id),
    name: product.name,
    price: Number(product.price),
    description: product.description,
    image: product.image || fallbackImage,
    category: inferCategory(product.name),
    rating: 4.7,
    stock: Number(product.stock),
    status: normalizedStatus,
  };
}

export function useProducts() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;

    const load = async () => {
      try {
        setLoading(true);
        const data = await apiRequest<BackendProduct[]>("/products", { method: "GET" });
        if (mounted) {
          setProducts(data.map(mapBackendProduct));
          setError(null);
        }
      } catch (err) {
        if (mounted) {
          setError(err instanceof Error ? err.message : "Failed to load products");
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };

    void load();

    return () => {
      mounted = false;
    };
  }, []);

  return { products, loading, error, setProducts };
}
