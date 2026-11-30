import React from "react";
import type { Metadata } from "next";
import { AdminDashboardView } from "@/features/admin/components/AdminDashboardView";

export const metadata: Metadata = {
  title: "Admin Dashboard | CRUMÉA Luxury Artisan Bakery",
  description: "Manage CRUMÉA products, categories, and customer orders.",
};

export default function AdminPage(): React.ReactElement {
  return <AdminDashboardView />;
}
