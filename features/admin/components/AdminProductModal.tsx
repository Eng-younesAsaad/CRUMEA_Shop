"use client";

import React, { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Modal } from "@/components/ui/modal";
import { Textarea } from "@/components/ui/textarea";
import { type ProductDto } from "@/features/products/products.api";
import {
  productFormSchema,
  type CategoryDto,
  type ProductFormData,
} from "../admin.schema";

const DEFAULT_IMG =
  "https://images.unsplash.com/photo-1555507036-ab1f4038024a?auto=format&fit=crop&w=600&q=80";

export interface AdminProductModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingProduct: ProductDto | null;
  categories: CategoryDto[];
  onSave: (data: ProductFormData) => Promise<void>;
}

export function AdminProductModal({
  isOpen,
  onClose,
  editingProduct,
  categories,
  onSave,
}: AdminProductModalProps): React.ReactElement {
  const firstCatId = categories[0] ? String(categories[0].id) : "";
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ProductFormData>({
    resolver: zodResolver(productFormSchema),
    defaultValues: {
      name: "",
      description: "",
      priceDollars: "5.50",
      image: DEFAULT_IMG,
      categoryId: firstCatId,
      inStock: true,
    },
  });

  useEffect(() => {
    if (editingProduct) {
      reset({
        name: editingProduct.name,
        description: editingProduct.description,
        priceDollars: editingProduct.price.toFixed(2),
        image: editingProduct.image,
        categoryId: String(editingProduct.categoryId),
        inStock: editingProduct.inStock,
      });
    } else {
      reset({
        name: "",
        description: "",
        priceDollars: "5.50",
        image: DEFAULT_IMG,
        categoryId: firstCatId,
        inStock: true,
      });
    }
  }, [editingProduct, firstCatId, isOpen, reset]);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={
        editingProduct ? "Edit Artisan Product" : "Add New Artisan Product"
      }
      description="Enter product details, price in USD, and category assignment."
      size="md"
    >
      <form onSubmit={handleSubmit(onSave)} className="space-y-3.5" noValidate>
        <div className="space-y-1">
          <Label htmlFor="prod-name">Product Name</Label>
          <Input id="prod-name" {...register("name")} />
          {errors.name && (
            <p role="alert" className="text-xs text-destructive">
              {errors.name.message}
            </p>
          )}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1">
            <Label htmlFor="prod-price">Price (USD)</Label>
            <Input
              id="prod-price"
              type="number"
              step="0.01"
              {...register("priceDollars")}
            />
            {errors.priceDollars && (
              <p role="alert" className="text-xs text-destructive">
                {errors.priceDollars.message}
              </p>
            )}
          </div>
          <div className="space-y-1">
            <Label htmlFor="prod-category">Category</Label>
            <select
              id="prod-category"
              className="flex h-10 w-full rounded-xl border border-input bg-card px-3 py-2 text-sm text-foreground"
              {...register("categoryId")}
            >
              {categories.map((cat) => (
                <option key={cat.id} value={String(cat.id)}>
                  {cat.name}
                </option>
              ))}
            </select>
            {errors.categoryId && (
              <p role="alert" className="text-xs text-destructive">
                {errors.categoryId.message}
              </p>
            )}
          </div>
        </div>
        <div className="space-y-1">
          <Label htmlFor="prod-image">Image URL or Path</Label>
          <Input id="prod-image" {...register("image")} />
          {errors.image && (
            <p role="alert" className="text-xs text-destructive">
              {errors.image.message}
            </p>
          )}
        </div>
        <div className="space-y-1">
          <Label htmlFor="prod-desc">Description</Label>
          <Textarea id="prod-desc" rows={3} {...register("description")} />
          {errors.description && (
            <p role="alert" className="text-xs text-destructive">
              {errors.description.message}
            </p>
          )}
        </div>
        <div className="flex items-center gap-2 pt-1">
          <input
            id="prod-instock"
            type="checkbox"
            className="h-4 w-4 accent-gold"
            {...register("inStock")}
          />
          <Label htmlFor="prod-instock">Available In Stock (Fresh Today)</Label>
        </div>
        <div className="flex justify-end gap-2 pt-3 border-t border-border/50">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" disabled={isSubmitting}>
            {isSubmitting
              ? "Saving..."
              : editingProduct
                ? "Save Changes"
                : "Create Product"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
