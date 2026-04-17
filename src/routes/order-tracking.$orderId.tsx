import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { RefreshCw, Truck, PackageCheck, CircleDot, ArrowRight } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { apiRequest } from "@/lib/api";

type OrderTrackingResponse = {
  order: {
    id: number;
    address: string;
    total_details: { display: string };
    payment_method: "COD" | "UPI" | "CARD";
    payment_status: "PENDING" | "PAID";
    status: "PLACED" | "SHIPPED" | "DELIVERED";
    created_at: string;
  };
  items: Array<{
    id: number;
    name: string;
    quantity: number;
    line_total: { display: string };
  }>;
};

const statusSteps = ["PLACED", "SHIPPED", "DELIVERED"] as const;

export const Route = createFileRoute("/order-tracking/$orderId")({
  head: ({ params }) => ({
    meta: [
      { title: `Track Order ${params.orderId} — NeonMart` },
      { name: "description", content: "Track your order status." },
    ],
  }),
  component: OrderTrackingPage,
});

function OrderTrackingPage() {
  const { orderId } = Route.useParams();
  const [orderData, setOrderData] = useState<OrderTrackingResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshTick, setRefreshTick] = useState(0);

  useEffect(() => {
    let mounted = true;

    const loadOrder = async () => {
      try {
        setLoading(true);
        const data = await apiRequest<OrderTrackingResponse>(`/orders/${orderId}`, { method: "GET" });
        if (mounted) {
          setOrderData(data);
        }
      } catch (err) {
        if (mounted) {
          setError(err instanceof Error ? err.message : "Failed to load tracking data");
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
  }, [orderId, refreshTick]);

  const activeIndex = useMemo(() => {
    if (!orderData) return 0;
    return Math.max(statusSteps.indexOf(orderData.order.status), 0);
  }, [orderData]);

  return (
    <>
      <div className="min-h-screen pt-28 pb-16">
        <div className="max-w-4xl mx-auto px-4 space-y-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center justify-between gap-4"
          >
            <div>
              <h1 className="text-4xl font-bold font-[family-name:var(--font-display)]">Track Order</h1>
              <p className="text-muted-foreground mt-1">See the current fulfillment status for your order.</p>
            </div>
            <Button variant="outline" onClick={() => setRefreshTick((value) => value + 1)} disabled={loading}>
              <RefreshCw className="w-4 h-4" /> Refresh
            </Button>
          </motion.div>

          {loading ? (
            <div className="py-20 text-center text-muted-foreground">Loading tracking details...</div>
          ) : error ? (
            <div className="glass rounded-3xl p-8 text-center text-destructive">{error}</div>
          ) : orderData ? (
            <div className="space-y-6">
              <div className="glass rounded-3xl p-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-xs uppercase tracking-wider text-muted-foreground">Order</p>
                    <p className="text-2xl font-semibold mt-1">#{orderData.order.id}</p>
                  </div>
                  <div className="rounded-full border border-border bg-background/60 px-3 py-1 text-sm">
                    {orderData.order.status}
                  </div>
                </div>

                <div className="mt-6 grid gap-3 md:grid-cols-3">
                  {statusSteps.map((step, index) => {
                    const completed = index <= activeIndex;
                    const active = index === activeIndex;
                    return (
                      <div
                        key={step}
                        className={`rounded-2xl border p-4 transition-colors ${
                          completed ? "border-chart-4/40 bg-chart-4/10" : "border-border bg-background/40"
                        } ${active ? "shadow-[var(--neon-glow)]" : ""}`}
                      >
                        <div className="flex items-center gap-2 mb-2">
                          {step === "PLACED" && <CircleDot className="w-4 h-4" />}
                          {step === "SHIPPED" && <Truck className="w-4 h-4" />}
                          {step === "DELIVERED" && <PackageCheck className="w-4 h-4" />}
                          <span className="font-medium">{step}</span>
                        </div>
                        <p className="text-xs text-muted-foreground">
                          {step === "PLACED" && "Order received and waiting for fulfillment."}
                          {step === "SHIPPED" && "Package dispatched from the warehouse."}
                          {step === "DELIVERED" && "Package delivered successfully."}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                <div className="glass rounded-3xl p-6 space-y-4">
                  <h2 className="font-semibold font-[family-name:var(--font-display)] text-lg">Delivery address</h2>
                  <p className="whitespace-pre-wrap text-sm text-muted-foreground">{orderData.order.address}</p>
                </div>

                <div className="glass rounded-3xl p-6 space-y-4">
                  <h2 className="font-semibold font-[family-name:var(--font-display)] text-lg">Order details</h2>
                  <div className="space-y-2 text-sm text-muted-foreground">
                    <div className="flex items-center justify-between">
                      <span>Payment</span>
                      <span className="text-foreground">{orderData.order.payment_method}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Payment status</span>
                      <span className="text-foreground">{orderData.order.payment_status}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Total</span>
                      <span className="text-foreground font-semibold">{orderData.order.total_details.display}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="glass rounded-3xl p-6 space-y-4">
                <h2 className="font-semibold font-[family-name:var(--font-display)] text-lg">Items</h2>
                <div className="space-y-3">
                  {orderData.items.map((item) => (
                    <div key={item.id} className="flex items-center justify-between rounded-xl border border-border bg-background/50 p-3">
                      <div>
                        <p className="font-medium">{item.name}</p>
                        <p className="text-xs text-muted-foreground">Quantity {item.quantity}</p>
                      </div>
                      <p className="text-sm font-medium">{item.line_total.display}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex justify-center gap-3">
                <Link to="/products">
                  <Button variant="outline">
                    Continue shopping <ArrowRight className="w-4 h-4" />
                  </Button>
                </Link>
              </div>
            </div>
          ) : null}
        </div>
      </div>
      <Footer />
    </>
  );
}