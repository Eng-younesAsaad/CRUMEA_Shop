"use client";

import React, { useState } from "react";
import { Plus, Pencil, Trash2, Check, X } from "lucide-react";
import { ApiError } from "@/lib/api/client";
import { useToast } from "@/lib/context/ToastContext";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { type AuthenticatedFetcher } from "@/features/orders/orders.api";
import {
  createAdminCategory,
  deleteAdminCategory,
  updateAdminCategory,
} from "../admin.api";
import { type CategoryDto } from "../admin.schema";

export interface AdminCategoriesTabProps {
  categories: CategoryDto[];
  authenticatedRequest: AuthenticatedFetcher;
  onRefresh: () => Promise<void>;
}

export function AdminCategoriesTab({
  categories,
  authenticatedRequest,
  onRefresh,
}: AdminCategoriesTabProps): React.ReactElement {
  const { success, error: showError } = useToast();
  const [newName, setNewName] = useState("");
  const [isCreating, setIsCreating] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editingName, setEditingName] = useState("");

  async function handleCreate(
    e: React.FormEvent<HTMLFormElement>
  ): Promise<void> {
    e.preventDefault();
    if (newName.trim().length < 2) {
      showError("Category name must be at least 2 characters.");
      return;
    }
    setIsCreating(true);
    try {
      const created = await createAdminCategory(authenticatedRequest, newName);
      success(`Created category "${created.name}"`);
      setNewName("");
      await onRefresh();
    } catch (err) {
      showError(
        err instanceof ApiError ? err.message : "Failed to create category."
      );
    } finally {
      setIsCreating(false);
    }
  }

  async function handleUpdate(id: number): Promise<void> {
    if (editingName.trim().length < 2) {
      showError("Category name must be at least 2 characters.");
      return;
    }
    try {
      await updateAdminCategory(authenticatedRequest, id, editingName);
      success("Category updated");
      setEditingId(null);
      await onRefresh();
    } catch (err) {
      showError(
        err instanceof ApiError ? err.message : "Failed to update category."
      );
    }
  }

  async function handleDelete(cat: CategoryDto): Promise<void> {
    try {
      await deleteAdminCategory(authenticatedRequest, cat.id);
      success(`Deleted category "${cat.name}"`);
      await onRefresh();
    } catch (err) {
      showError(
        err instanceof ApiError
          ? err.message
          : "Cannot delete category while it still contains products."
      );
    }
  }

  return (
    <div className="space-y-6">
      <Card className="p-4 border-gold/25">
        <form
          onSubmit={handleCreate}
          className="flex flex-col sm:flex-row items-end gap-3"
        >
          <div className="w-full space-y-1">
            <Label htmlFor="new-category-name">New Category Name</Label>
            <Input
              id="new-category-name"
              placeholder="e.g. Seasonal Galettes"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
            />
          </div>
          <Button
            type="submit"
            variant="primary"
            disabled={isCreating}
            className="shrink-0"
          >
            <Plus className="w-4 h-4 mr-1.5" />
            <span>{isCreating ? "Adding..." : "Add Category"}</span>
          </Button>
        </form>
      </Card>

      <div className="grid grid-cols-1 gap-3">
        {categories.map((cat) => (
          <Card
            key={cat.id}
            className="p-4 flex items-center justify-between gap-4"
          >
            {editingId === cat.id ? (
              <div className="flex items-center gap-2 flex-1">
                <Input
                  value={editingName}
                  onChange={(e) => setEditingName(e.target.value)}
                  aria-label="Edit category name"
                />
                <Button
                  size="sm"
                  variant="primary"
                  onClick={() => void handleUpdate(cat.id)}
                >
                  <Check className="w-4 h-4" />
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setEditingId(null)}
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
            ) : (
              <>
                <div className="flex items-center gap-3 flex-wrap">
                  <span className="font-serif text-base font-bold text-foreground">
                    {cat.name}
                  </span>
                  <Badge variant="outline">{cat.slug}</Badge>
                  <Badge variant="gold">{cat.productCount} products</Badge>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => {
                      setEditingId(cat.id);
                      setEditingName(cat.name);
                    }}
                    aria-label={`Edit ${cat.name}`}
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </Button>
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => void handleDelete(cat)}
                    aria-label={`Delete ${cat.name}`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </Button>
                </div>
              </>
            )}
          </Card>
        ))}
      </div>
    </div>
  );
}
