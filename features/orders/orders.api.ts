import { z } from "zod";
import { type FetchOptions } from "@/lib/api/client";
import {
  orderDtoSchema,
  type OrderDto,
} from "@/features/checkout/checkout.api";

export type { OrderDto };

export type AuthenticatedFetcher = <T>(
  path: string,
  schema: z.ZodType<T>,
  options?: FetchOptions
) => Promise<T>;

export async function getMyOrders(
  authenticatedRequest: AuthenticatedFetcher
): Promise<OrderDto[]> {
  return authenticatedRequest("/api/orders/me", z.array(orderDtoSchema), {
    method: "GET",
    cache: "no-store",
  });
}
