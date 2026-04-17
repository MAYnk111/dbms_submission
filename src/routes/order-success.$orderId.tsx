import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { CheckCircle2, ArrowRight, Package } from "lucide-react";
import { useEffect, useState } from "react";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { apiRequest } from "@/lib/api";

type OrderItem = {
  id: number;
  product_id: number;
  name: string;
  image: string | null;
  quantity: number;
  price_details: { display: string };
  line_total: { display: string };
};

type OrderResponse = {
  order: {
    id: number;
    address: string;
    total_amount: number;
    total_details: { display: string };
    payment_method: "COD" | "UPI" | "CARD";
    payment_status: "PENDING" | "PAID";
    status: string;
    created_at: string;
  };
  items: OrderItem[];
};

export const Route = createFileRoute("/order-success/$orderId")({
  head: ({ params }) => ({
    meta: [
      { title: `Order ${params.orderId} Placed — NeonMart` },
      { name: "description", content: "Your order has been placed successfully." },
    ],
  }),
  component: OrderSuccessPage,
});

function OrderSuccessPage() {
  const { orderId } = Route.useParams();
  const [orderData, setOrderData] = useState<OrderResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;

    const loadOrder = async () => {
      try {
        setLoading(true);
        const data = await apiRequest<OrderResponse>(`/orders/${orderId}`, { method: "GET" });
        if (mounted) {
          setOrderData(data);
        }
      } catch (err) {
        if (mounted) {
          setError(err instanceof Error ? err.message : "Failed to load order");
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };

    void loadOrder();

    return () => {
      mounted = false;
    };
  }, [orderId]);

  return (
    <>
      <div className="min-h-screen pt-28 pb-16">
        <div className="max-w-4xl mx-auto px-4">
          {loading ? (
            <div className="py-20 text-center text-muted-foreground">Loading your order...</div>
          ) : error ? (
            <div className="glass rounded-3xl p-8 text-center text-destructive">{error}</div>
          ) : orderData ? (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-6"
            >
              <div className="glass rounded-3xl p-8 text-center space-y-4">
                <div className="mx-auto w-16 h-16 rounded-full bg-chart-4/15 flex items-center justify-center">
                  <CheckCircle2 className="w-8 h-8 text-chart-4" />
                </div>
                <div>
                  <h1 className="text-4xl font-bold font-[family-name:var(--font-display)]">Order placed</h1>
                  <p className="text-muted-foreground mt-2">Your checkout is complete. We are preparing your items now.</p>
                </div>
                <div className="inline-flex items-center gap-2 rounded-full border border-border bg-background/60 px-4 py-2 text-sm">
                  <Package className="w-4 h-4 text-primary" />
                  Order #{orderData.order.id}
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                <div className="glass rounded-3xl p-6 space-y-4">
                  <h2 className="font-semibold font-[family-name:var(--font-display)] text-lg">Delivery details</h2>
                  <div className="space-y-3 text-sm text-muted-foreground">
                    <div>
                      <p className="text-xs uppercase tracking-wider">Address</p>
                      <p className="mt-1 whitespace-pre-wrap text-foreground">{orderData.order.address}</p>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Payment</span>
                      <span className="text-foreground">{orderData.order.payment_method}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Status</span>
                      <span className="text-foreground">{orderData.order.status}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Total</span>
                      <span className="text-foreground font-semibold">{orderData.order.total_details.display}</span>
                    </div>
                  </div>
                </div>

                <div className="glass rounded-3xl p-6 space-y-4">
                  <h2 className="font-semibold font-[family-name:var(--font-display)] text-lg">Items</h2>
                  <div className="space-y-3">
                    {orderData.items.map((item) => (
                      <div key={item.id} className="flex items-center justify-between gap-4 rounded-xl border border-border bg-background/50 p-3">
                        <div>
                          <p className="font-medium">{item.name}</p>
                          <p className="text-xs text-muted-foreground">Qty {item.quantity}</p>
                        </div>
                        <div className="text-right text-sm">
                          <p>{item.line_total.display}</p>
                          <p className="text-xs text-muted-foreground">{item.price_details.display} each</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <Link to="/order-tracking/$orderId" params={{ orderId }}>
                  <Button variant="neon" size="lg" className="w-full sm:w-auto">
                    Track order <ArrowRight className="w-4 h-4" />
                  </Button>
                </Link>
                <Link to="/products">
                  <Button variant="outline" size="lg" className="w-full sm:w-auto">
                    Continue shopping
                  </Button>
                </Link>
              </div>
            </motion.div>
          ) : null}
        </div>
      </div>
      <Footer />
    </>
  );
}