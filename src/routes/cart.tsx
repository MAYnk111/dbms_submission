import { createFileRoute, Link } from "@tanstack/react-router";
import { motion, AnimatePresence } from "framer-motion";
import { Trash2, Minus, Plus, ShoppingBag, ArrowRight, Check } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Footer } from "@/components/Footer";
import { useCart } from "@/hooks/useCart";
import { useAuth } from "@/hooks/useAuth";
import { apiRequest } from "@/lib/api";
import { formatINR } from "@/utils/money";
import { useNavigate } from "@tanstack/react-router";

export const Route = createFileRoute("/cart")({
  head: () => ({
    meta: [
      { title: "Cart — NeonMart" },
      { name: "description", content: "Review your cart and checkout." },
    ],
  }),
  component: CartPage,
});

function CartPage() {
  const { items, removeItem, updateQuantity, totalPrice, clearCart } = useCart();
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [checkoutStep, setCheckoutStep] = useState<1 | 2 | 3>(1);
  const [address, setAddress] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"COD" | "UPI" | "CARD" | "">("");
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [checkingOut, setCheckingOut] = useState(false);

  const shippingCharge = totalPrice >= 999 ? 0 : 99;
  const checkoutAmount = totalPrice + shippingCharge;
  const stepLabels = ["Address", "Payment", "Confirm"];

  const validateStep = (step: 1 | 2 | 3) => {
    if (step === 1) {
      return address.trim().length < 10 ? "Enter a full delivery address." : null;
    }

    if (step === 2) {
      return paymentMethod ? null : "Select a payment method.";
    }

    return null;
  };

  const goToNextStep = () => {
    const validationError = validateStep(checkoutStep);
    if (validationError) {
      setCheckoutError(validationError);
      return;
    }

    setCheckoutError(null);
    setCheckoutStep((currentStep) => (Math.min(currentStep + 1, 3) as 1 | 2 | 3));
  };

  const goToPreviousStep = () => {
    setCheckoutError(null);
    setCheckoutStep((currentStep) => (Math.max(currentStep - 1, 1) as 1 | 2 | 3));
  };

  const handleCheckout = async () => {
    if (!isAuthenticated || !user) {
      setCheckoutError("Sign in first to place an order.");
      return;
    }

    const addressError = validateStep(1);
    const paymentError = validateStep(2);
    const validationError = addressError || paymentError;
    if (validationError) {
      setCheckoutError(validationError);
      return;
    }

    setCheckingOut(true);
    setCheckoutError(null);

    try {
      const createdOrder = await apiRequest<{ order: { id: number } }>("/orders", {
        method: "POST",
        body: JSON.stringify({
          userId: user.id,
          paymentMethod,
          address: address.trim(),
        }),
      });

      await clearCart(false);
      await navigate({
        to: "/order-success/$orderId",
        params: { orderId: String(createdOrder.order.id) },
      });
    } catch (error) {
      setCheckoutError(error instanceof Error ? error.message : "Checkout failed");
    } finally {
      setCheckingOut(false);
    }
  };

  return (
    <>
      <div className="min-h-screen pt-28 pb-16">
        <div className="max-w-4xl mx-auto px-4">
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl font-bold font-[family-name:var(--font-display)] mb-8"
          >
            Your Cart
          </motion.h1>

          {items.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-20"
            >
              <ShoppingBag className="w-16 h-16 mx-auto text-muted-foreground/30 mb-4" />
              <p className="text-xl text-muted-foreground">Your cart is empty</p>
              <Link to="/products">
                <Button variant="neon" className="mt-6">
                  Browse Products <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
            </motion.div>
          ) : (
            <div className="grid lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 space-y-4">
                <AnimatePresence mode="popLayout">
                  {items.map((item) => (
                    <motion.div
                      key={item.id}
                      layout
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 20, scale: 0.95 }}
                      className="glass rounded-2xl p-4 flex items-center gap-4"
                    >
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-20 h-20 rounded-xl object-cover"
                      />
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold font-[family-name:var(--font-display)] truncate">{item.name}</h3>
                        <p className="text-primary font-bold mt-1">{formatINR(item.price)}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          className="p-1.5 rounded-lg bg-secondary text-muted-foreground hover:text-foreground transition-colors"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-8 text-center font-semibold tabular-nums text-sm">{item.quantity}</span>
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          className="p-1.5 rounded-lg bg-secondary text-muted-foreground hover:text-foreground transition-colors"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <button
                        onClick={() => removeItem(item.id)}
                        className="p-2 text-muted-foreground hover:text-destructive transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>

              {/* Summary */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="glass rounded-2xl p-6 h-fit space-y-4 sticky top-28"
              >
                <div className="flex items-center justify-between gap-3">
                  <h2 className="font-bold font-[family-name:var(--font-display)] text-lg">Checkout</h2>
                  <span className="text-xs rounded-full border border-border px-2 py-1 text-muted-foreground">
                    Step {checkoutStep} of 3
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  {stepLabels.map((label, index) => {
                    const stepNumber = (index + 1) as 1 | 2 | 3;
                    const isActive = checkoutStep === stepNumber;
                    const isDone = checkoutStep > stepNumber;

                    return (
                      <button
                        key={label}
                        type="button"
                        onClick={() => {
                          if (isDone || isActive) {
                            setCheckoutStep(stepNumber);
                            setCheckoutError(null);
                          }
                        }}
                        className={`rounded-xl border px-3 py-2 text-xs font-medium transition-colors ${
                          isActive
                            ? "border-primary bg-primary/10 text-foreground"
                            : isDone
                              ? "border-chart-4/40 bg-chart-4/10 text-chart-4"
                              : "border-border bg-background text-muted-foreground"
                        }`}
                      >
                        {isDone ? <Check className="w-3.5 h-3.5 mx-auto mb-1" /> : null}
                        {label}
                      </button>
                    );
                  })}
                </div>

                <div className="space-y-2 text-sm">
                  <div className="flex justify-between text-muted-foreground">
                    <span>Subtotal</span>
                    <span>{formatINR(totalPrice)}</span>
                  </div>
                  <div className="flex justify-between text-muted-foreground">
                    <span>Shipping</span>
                    <span>{shippingCharge === 0 ? "Free" : formatINR(shippingCharge)}</span>
                  </div>
                  <div className="border-t border-border pt-2 flex justify-between font-bold text-foreground text-base">
                    <span>Total</span>
                    <span className="gradient-text">{formatINR(checkoutAmount)}</span>
                  </div>
                </div>
                {checkoutError && <p className="text-sm text-destructive">{checkoutError}</p>}
                <AnimatePresence mode="wait">
                  {checkoutStep === 1 && (
                    <motion.div
                      key="step-1"
                      initial={{ opacity: 0, x: -16 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 16 }}
                      className="space-y-3"
                    >
                      <div className="space-y-1">
                        <p className="text-xs uppercase tracking-wider text-muted-foreground">Delivery address</p>
                        <textarea
                          value={address}
                          onChange={(event) => setAddress(event.target.value)}
                          rows={5}
                          placeholder="House no., street, city, state, PIN code"
                          className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm outline-none focus:border-primary resize-none"
                        />
                      </div>
                      <p className="text-xs text-muted-foreground">We’ll use this address to place and track your order.</p>
                    </motion.div>
                  )}

                  {checkoutStep === 2 && (
                    <motion.div
                      key="step-2"
                      initial={{ opacity: 0, x: -16 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 16 }}
                      className="space-y-3"
                    >
                      <p className="text-xs uppercase tracking-wider text-muted-foreground">Select payment method</p>
                      <div className="grid grid-cols-3 gap-2">
                        {(["COD", "UPI", "CARD"] as const).map((method) => (
                          <button
                            key={method}
                            type="button"
                            onClick={() => setPaymentMethod(method)}
                            className={`rounded-xl border px-3 py-3 text-sm font-medium transition-colors ${
                              paymentMethod === method
                                ? "border-primary bg-primary/10 text-foreground"
                                : "border-border bg-background text-muted-foreground hover:text-foreground"
                            }`}
                          >
                            {method}
                          </button>
                        ))}
                      </div>
                      <div className="rounded-xl border border-border bg-secondary/40 px-3 py-3 text-xs text-muted-foreground">
                        {paymentMethod === "COD" && "Cash on delivery will be collected when the parcel arrives."}
                        {paymentMethod === "UPI" && "Choose UPI, then confirm your order in the next step."}
                        {paymentMethod === "CARD" && "Choose CARD, then confirm your order in the next step."}
                        {!paymentMethod && "Select a payment method to continue."}
                      </div>
                    </motion.div>
                  )}

                  {checkoutStep === 3 && (
                    <motion.div
                      key="step-3"
                      initial={{ opacity: 0, x: -16 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 16 }}
                      className="space-y-4"
                    >
                      <div className="rounded-xl border border-border bg-background/60 p-3 space-y-3">
                        <div>
                          <p className="text-xs uppercase tracking-wider text-muted-foreground">Address</p>
                          <p className="text-sm mt-1 whitespace-pre-wrap">{address.trim()}</p>
                        </div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs uppercase tracking-wider text-muted-foreground">Payment</span>
                          <span className="rounded-full border border-border px-2 py-1 text-xs">{paymentMethod}</span>
                        </div>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        Review the address and payment method before placing the order.
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>

                <div className="flex gap-2 pt-1">
                  {checkoutStep > 1 ? (
                    <Button type="button" variant="outline" className="flex-1" onClick={goToPreviousStep} disabled={checkingOut}>
                      Back
                    </Button>
                  ) : (
                    <Button type="button" variant="outline" className="flex-1" onClick={() => clearCart(false)} disabled={checkingOut}>
                      Clear cart
                    </Button>
                  )}

                  {checkoutStep < 3 ? (
                    <Button type="button" variant="neon" className="flex-1" onClick={goToNextStep} disabled={checkingOut}>
                      Continue
                    </Button>
                  ) : (
                    <Button variant="neon" size="lg" className="flex-1" onClick={handleCheckout} disabled={checkingOut || items.length === 0}>
                      {checkingOut ? "Placing order..." : "Place order"}
                    </Button>
                  )}
                </div>
              </motion.div>
            </div>
          )}
        </div>
      </div>
      <Footer />
    </>
  );
}
