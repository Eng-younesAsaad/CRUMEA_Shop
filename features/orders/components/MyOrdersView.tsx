"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ShoppingBag, RefreshCw } from "lucide-react";
import { useAuth } from "@/features/auth/AuthProvider";
import { ApiError } from "@/lib/api/client";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { getMyOrders, type OrderDto } from "../orders.api";
import { OrderCard } from "./OrderCard";

export function MyOrdersView(): React.ReactElement {
  const router = useRouter();
  const { user, isAuthenticated, isLoading, authenticatedRequest } = useAuth();
  const [orders, setOrders] = useState<OrderDto[]>([]);
  const [isFetching, setIsFetching] = useState<boolean>(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const loadOrders = useCallback(async () => {
    setIsFetching(true);
    setErrorMsg(null);
    try {
      const data = await getMyOrders(authenticatedRequest);
      setOrders(data);
    } catch (err) {
      setErrorMsg(
        err instanceof ApiError
          ? err.message
          : "Unable to load your orders right now."
      );
    } finally {
      setIsFetching(false);
    }
  }, [authenticatedRequest]);

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.replace("/login?next=/orders");
      return;
    }
    if (!isLoading && isAuthenticated) {
      void loadOrders();
    }
  }, [isLoading, isAuthenticated, router, loadOrders]);

  if (isLoading || (!isAuthenticated && !errorMsg)) {
    return (
      <div className="max-w-5xl mx-auto py-12 px-4 space-y-4">
        <Skeleton className="h-12 w-64 rounded-xl" />
        <Skeleton className="h-44 w-full rounded-2xl" />
        <Skeleton className="h-44 w-full rounded-2xl" />
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto py-12 px-4 sm:px-6 lg:px-8 space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-border/60 pb-5">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-gold">
            ATELIER PATRON HISTORY
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl text-foreground mt-1">
            My Bakery Orders
          </h1>
          {user && (
            <p className="text-xs text-muted-foreground mt-1">
              Signed in as{" "}
              <strong className="text-foreground">{user.fullName}</strong> (
              {user.email})
            </p>
          )}
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => void loadOrders()}
          disabled={isFetching}
        >
          <RefreshCw className="w-3.5 h-3.5 mr-1.5" />
          <span>Refresh</span>
        </Button>
      </div>

      {isFetching ? (
        <div className="space-y-4">
          <Skeleton className="h-44 w-full rounded-2xl" />
          <Skeleton className="h-44 w-full rounded-2xl" />
        </div>
      ) : errorMsg ? (
        <Card className="p-8 text-center space-y-4 border-destructive/40">
          <p className="text-sm text-destructive font-medium">{errorMsg}</p>
          <Button variant="primary" size="sm" onClick={() => void loadOrders()}>
            Try Again
          </Button>
        </Card>
      ) : orders.length === 0 ? (
        <Card className="p-12 text-center space-y-4 border-gold/25">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-gold/15 text-gold mx-auto">
            <ShoppingBag className="w-7 h-7" />
          </div>
          <h2 className="font-serif text-2xl text-foreground">
            No Orders Placed Yet
          </h2>
          <p className="text-sm text-muted-foreground max-w-md mx-auto">
            Your order history is currently empty. Discover our freshly baked
            Parisian pastries and artisan gift boxes.
          </p>
          <Button asChild variant="primary">
            <Link href="/shop">Explore the Bakery</Link>
          </Button>
        </Card>
      ) : (
        <div className="space-y-6">
          {orders.map((order) => (
            <OrderCard key={order.id} order={order} />
          ))}
        </div>
      )}
    </div>
  );
}
