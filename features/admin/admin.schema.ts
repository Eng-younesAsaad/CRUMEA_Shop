import { z } from "zod";

export const ORDER_STATUSES = [
  "PENDING",
  "CONFIRMED",
  "PREPARING",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
] as const;

export const orderStatusSchema = z.enum(ORDER_STATUSES);

export type OrderStatusValue = z.infer<typeof orderStatusSchema>;

export function isOrderStatus(value: string): value is OrderStatusValue {
  return ORDER_STATUSES.some((status) => status === value);
}

export const categoryDtoSchema = z.object({
  id: z.number().int().positive(),
  name: z.string(),
  slug: z.string(),
  productCount: z.number().int().nonnegative(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export type CategoryDto = z.infer<typeof categoryDtoSchema>;

export const deletedRecordSchema = z.object({
  deletedId: z.number().int().positive(),
});

export const categoryFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Category name must be at least 2 characters")
    .max(60, "Category name must be under 60 characters"),
});

export type CategoryFormData = z.infer<typeof categoryFormSchema>;

export const productFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Product name must be at least 2 characters")
    .max(120, "Product name must be under 120 characters"),
  description: z
    .string()
    .trim()
    .min(10, "Description must be at least 10 characters")
    .max(1000, "Description must be under 1000 characters"),
  priceDollars: z
    .string()
    .trim()
    .refine((val) => {
      const num = Number(val);
      return !Number.isNaN(num) && num > 0 && num <= 100000;
    }, "Enter a valid positive price (e.g. 5.50)"),
  image: z
    .string()
    .trim()
    .min(1, "Image URL or path is required")
    .max(500, "Image URL is too long")
    .refine(
      (val) =>
        val.startsWith("/") ||
        val.startsWith("http://") ||
        val.startsWith("https://"),
      "Image must start with /, http://, or https://"
    ),
  categoryId: z.string().refine((val) => {
    const num = Number(val);
    return Number.isInteger(num) && num > 0;
  }, "Please select a category"),
  inStock: z.boolean(),
});

export type ProductFormData = z.infer<typeof productFormSchema>;
