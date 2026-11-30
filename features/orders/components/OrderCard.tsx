import React from "react";
import Image from "next/image";
import { Clock, MapPin, Package } from "lucide-react";
import { Badge, type BadgeProps } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { resolveProductImage } from "@/features/products/products.api";
import { type OrderDto } from "../orders.api";

export interface OrderCardProps {
  order: OrderDto;
}

function getStatusBadgeVariant(status: string): BadgeProps["variant"] {
  if (status === "DELIVERED" || status === "CONFIRMED") return "success";
  if (status === "CANCELLED") return "destructive";
  if (status === "PREPARING" || status === "SHIPPED") return "gold";
  return "outline";
}

function formatDate(isoDate: string): string {
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return parsed.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function OrderCard({ order }: OrderCardProps): React.ReactElement {
  return (
    <Card className="border-gold/25 bg-card shadow-sm overflow-hidden">
      <CardHeader className="bg-secondary/40 border-b border-border/60 pb-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <CardTitle className="font-serif text-lg text-foreground flex items-center gap-2">
              <Package className="w-4 h-4 text-gold" />
              <span>Order #{order.orderNumber}</span>
            </CardTitle>
            <p className="text-xs text-muted-foreground flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-gold" />
              <span>{formatDate(order.orderDate)}</span>
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Badge variant={getStatusBadgeVariant(order.status)}>
              {order.status}
            </Badge>
            <span className="font-serif text-lg font-bold text-gold">
              ${order.total.toFixed(2)}
            </span>
          </div>
        </div>
      </CardHeader>
      <CardContent className="p-5 space-y-4">
        <ul className="divide-y divide-border/40">
          {order.items.map((item, idx) => {
            const isRemote =
              item.image.startsWith("http://") ||
              item.image.startsWith("https://");
            const imgSrc = isRemote
              ? item.image
              : resolveProductImage(item.name, "");
            return (
              <li
                key={`${order.id}-${item.productId ?? idx}`}
                className="py-2.5 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="relative w-12 h-12 rounded-lg overflow-hidden border border-border/60 shrink-0 bg-muted">
                    <Image
                      src={imgSrc}
                      alt={item.name}
                      fill
                      sizes="48px"
                      className="object-cover"
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="font-serif text-sm font-semibold text-foreground truncate">
                      {item.name}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Qty: {item.qty} &times; ${item.price.toFixed(2)}
                    </p>
                  </div>
                </div>
                <span className="font-serif text-sm font-semibold text-foreground shrink-0">
                  ${item.lineTotal.toFixed(2)}
                </span>
              </li>
            );
          })}
        </ul>
        <div className="pt-3 border-t border-border/50 flex flex-wrap items-center justify-between gap-3 text-xs text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-gold" />
            <span>
              {order.customer.address}, {order.customer.city}{" "}
              {order.customer.postalCode}
            </span>
          </span>
          <div className="flex items-center gap-4">
            <span>Subtotal: ${order.subtotal.toFixed(2)}</span>
            <span>
              Shipping:{" "}
              {order.shipping === 0 ? "FREE" : `$${order.shipping.toFixed(2)}`}
            </span>
            <span>Tax: ${order.tax.toFixed(2)}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
