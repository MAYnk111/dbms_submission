import { motion } from "framer-motion";
import { ArrowRight, Zap, Shield, Truck } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { ProductCard } from "@/components/ProductCard";
import { useProducts } from "@/hooks/useProducts";

const fadeUp = {
  hidden: { opacity: 0, y: 40 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.1, duration: 0.6, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] },
  }),
};

const features = [
  { icon: Zap, title: "Lightning Fast", desc: "Same-day processing on all orders" },
  { icon: Shield, title: "Secure Payments", desc: "End-to-end encrypted transactions" },
  { icon: Truck, title: "Free Shipping", desc: "On orders over ₹999" },
];

export function HeroSection() {
  const { products } = useProducts();
  const featuredProducts = products.filter((product) => product.status === "published").slice(0, 4);

  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden pt-24 pb-16">
      {/* Background effects */}
      <div className="absolute inset-0 grid-pattern opacity-50" />
      <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full bg-primary/10 blur-[120px]" />
      <div className="absolute bottom-1/4 right-1/4 w-80 h-80 rounded-full bg-neon-blue/10 blur-[100px]" />

      <div className="relative z-10 max-w-7xl mx-auto px-4 text-center">
        <motion.div
          initial="hidden"
          animate="visible"
          className="space-y-6"
        >
          <motion.div
            variants={fadeUp}
            custom={0}
            className="inline-flex items-center gap-2 glass rounded-full px-4 py-1.5 text-xs font-medium text-muted-foreground"
          >
            <span className="w-2 h-2 rounded-full gradient-primary animate-pulse" />
            New arrivals just dropped
          </motion.div>

          <motion.h1
            variants={fadeUp}
            custom={1}
            className="text-5xl md:text-7xl lg:text-8xl font-bold tracking-tight leading-[0.9]"
          >
            <span className="block text-foreground">The Future of</span>
            <span className="block gradient-text neon-text mt-2">Tech Shopping</span>
          </motion.h1>

          <motion.p
            variants={fadeUp}
            custom={2}
            className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto"
          >
            Discover premium tech products from independent sellers.
            A marketplace designed for the next generation.
          </motion.p>

          <motion.div variants={fadeUp} custom={3} className="flex items-center justify-center gap-4 pt-4">
            <Link to="/products">
              <Button variant="neon" size="xl">
                Browse Products
                <ArrowRight className="w-5 h-5" />
              </Button>
            </Link>
            <Link to="/seller">
              <Button variant="glass" size="lg">
                Start Selling
              </Button>
            </Link>
          </motion.div>
        </motion.div>

        {/* Feature pills */}
        <motion.div
          initial="hidden"
          animate="visible"
          className="flex flex-wrap justify-center gap-4 mt-20"
        >
          {features.map((f, i) => (
            <motion.div
              key={f.title}
              variants={fadeUp}
              custom={i + 4}
              className="glass rounded-xl px-5 py-3 flex items-center gap-3"
            >
              <f.icon className="w-5 h-5 text-primary" />
              <div className="text-left">
                <p className="text-sm font-semibold text-foreground">{f.title}</p>
                <p className="text-xs text-muted-foreground">{f.desc}</p>
              </div>
            </motion.div>
          ))}
        </motion.div>

        {/* Featured products */}
        <motion.div
          initial={{ opacity: 0, y: 60 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8, duration: 0.8 }}
          className="mt-24"
        >
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl md:text-3xl font-bold font-[family-name:var(--font-display)]">
              Featured Products
            </h2>
            <Link to="/products" className="text-sm text-primary hover:underline flex items-center gap-1">
              View all <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredProducts.map((product, i) => (
              <ProductCard key={product.id} product={product} index={i} />
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
