"use client";

import React, { useState } from "react";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { ApiError } from "@/lib/api/client";
import { useToast } from "@/lib/context/ToastContext";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { type AuthenticatedFetcher } from "@/features/orders/orders.api";
import { type ProductDto } from "@/features/products/products.api";
import {
  createAdminProduct,
  deleteAdminProduct,
  toggleAdminProductStock,
  updateAdminProduct,
} from "../admin.api";
import { type CategoryDto, type ProductFormData } from "../admin.schema";
import { AdminProductModal } from "./AdminProductModal";

export interface AdminProductsTabProps {
  products: ProductDto[];
  categories: CategoryDto[];
  authenticatedRequest: AuthenticatedFetcher;
  onRefresh: () => Promise<void>;
}

export function AdminProductsTab({
  products,
  categories,
  authenticatedRequest,
  onRefresh,
}: AdminProductsTabProps): React.ReactElement {
  const { success, error: showError } = useToast();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<ProductDto | null>(null);

  async function handleSave(data: ProductFormData): Promise<void> {
    try {
      if (editingProduct) {
        await updateAdminProduct(authenticatedRequest, editingProduct.id, data);
        success(`Updated "${data.name}"`);
      } else {
        await createAdminProduct(authenticatedRequest, data);
        success(`Created "${data.name}"`);
      }
      setIsModalOpen(false);
      await onRefresh();
    } catch (err) {
      showError(
        err instanceof ApiError ? err.message : "Failed to save product."
      );
    }
  }

  async function handleToggleStock(prod: ProductDto): Promise<void> {
    try {
      await toggleAdminProductStock(
        authenticatedRequest,
        prod.id,
        !prod.inStock
      );
      success(`${prod.name} marked ${!prod.inStock ? "In Stock" : "Sold Out"}`);
      await onRefresh();
    } catch (err) {
      showError(
        err instanceof ApiError ? err.message : "Failed to update stock."
      );
    }
  }

  async function handleDelete(prod: ProductDto): Promise<void> {
    try {
      await deleteAdminProduct(authenticatedRequest, prod.id);
      success(`Deleted "${prod.name}"`);
      await onRefresh();
    } catch (err) {
      showError(
        err instanceof ApiError ? err.message : "Failed to delete product."
      );
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="font-serif text-xl text-foreground">
          Catalog Products ({products.length})
        </h2>
        <Button
          variant="primary"
          size="sm"
          onClick={() => {
            setEditingProduct(null);
            setIsModalOpen(true);
          }}
        >
          <Plus className="w-4 h-4 mr-1.5" />
          <span>Add Product</span>
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-3">
        {products.map((prod) => (
          <Card
            key={prod.id}
            className="p-4 border-border/70 flex flex-wrap items-center justify-between gap-4"
          >
            <div className="space-y-1 min-w-0 flex-1">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-serif text-base font-bold text-foreground">
                  {prod.name}
                </span>
                <Badge variant="gold">{prod.category}</Badge>
                <Badge variant={prod.inStock ? "success" : "destructive"}>
                  {prod.inStock ? "In Stock" : "Sold Out"}
                </Badge>
              </div>
              <p className="text-xs text-muted-foreground line-clamp-1">
                {prod.description}
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <span className="font-serif font-bold text-base text-gold mr-2">
                ${prod.price.toFixed(2)}
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => void handleToggleStock(prod)}
              >
                {prod.inStock ? "Mark Sold Out" : "Mark In Stock"}
              </Button>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  setEditingProduct(prod);
                  setIsModalOpen(true);
                }}
                aria-label={`Edit ${prod.name}`}
              >
                <Pencil className="w-3.5 h-3.5" />
              </Button>
              <Button
                variant="destructive"
                size="sm"
                onClick={() => void handleDelete(prod)}
                aria-label={`Delete ${prod.name}`}
              >
                <Trash2 className="w-3.5 h-3.5" />
              </Button>
            </div>
          </Card>
        ))}
      </div>

      <AdminProductModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        editingProduct={editingProduct}
        categories={categories}
        onSave={handleSave}
      />
    </div>
  );
}
