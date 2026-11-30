import React from "react";
import type { Metadata } from "next";
import { MyOrdersView } from "@/features/orders/components/MyOrdersView";

export const metadata: Metadata = {
  title: "My Orders | CRUMÉA Luxury Artisan Bakery",
  description: "Track and review your CRUMÉA artisan bakery orders.",
};

export default function OrdersPage(): React.ReactElement {
  return <MyOrdersView />;
}
