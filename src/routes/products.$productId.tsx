import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { ArrowLeft, Star, ShoppingCart, Minus, Plus } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Footer } from "@/components/Footer";
import { useCart } from "@/hooks/useCart";
import { useProducts } from "@/hooks/useProducts";
import { formatINR } from "@/utils/money";

export const Route = createFileRoute("/products/$productId")({
  head: ({ params }) => {
    return {
      meta: [
        { title: `Product ${params.productId} — NeonMart` },
        { name: "description", content: "Browse premium marketplace products." },
        { property: "og:title", content: "Product — NeonMart" },
        { property: "og:description", content: "Browse premium marketplace products." },
      ],
    };
  },
  component: ProductDetailPage,
  notFoundComponent: () => (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <h1 className="text-4xl font-bold">Product not found</h1>
        <Link to="/products" className="text-primary hover:underline mt-4 block">Back to products</Link>
      </div>
    </div>
  ),
});

function ProductDetailPage() {
  const { productId } = Route.useParams();
  const { products, loading, error } = useProducts();
  const product = products.find((currentProduct) => currentProduct.id === productId);
  const { addItem } = useCart();
  const [qty, setQty] = useState(1);

  if (loading) {
    return (
      <div className="min-h-screen pt-28 flex items-center justify-center text-muted-foreground">
        Loading product...
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen pt-28 flex items-center justify-center text-destructive">
        {error}
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-4xl font-bold">Product not found</h1>
          <Link to="/products" className="text-primary hover:underline mt-4 block">Back to products</Link>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="min-h-screen pt-28 pb-16">
        <div className="max-w-6xl mx-auto px-4">
          <Link to="/products" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors mb-8">
            <ArrowLeft className="w-4 h-4" /> Back to products
          </Link>

          <div className="grid md:grid-cols-2 gap-12">
            {/* Image */}
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
              className="glass rounded-3xl overflow-hidden aspect-square"
            >
              <img
                src={product.image}
                alt={product.name}
                className="w-full h-full object-cover"
              />
            </motion.div>

            {/* Details */}
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
              className="flex flex-col justify-center space-y-6"
            >
              <div>
                <p className="text-xs text-primary font-semibold uppercase tracking-widest">{product.category}</p>
                <h1 className="text-3xl md:text-4xl font-bold font-[family-name:var(--font-display)] mt-2">{product.name}</h1>
              </div>

              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={`w-4 h-4 ${i < Math.floor(product.rating) ? "text-chart-5 fill-chart-5" : "text-muted-foreground/30"}`}
                    />
                  ))}
                </div>
                <span className="text-sm text-muted-foreground">{product.rating} rating</span>
              </div>

              <p className="text-muted-foreground leading-relaxed">{product.description}</p>

              <div className="text-4xl font-bold gradient-text">{formatINR(product.price)}</div>

              <div className="flex items-center gap-4">
                <div className="flex items-center glass rounded-xl">
                  <button
                    onClick={() => setQty(Math.max(1, qty - 1))}
                    className="p-3 text-muted-foreground hover:text-foreground transition-colors"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="px-4 font-semibold tabular-nums">{qty}</span>
                  <button
                    onClick={() => setQty(qty + 1)}
                    className="p-3 text-muted-foreground hover:text-foreground transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
                <Button
                  variant="neon"
                  size="lg"
                  className="flex-1"
                  disabled={product.stock === 0}
                  onClick={() => {
                    addItem({
                      id: product.id,
                      name: product.name,
                      price: product.price,
                      image: product.image,
                      quantity: qty,
                    });
                  }}
                >
                  <ShoppingCart className="w-5 h-5" />
                  Add to Cart
                </Button>
              </div>

              <div className="glass rounded-xl p-4 text-sm text-muted-foreground">
                {product.stock > 0 ? (
                  <span className="text-chart-4">✓ In stock — {product.stock} available</span>
                ) : (
                  <span className="text-destructive">✗ Out of stock</span>
                )}
              </div>
            </motion.div>
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
}
