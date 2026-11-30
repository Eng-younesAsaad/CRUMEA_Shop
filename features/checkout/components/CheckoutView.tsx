"use client";

import React, { useState } from "react";
import { useAuth } from "@/features/auth/AuthProvider";
import { useCart } from "@/features/cart/CartProvider";
import { ApiError } from "@/lib/api/client";
import { useToast } from "@/lib/context/ToastContext";
import { submitOrder } from "../checkout.api";
import { type CheckoutFormData, type ConfirmedOrder } from "../checkout.schema";
import { CheckoutForm } from "./CheckoutForm";
import { CheckoutSummaryCard } from "./CheckoutSummaryCard";
import { OrderConfirmation } from "./OrderConfirmation";
import { CheckoutEmptyState } from "./CheckoutEmptyState";
import { CheckoutHeader } from "./CheckoutHeader";

export function CheckoutView(): React.ReactElement {
  const { accessToken } = useAuth();
  const { cart, clearCart } = useCart();
  const { success, error: showError } = useToast();
  const [confirmedOrder, setConfirmedOrder] = useState<ConfirmedOrder | null>(
    null
  );

  const subtotal = cart.totalPrice;
  const standardShipping = subtotal >= 50.0 || subtotal === 0 ? 0 : 5.0;
  const estimatedTax = Number((subtotal * 0.08).toFixed(2));
  const estimatedTotal = Number(
    (subtotal + standardShipping + estimatedTax).toFixed(2)
  );

  async function handleOrderSuccess(formData: CheckoutFormData): Promise<void> {
    try {
      const confirmed = await submitOrder(
        {
          items: cart.items.map((item) => ({
            productId: item.productId,
            qty: item.qty,
          })),
          customer: formData,
        },
        accessToken ?? undefined
      );

      setConfirmedOrder(confirmed);
      clearCart(true);
      success(`Order #${confirmed.orderNumber} placed successfully!`);
    } catch (err) {
      const message =
        err instanceof ApiError
          ? err.message
          : "Unable to place your order right now. Please try again.";
      showError(message);
    }
  }

  if (confirmedOrder) {
    return (
      <main className="min-h-screen bg-background py-10 px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto">
          <OrderConfirmation order={confirmedOrder} />
        </div>
      </main>
    );
  }

  if (cart.items.length === 0) {
    return <CheckoutEmptyState />;
  }

  return (
    <main className="min-h-screen bg-background py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-8">
        <CheckoutHeader />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7">
            <CheckoutForm
              onSubmitSuccess={handleOrderSuccess}
              subtotal={subtotal}
            />
          </div>
          <div className="lg:col-span-5">
            <CheckoutSummaryCard
              cart={cart}
              subtotal={subtotal}
              standardShipping={standardShipping}
              estimatedTax={estimatedTax}
              estimatedTotal={estimatedTotal}
            />
          </div>
        </div>
      </div>
    </main>
  );
}
