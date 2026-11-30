"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ShieldAlert, RefreshCw } from "lucide-react";
import { useAuth } from "@/features/auth/AuthProvider";
import { type OrderDto } from "@/features/orders/orders.api";
import { type ProductDto } from "@/features/products/products.api";
import { ApiError } from "@/lib/api/client";
import { useToast } from "@/lib/context/ToastContext";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  listAdminCategories,
  listAdminOrders,
  listAdminProducts,
} from "../admin.api";
import { type CategoryDto } from "../admin.schema";
import { AdminCategoriesTab } from "./AdminCategoriesTab";
import { AdminOrdersTab } from "./AdminOrdersTab";
import { AdminProductsTab } from "./AdminProductsTab";

type AdminTab = "products" | "categories" | "orders";

export function AdminDashboardView(): React.ReactElement {
  const router = useRouter();
  const { isAuthenticated, isAdmin, isLoading, authenticatedRequest } =
    useAuth();
  const { error: showError } = useToast();
  const [activeTab, setActiveTab] = useState<AdminTab>("products");
  const [products, setProducts] = useState<ProductDto[]>([]);
  const [categories, setCategories] = useState<CategoryDto[]>([]);
  const [orders, setOrders] = useState<OrderDto[]>([]);
  const [isFetching, setIsFetching] = useState<boolean>(true);

  const loadAll = useCallback(async () => {
    setIsFetching(true);
    try {
      const [prods, cats, ords] = await Promise.all([
        listAdminProducts(authenticatedRequest),
        listAdminCategories(authenticatedRequest),
        listAdminOrders(authenticatedRequest),
      ]);
      setProducts(prods);
      setCategories(cats);
      setOrders(ords);
    } catch (err) {
      showError(
        err instanceof ApiError ? err.message : "Failed to load admin data."
      );
    } finally {
      setIsFetching(false);
    }
  }, [authenticatedRequest, showError]);

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.replace("/login?next=/admin");
      return;
    }
    if (!isLoading && isAuthenticated && isAdmin) void loadAll();
  }, [isLoading, isAuthenticated, isAdmin, router, loadAll]);

  if (isLoading || !isAuthenticated) {
    return (
      <div className="max-w-6xl mx-auto py-12 px-4 space-y-4">
        <Skeleton className="h-12 w-72 rounded-xl" />
        <Skeleton className="h-64 w-full rounded-2xl" />
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="max-w-lg mx-auto py-20 px-4">
        <Card className="p-8 text-center space-y-4 border-destructive/40">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-destructive/15 text-destructive mx-auto">
            <ShieldAlert className="w-7 h-7" />
          </div>
          <h1 className="font-serif text-2xl text-foreground">
            Admin Access Required
          </h1>
          <p className="text-sm text-muted-foreground">
            Your account does not have administrator privileges to manage the
            CRUMÉA atelier catalog.
          </p>
          <div className="flex justify-center gap-3 pt-2">
            <Button asChild variant="outline">
              <Link href="/orders">My Orders</Link>
            </Button>
            <Button asChild variant="primary">
              <Link href="/shop">Return to Shop</Link>
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto py-12 px-4 sm:px-6 lg:px-8 space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-border/60 pb-5">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-gold">
            CRUMÉA ATELIER MANAGEMENT
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl text-foreground mt-1">
            Admin Dashboard
          </h1>
        </div>
        <div className="flex items-center gap-2">
          {(["products", "categories", "orders"] as const).map((tab) => (
            <Button
              key={tab}
              type="button"
              size="sm"
              variant={activeTab === tab ? "primary" : "outline"}
              onClick={() => setActiveTab(tab)}
              className="capitalize"
            >
              {tab}
            </Button>
          ))}
          <Button
            type="button"
            size="sm"
            variant="ghost"
            onClick={() => void loadAll()}
            disabled={isFetching}
            aria-label="Refresh admin data"
          >
            <RefreshCw className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {isFetching ? (
        <div className="space-y-3">
          <Skeleton className="h-20 w-full rounded-xl" />
          <Skeleton className="h-20 w-full rounded-xl" />
        </div>
      ) : activeTab === "products" ? (
        <AdminProductsTab
          products={products}
          categories={categories}
          authenticatedRequest={authenticatedRequest}
          onRefresh={loadAll}
        />
      ) : activeTab === "categories" ? (
        <AdminCategoriesTab
          categories={categories}
          authenticatedRequest={authenticatedRequest}
          onRefresh={loadAll}
        />
      ) : (
        <AdminOrdersTab
          orders={orders}
          authenticatedRequest={authenticatedRequest}
          onRefresh={loadAll}
        />
      )}
    </div>
  );
}
