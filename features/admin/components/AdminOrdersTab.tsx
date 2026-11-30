"use client";

import React, { useState } from "react";
import { ApiError } from "@/lib/api/client";
import { useToast } from "@/lib/context/ToastContext";
import { Badge, type BadgeProps } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import {
  type AuthenticatedFetcher,
  type OrderDto,
} from "@/features/orders/orders.api";
import { updateAdminOrderStatus } from "../admin.api";
import {
  ORDER_STATUSES,
  isOrderStatus,
  type OrderStatusValue,
} from "../admin.schema";

export interface AdminOrdersTabProps {
  orders: OrderDto[];
  authenticatedRequest: AuthenticatedFetcher;
  onRefresh: () => Promise<void>;
}

function getBadgeVariant(status: string): BadgeProps["variant"] {
  if (status === "DELIVERED" || status === "CONFIRMED") return "success";
  if (status === "CANCELLED") return "destructive";
  if (status === "PREPARING" || status === "SHIPPED") return "gold";
  return "outline";
}

export function AdminOrdersTab({
  orders,
  authenticatedRequest,
  onRefresh,
}: AdminOrdersTabProps): React.ReactElement {
  const { success, error: showError } = useToast();
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  async function handleStatusChange(
    order: OrderDto,
    nextStatus: OrderStatusValue
  ): Promise<void> {
    if (nextStatus === order.status) return;
    setUpdatingId(order.id);
    try {
      await updateAdminOrderStatus(authenticatedRequest, order.id, nextStatus);
      success(`Order #${order.orderNumber} updated to ${nextStatus}`);
      await onRefresh();
    } catch (err) {
      showError(
        err instanceof ApiError ? err.message : "Failed to update order status."
      );
    } finally {
      setUpdatingId(null);
    }
  }

  return (
    <div className="space-y-4">
      <h2 className="font-serif text-xl text-foreground">
        Customer Orders ({orders.length})
      </h2>

      {orders.length === 0 ? (
        <Card className="p-8 text-center text-sm text-muted-foreground">
          No customer orders found.
        </Card>
      ) : (
        <div className="space-y-3">
          {orders.map((order) => {
            const isFinalized =
              order.status === "DELIVERED" || order.status === "CANCELLED";
            return (
              <Card
                key={order.id}
                className="p-4 border-border/70 flex flex-wrap items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <span className="font-serif font-bold text-base text-foreground">
                      #{order.orderNumber}
                    </span>
                    <Badge variant={getBadgeVariant(order.status)}>
                      {order.status}
                    </Badge>
                    <span className="font-serif font-bold text-gold">
                      ${order.total.toFixed(2)}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {order.customer.fullName} ({order.customer.email}) &bull;{" "}
                    {order.items.length}{" "}
                    {order.items.length === 1 ? "item" : "items"} &bull;{" "}
                    {order.customer.city}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <Label
                    htmlFor={`status-${order.id}`}
                    className="text-xs text-muted-foreground"
                  >
                    Status:
                  </Label>
                  <select
                    id={`status-${order.id}`}
                    value={order.status}
                    disabled={isFinalized || updatingId === order.id}
                    onChange={(e) => {
                      const val = e.target.value;
                      if (isOrderStatus(val)) {
                        void handleStatusChange(order, val);
                      }
                    }}
                    className="h-9 rounded-lg border border-input bg-card px-2.5 text-xs font-semibold text-foreground disabled:opacity-50"
                  >
                    {ORDER_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
