import { createFileRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";
import {
  Package,
  DollarSign,
  ShoppingCart,
  TrendingUp,
  Plus,
  GripVertical,
  AlertTriangle,
  ClipboardList,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Footer } from "@/components/Footer";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { apiRequest } from "@/lib/api";
import { useAuth } from "@/hooks/useAuth";
import { mapBackendProduct, type BackendProduct } from "@/hooks/useProducts";
import type { Product } from "@/lib/mock-products";
import { formatINR } from "@/utils/money";

export const Route = createFileRoute("/seller")({
  head: () => ({
    meta: [
      { title: "Seller Dashboard — NeonMart" },
      { name: "description", content: "Manage your products, orders, and analytics." },
    ],
  }),
  component: SellerDashboard,
});

type Column = "draft" | "published" | "out_of_stock";

type MoneyDetails = {
  amount: number;
  currency: "INR";
  display: string;
};

type SellerAnalytics = {
  total_orders: number;
  gross_revenue: MoneyDetails;
  paid_revenue: MoneyDetails;
  pending_revenue: MoneyDetails;
};

type SellerOrderItem = {
  order_item_id: number;
  product_id: number;
  product_name: string;
  image: string | null;
  quantity: number;
  line_total: MoneyDetails;
};

type SellerOrder = {
  order_id: number;
  user_id: number;
  total_details: MoneyDetails;
  payment_method: "COD" | "UPI" | "CARD";
  payment_status: "PENDING" | "PAID";
  status: string;
  created_at: string;
  items: SellerOrderItem[];
};

const columnConfig: { key: Column; label: string; color: string }[] = [
  { key: "draft", label: "Draft", color: "text-muted-foreground" },
  { key: "published", label: "Published", color: "text-chart-4" },
  { key: "out_of_stock", label: "Out of Stock", color: "text-destructive" },
];

function SellerDashboard() {
  const { user, isAuthenticated } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<SellerOrder[]>([]);
  const [analytics, setAnalytics] = useState<SellerAnalytics | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [statusUpdatingId, setStatusUpdatingId] = useState<string | null>(null);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [stock, setStock] = useState("");
  const [image, setImage] = useState("");
  const [status, setStatus] = useState<Column>("published");

  useEffect(() => {
    let active = true;

    const loadSellerData = async () => {
      if (!isAuthenticated || user?.role !== "seller") {
        setProducts([]);
        setOrders([]);
        setAnalytics(null);
        return;
      }

      setLoading(true);
      setLoadError(null);

      try {
        const [allProducts, sellerOrders, sellerAnalytics] = await Promise.all([
          apiRequest<BackendProduct[]>("/products", { method: "GET" }),
          apiRequest<SellerOrder[]>(`/orders/seller/${user.id}`, { method: "GET" }),
          apiRequest<SellerAnalytics>(`/orders/seller/${user.id}/analytics`, { method: "GET" }),
        ]);

        if (!active) return;

        const ownedProducts = allProducts
          .filter((product) => product.seller_id === user.id)
          .map(mapBackendProduct);

        setProducts(ownedProducts);
        setOrders(sellerOrders);
        setAnalytics(sellerAnalytics);
      } catch (error) {
        if (active) {
          setProducts([]);
          setOrders([]);
          setAnalytics(null);
          setLoadError(error instanceof Error ? error.message : "Failed to load seller dashboard");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    void loadSellerData();

    return () => {
      active = false;
    };
  }, [isAuthenticated, user]);

  const handleDragStart = (id: string) => setDraggedId(id);

  const handleDrop = async (targetColumn: Column) => {
    if (!draggedId) return;

    const currentProduct = products.find((product) => product.id === draggedId);
    if (!currentProduct || !user) {
      setDraggedId(null);
      return;
    }

    if (currentProduct.status === targetColumn) {
      setDraggedId(null);
      return;
    }

    setStatusUpdatingId(draggedId);
    setProducts((prev) => prev.map((p) => (p.id === draggedId ? { ...p, status: targetColumn } : p)));

    try {
      const updated = await apiRequest<BackendProduct>(`/products/${draggedId}`, {
        method: "PUT",
        body: JSON.stringify({
          sellerId: user.id,
          status: targetColumn,
        }),
      });

      const mapped = mapBackendProduct(updated);
      setProducts((prev) => prev.map((p) => (p.id === draggedId ? { ...p, ...mapped } : p)));
    } catch {
      setProducts((prev) => prev.map((p) => (p.id === draggedId ? currentProduct : p)));
    } finally {
      setStatusUpdatingId(null);
    }

    setDraggedId(null);
  };

  const statsData = useMemo(() => {
    const publishedProducts = products.filter((product) => product.status === "published").length;
    const lowStockCount = products.filter((product) => product.stock > 0 && product.stock <= 5).length;

    return [
      {
        label: "Gross Revenue",
        value: analytics?.gross_revenue.display ?? formatINR(0),
        icon: DollarSign,
        change: `Paid ${analytics?.paid_revenue.display ?? formatINR(0)}`,
      },
      {
        label: "Total Orders",
        value: String(analytics?.total_orders ?? 0),
        icon: ShoppingCart,
        change: `Pending ${analytics?.pending_revenue.display ?? formatINR(0)}`,
      },
      {
        label: "Published Products",
        value: String(publishedProducts),
        icon: Package,
        change: `${products.length} total listed`,
      },
      {
        label: "Low Stock Alerts",
        value: String(lowStockCount),
        icon: TrendingUp,
        change: lowStockCount > 0 ? "Restock recommended" : "Healthy inventory",
      },
    ];
  }, [analytics, products]);

  const lowStockProducts = useMemo(
    () => products.filter((product) => product.stock > 0 && product.stock <= 5),
    [products]
  );

  const handleAddProduct = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    setFormError(null);

    try {
      const created = await apiRequest<BackendProduct>("/products", {
        method: "POST",
        body: JSON.stringify({
          name,
          description,
          price: Number(price),
          stock: Number(stock),
          image,
          sellerId: user?.id,
          status,
        }),
      });

      setProducts((prev) => [...prev, mapBackendProduct(created)]);
      setIsAddOpen(false);
      setName("");
      setDescription("");
      setPrice("");
      setStock("");
      setImage("");
      setStatus("published");
    } catch (error) {
      setFormError(error instanceof Error ? error.message : "Failed to add product");
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <div className="min-h-screen pt-28 pb-16">
        <div className="max-w-7xl mx-auto px-4">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center justify-between mb-10"
          >
            <div>
              <h1 className="text-4xl font-bold font-[family-name:var(--font-display)]">Seller Dashboard</h1>
              <p className="text-muted-foreground mt-1">Manage your storefront</p>
            </div>
            <Button variant="neon" onClick={() => setIsAddOpen(true)} disabled={!isAuthenticated || user?.role !== "seller"}>
              <Plus className="w-4 h-4" /> Add Product
            </Button>
          </motion.div>

          {/* Stats */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
            {statsData.map((stat, i) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.08 }}
                className="glass rounded-2xl p-5"
              >
                <div className="flex items-center justify-between mb-3">
                  <stat.icon className="w-5 h-5 text-primary" />
                  <span className="text-xs font-medium text-muted-foreground">{stat.change}</span>
                </div>
                <p className="text-2xl font-bold font-[family-name:var(--font-display)]">{stat.value}</p>
                <p className="text-xs text-muted-foreground mt-1">{stat.label}</p>
              </motion.div>
            ))}
          </div>

          {loadError && (
            <div className="mb-8 rounded-2xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive">
              {loadError}
            </div>
          )}

          {lowStockProducts.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-10 rounded-2xl border border-amber-300/40 bg-amber-100/10 px-5 py-4"
            >
              <div className="flex items-center gap-2 mb-2">
                <AlertTriangle className="w-4 h-4 text-amber-500" />
                <p className="font-semibold">Low Stock Warnings</p>
              </div>
              <p className="text-sm text-muted-foreground mb-3">These products are running low and may soon go out of stock.</p>
              <div className="flex flex-wrap gap-2">
                {lowStockProducts.map((product) => (
                  <span key={product.id} className="text-xs rounded-full bg-background/80 border border-border px-3 py-1">
                    {product.name} ({product.stock} left)
                  </span>
                ))}
              </div>
            </motion.div>
          )}

          {/* Kanban Board */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <h2 className="text-2xl font-bold font-[family-name:var(--font-display)] mb-6">Product Board</h2>
            <div className="grid md:grid-cols-3 gap-6">
              {columnConfig.map((col) => {
                const colProducts = products.filter((p) => p.status === col.key);
                return (
                  <div
                    key={col.key}
                    className="glass-subtle rounded-2xl p-4 min-h-[300px]"
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={() => {
                      void handleDrop(col.key);
                    }}
                  >
                    <div className="flex items-center justify-between mb-4">
                      <h3 className={`font-semibold font-[family-name:var(--font-display)] ${col.color}`}>
                        {col.label}
                      </h3>
                      <span className="text-xs text-muted-foreground glass rounded-full px-2 py-0.5">
                        {colProducts.length}
                      </span>
                    </div>
                    <div className="space-y-3">
                      {colProducts.map((product) => (
                        <motion.div
                          key={product.id}
                          layout
                          draggable
                          onDragStart={() => handleDragStart(product.id)}
                          className="glass rounded-xl p-3 cursor-grab active:cursor-grabbing hover:border-primary/30 transition-colors"
                        >
                          <div className="flex items-center gap-3">
                            <GripVertical className="w-4 h-4 text-muted-foreground/40 shrink-0" />
                            <img
                              src={product.image}
                              alt={product.name}
                              className="w-10 h-10 rounded-lg object-cover shrink-0"
                            />
                            <div className="min-w-0 flex-1">
                              <p className="text-sm font-medium truncate">{product.name}</p>
                              <p className="text-xs text-muted-foreground">{formatINR(product.price)}</p>
                            </div>
                            {statusUpdatingId === product.id && (
                              <span className="text-[10px] rounded-full border border-border px-2 py-0.5 text-muted-foreground">
                                syncing
                              </span>
                            )}
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35 }}
            className="mt-10"
          >
            <div className="flex items-center gap-2 mb-4">
              <ClipboardList className="w-5 h-5 text-primary" />
              <h2 className="text-2xl font-bold font-[family-name:var(--font-display)]">Order Management</h2>
            </div>

            {loading ? (
              <p className="text-sm text-muted-foreground">Loading seller orders...</p>
            ) : orders.length === 0 ? (
              <p className="text-sm text-muted-foreground glass rounded-xl p-4">No orders yet for your products.</p>
            ) : (
              <div className="space-y-4">
                {orders.slice(0, 8).map((order) => (
                  <div key={order.order_id} className="glass rounded-2xl p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                      <p className="font-semibold">Order #{order.order_id}</p>
                      <div className="flex items-center gap-2 text-xs">
                        <span className="rounded-full border border-border px-2 py-0.5">{order.payment_method}</span>
                        <span
                          className={`rounded-full px-2 py-0.5 ${
                            order.payment_status === "PAID"
                              ? "bg-chart-4/15 text-chart-4"
                              : "bg-amber-100/20 text-amber-500"
                          }`}
                        >
                          {order.payment_status}
                        </span>
                        <span className="rounded-full border border-border px-2 py-0.5">Buyer #{order.user_id}</span>
                      </div>
                    </div>
                    <div className="space-y-2">
                      {order.items.map((item) => (
                        <div key={item.order_item_id} className="flex items-center justify-between text-sm">
                          <span className="text-muted-foreground">
                            {item.product_name} x {item.quantity}
                          </span>
                          <span className="font-medium">{item.line_total.display}</span>
                        </div>
                      ))}
                    </div>
                    <div className="mt-3 pt-3 border-t border-border flex justify-between text-sm">
                      <span className="text-muted-foreground">Order Total</span>
                      <span className="font-semibold">{order.total_details.display}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        </div>
      </div>
      <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Product</DialogTitle>
            <DialogDescription>Create a new seller product in MySQL and publish it immediately.</DialogDescription>
          </DialogHeader>

          <form className="space-y-4" onSubmit={handleAddProduct}>
            <div className="space-y-2">
              <Label htmlFor="product-name">Name</Label>
              <Input id="product-name" value={name} onChange={(event) => setName(event.target.value)} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="product-description">Description</Label>
              <Input id="product-description" value={description} onChange={(event) => setDescription(event.target.value)} required />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="product-price">Price</Label>
                <Input id="product-price" type="number" min="1" value={price} onChange={(event) => setPrice(event.target.value)} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="product-stock">Stock</Label>
                <Input id="product-stock" type="number" min="0" value={stock} onChange={(event) => setStock(event.target.value)} required />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="product-image">Image URL</Label>
              <Input id="product-image" value={image} onChange={(event) => setImage(event.target.value)} placeholder="https://..." />
            </div>
            <div className="space-y-2">
              <Label htmlFor="product-status">Initial Status</Label>
              <select
                id="product-status"
                value={status}
                onChange={(event) => setStatus(event.target.value as Column)}
                className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm"
              >
                <option value="draft">Draft</option>
                <option value="published">Published</option>
                <option value="out_of_stock">Out of stock</option>
              </select>
            </div>
            {formError && <p className="text-sm text-destructive">{formError}</p>}
            <DialogFooter>
              <Button type="submit" variant="neon" disabled={saving} className="w-full">
                {saving ? "Saving..." : "Create Product"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
      <Footer />
    </>
  );
}
