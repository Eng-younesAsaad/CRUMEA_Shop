import { z } from "zod";
import { apiRequest } from "@/lib/api/client";
import { resolveProductImage } from "@/features/products/products.api";
import {
  type CheckoutFormData,
  type ConfirmedOrder,
  type ConfirmedOrderItem,
} from "./checkout.schema";

const orderItemDtoSchema = z.object({
  id: z.number().nullable(),
  productId: z.number().nullable(),
  name: z.string(),
  price: z.number(),
  priceCents: z.number(),
  qty: z.number().int().positive(),
  lineTotal: z.number(),
  lineTotalCents: z.number(),
  image: z.string(),
});

const orderCustomerDtoSchema = z.object({
  fullName: z.string(),
  email: z.string().email(),
  phone: z.string(),
  address: z.string(),
  city: z.string(),
  postalCode: z.string(),
  deliveryMethod: z.enum(["standard", "express"]),
  paymentMethod: z.enum(["card", "cod"]),
  notes: z.string().optional(),
});

export const orderDtoSchema = z.object({
  id: z.string(),
  orderNumber: z.string(),
  orderDate: z.string(),
  status: z.string(),
  userId: z.string().nullable(),
  customer: orderCustomerDtoSchema,
  items: z.array(orderItemDtoSchema),
  subtotal: z.number(),
  shipping: z.number(),
  tax: z.number(),
  total: z.number(),
  subtotalCents: z.number(),
  shippingCents: z.number(),
  taxCents: z.number(),
  totalCents: z.number(),
});

export type OrderDto = z.infer<typeof orderDtoSchema>;

export interface SubmitOrderPayload {
  items: Array<{ productId: number; qty: number }>;
  customer: CheckoutFormData;
}

function formatOrderTimestamp(isoDate: string): string {
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) {
    return isoDate;
  }
  return parsed.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function mapOrderDtoToConfirmedOrder(dto: OrderDto): ConfirmedOrder {
  const items: ConfirmedOrderItem[] = dto.items.map((item, index) => {
    const isRemoteImage =
      item.image.startsWith("http://") || item.image.startsWith("https://");
    return {
      id: item.productId ?? item.id ?? index + 1,
      name: item.name,
      price: item.price,
      qty: item.qty,
      lineTotal: item.lineTotal,
      image: isRemoteImage ? item.image : resolveProductImage(item.name, ""),
    };
  });

  return {
    orderNumber: dto.orderNumber,
    orderDate: formatOrderTimestamp(dto.orderDate),
    customer: {
      fullName: dto.customer.fullName,
      email: dto.customer.email,
      phone: dto.customer.phone,
      address: dto.customer.address,
      city: dto.customer.city,
      postalCode: dto.customer.postalCode,
      deliveryMethod: dto.customer.deliveryMethod,
      paymentMethod: dto.customer.paymentMethod,
      notes: dto.customer.notes,
    },
    items,
    subtotal: dto.subtotal,
    shipping: dto.shipping,
    tax: dto.tax,
    total: dto.total,
  };
}

export async function submitOrder(
  payload: SubmitOrderPayload,
  accessToken?: string
): Promise<ConfirmedOrder> {
  const trimmedNotes = payload.customer.notes?.trim();
  const cleanCustomer = {
    fullName: payload.customer.fullName.trim(),
    email: payload.customer.email.trim(),
    phone: payload.customer.phone.trim(),
    address: payload.customer.address.trim(),
    city: payload.customer.city.trim(),
    postalCode: payload.customer.postalCode.trim(),
    deliveryMethod: payload.customer.deliveryMethod,
    paymentMethod: payload.customer.paymentMethod,
    ...(trimmedNotes && trimmedNotes.length > 0 ? { notes: trimmedNotes } : {}),
  };

  const requestBody = {
    items: payload.items.map((item) => ({
      productId: item.productId,
      qty: item.qty,
    })),
    customer: cleanCustomer,
  };

  const dto = await apiRequest("/api/orders", orderDtoSchema, {
    method: "POST",
    body: JSON.stringify(requestBody),
    accessToken,
  });

  return mapOrderDtoToConfirmedOrder(dto);
}
