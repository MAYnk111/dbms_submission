import { createFileRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { Package, DollarSign, ShoppingCart, TrendingUp, Plus, GripVertical } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Footer } from "@/components/Footer";
import { PRODUCTS, type Product } from "@/lib/mock-products";
import { useState } from "react";

export const Route = createFileRoute("/seller")({
  head: () => ({
    meta: [
      { title: "Seller Dashboard — NeonMart" },
      { name: "description", content: "Manage your products, orders, and analytics." },
    ],
  }),
  component: SellerDashboard,
});

const stats = [
  { label: "Total Revenue", value: "$12,450", icon: DollarSign, change: "+12.5%" },
  { label: "Total Orders", value: "156", icon: ShoppingCart, change: "+8.2%" },
  { label: "Products", value: "8", icon: Package, change: "+2" },
  { label: "Conversion", value: "3.2%", icon: TrendingUp, change: "+0.4%" },
];

type Column = "draft" | "published" | "out_of_stock";

const columnConfig: { key: Column; label: string; color: string }[] = [
  { key: "draft", label: "Draft", color: "text-muted-foreground" },
  { key: "published", label: "Published", color: "text-chart-4" },
  { key: "out_of_stock", label: "Out of Stock", color: "text-destructive" },
];

function SellerDashboard() {
  const [products, setProducts] = useState<Product[]>(PRODUCTS);
  const [draggedId, setDraggedId] = useState<string | null>(null);

  const handleDragStart = (id: string) => setDraggedId(id);

  const handleDrop = (targetColumn: Column) => {
    if (!draggedId) return;
    setProducts((prev) =>
      prev.map((p) => (p.id === draggedId ? { ...p, status: targetColumn } : p))
    );
    setDraggedId(null);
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
            <Button variant="neon">
              <Plus className="w-4 h-4" /> Add Product
            </Button>
          </motion.div>

          {/* Stats */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
            {stats.map((stat, i) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.08 }}
                className="glass rounded-2xl p-5"
              >
                <div className="flex items-center justify-between mb-3">
                  <stat.icon className="w-5 h-5 text-primary" />
                  <span className="text-xs font-medium text-chart-4">{stat.change}</span>
                </div>
                <p className="text-2xl font-bold font-[family-name:var(--font-display)]">{stat.value}</p>
                <p className="text-xs text-muted-foreground mt-1">{stat.label}</p>
              </motion.div>
            ))}
          </div>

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
                    onDrop={() => handleDrop(col.key)}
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
                              <p className="text-xs text-muted-foreground">${product.price}</p>
                            </div>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </motion.div>
        </div>
      </div>
      <Footer />
    </>
  );
}
