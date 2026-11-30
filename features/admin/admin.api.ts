import { z } from "zod";
import {
  orderDtoSchema,
  type OrderDto,
} from "@/features/checkout/checkout.api";
import { type AuthenticatedFetcher } from "@/features/orders/orders.api";
import {
  productDtoSchema,
  type ProductDto,
} from "@/features/products/products.api";
import {
  categoryDtoSchema,
  deletedRecordSchema,
  type CategoryDto,
  type OrderStatusValue,
  type ProductFormData,
} from "./admin.schema";

export async function listAdminCategories(
  fetcher: AuthenticatedFetcher
): Promise<CategoryDto[]> {
  return fetcher("/api/categories", z.array(categoryDtoSchema), {
    method: "GET",
    cache: "no-store",
  });
}

export async function createAdminCategory(
  fetcher: AuthenticatedFetcher,
  name: string
): Promise<CategoryDto> {
  return fetcher("/api/categories", categoryDtoSchema, {
    method: "POST",
    body: JSON.stringify({ name: name.trim() }),
  });
}

export async function updateAdminCategory(
  fetcher: AuthenticatedFetcher,
  id: number,
  name: string
): Promise<CategoryDto> {
  return fetcher(`/api/categories/${id}`, categoryDtoSchema, {
    method: "PATCH",
    body: JSON.stringify({ name: name.trim() }),
  });
}

export async function deleteAdminCategory(
  fetcher: AuthenticatedFetcher,
  id: number
): Promise<{ deletedId: number }> {
  return fetcher(`/api/categories/${id}`, deletedRecordSchema, {
    method: "DELETE",
  });
}

export async function listAdminProducts(
  fetcher: AuthenticatedFetcher
): Promise<ProductDto[]> {
  return fetcher("/api/products?limit=100", z.array(productDtoSchema), {
    method: "GET",
    cache: "no-store",
  });
}

function buildProductPayload(input: ProductFormData) {
  return {
    name: input.name.trim(),
    description: input.description.trim(),
    priceCents: Math.round(Number(input.priceDollars) * 100),
    image: input.image.trim(),
    categoryId: Number(input.categoryId),
    inStock: input.inStock,
  };
}

export async function createAdminProduct(
  fetcher: AuthenticatedFetcher,
  input: ProductFormData
): Promise<ProductDto> {
  return fetcher("/api/products", productDtoSchema, {
    method: "POST",
    body: JSON.stringify(buildProductPayload(input)),
  });
}

export async function updateAdminProduct(
  fetcher: AuthenticatedFetcher,
  id: number,
  input: ProductFormData
): Promise<ProductDto> {
  return fetcher(`/api/products/${id}`, productDtoSchema, {
    method: "PATCH",
    body: JSON.stringify(buildProductPayload(input)),
  });
}

export async function toggleAdminProductStock(
  fetcher: AuthenticatedFetcher,
  id: number,
  inStock: boolean
): Promise<ProductDto> {
  return fetcher(`/api/products/${id}`, productDtoSchema, {
    method: "PATCH",
    body: JSON.stringify({ inStock }),
  });
}

export async function deleteAdminProduct(
  fetcher: AuthenticatedFetcher,
  id: number
): Promise<{ deletedId: number }> {
  return fetcher(`/api/products/${id}`, deletedRecordSchema, {
    method: "DELETE",
  });
}

export async function listAdminOrders(
  fetcher: AuthenticatedFetcher
): Promise<OrderDto[]> {
  return fetcher("/api/orders?limit=50", z.array(orderDtoSchema), {
    method: "GET",
    cache: "no-store",
  });
}

export async function updateAdminOrderStatus(
  fetcher: AuthenticatedFetcher,
  orderId: string,
  status: OrderStatusValue
): Promise<OrderDto> {
  return fetcher(`/api/orders/${orderId}/status`, orderDtoSchema, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  });
}
