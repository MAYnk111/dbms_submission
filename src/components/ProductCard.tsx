import { motion } from "framer-motion";
import { Star, ShoppingCart } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { useCart } from "@/hooks/useCart";
import type { Product } from "@/lib/mock-products";
import { formatINR } from "@/utils/money";

export function ProductCard({ product, index = 0 }: { product: Product; index?: number }) {
  const { addItem } = useCart();

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.08, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      whileHover={{ y: -6 }}
      className="group glass rounded-2xl overflow-hidden"
    >
      <Link to="/products/$productId" params={{ productId: product.id }} className="block">
        <div className="relative aspect-square overflow-hidden bg-secondary">
          <img
            src={product.image}
            alt={product.name}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-background/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          {product.stock === 0 && (
            <div className="absolute top-3 left-3 bg-destructive/90 text-destructive-foreground text-xs font-bold px-2 py-1 rounded-lg">
              Sold Out
            </div>
          )}
          <div className="absolute top-3 right-3 glass-subtle rounded-lg px-2 py-1 text-xs font-medium flex items-center gap-1">
            <Star className="w-3 h-3 text-chart-5 fill-chart-5" />
            {product.rating}
          </div>
        </div>
      </Link>

      <div className="p-4 space-y-3">
        <div>
          <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider">{product.category}</p>
          <Link to="/products/$productId" params={{ productId: product.id }}>
            <h3 className="font-[family-name:var(--font-display)] font-semibold text-foreground mt-1 group-hover:text-primary transition-colors">
              {product.name}
            </h3>
          </Link>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-xl font-bold gradient-text">{formatINR(product.price)}</span>
          <Button
            variant="neon"
            size="sm"
            disabled={product.stock === 0}
            onClick={(e) => {
              e.preventDefault();
              addItem({ id: product.id, name: product.name, price: product.price, image: product.image });
            }}
          >
            <ShoppingCart className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </motion.div>
  );
}
