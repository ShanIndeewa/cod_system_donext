"use client";

import { PlusCircleIcon } from "lucide-react";
import type React from "react";
import { useCallback, useId, useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import { createProduct } from "../actions/create-product.action";

interface AddNewProductProps {
  onSuccess?: () => void;
}

export function AddNewProduct({ onSuccess }: AddNewProductProps) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const toastId = useId();

  const [formData, setFormData] = useState({
    name: "",
    sku: "",
    category: "",
    brand: "",
    active: true,
  });

  const handleInputChange = (field: string, value: string | boolean) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      e.stopPropagation();

      if (!formData.name.trim()) {
        toast.error("Product name is required", { id: toastId });
        return;
      }

      setLoading(true);
      try {
        toast.loading("Creating product...", { id: toastId });

        await createProduct({
          name: formData.name,
          sku: formData.sku || undefined,
          category: formData.category || undefined,
          brand: formData.brand || undefined,
          active: formData.active,
        });

        toast.success("Product created successfully!", { id: toastId });

        setFormData({
          name: "",
          sku: "",
          category: "",
          brand: "",
          active: true,
        });

        setOpen(false);
        onSuccess?.();
      } catch (error) {
        const err = error as Error;
        console.error("Failed to create product:", error);
        toast.error(err.message || "Failed to create product", {
          id: toastId,
        });
      } finally {
        setLoading(false);
      }
    },
    [formData, toastId, onSuccess]
  );

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          className="gap-2 bg-black text-white hover:bg-gray-800"
          size="lg"
        >
          <PlusCircleIcon className="h-4 w-4" />
          Add New Product
        </Button>
      </DialogTrigger>

      <DialogContent className="sm:max-w-[500px] bg-white text-black rounded-lg shadow-lg">
        <form className="space-y-6" onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle className="text-black">
              Create New Product
            </DialogTitle>
            <DialogDescription className="text-gray-700">
              Fill in the details to add a new product.
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4">
            {/* Product Name */}
            <div className="space-y-2">
              <Label htmlFor="name" className="text-black">
                Product Name <span className="text-red-500">*</span>
              </Label>
              <Input
                id="name"
                placeholder="Product name"
                value={formData.name}
                onChange={(e) => handleInputChange("name", e.target.value)}
                required
                maxLength={255}
                className="bg-white text-black border-gray-300"
              />
            </div>

            {/* SKU */}
            <div className="space-y-2">
              <Label htmlFor="sku" className="text-black">
                SKU
              </Label>
              <Input
                id="sku"
                placeholder="Product SKU"
                value={formData.sku}
                onChange={(e) => handleInputChange("sku", e.target.value)}
                className="bg-white text-black border-gray-300"
              />
            </div>

            {/* Category */}
            <div className="space-y-2">
              <Label htmlFor="category" className="text-black">
                Category
              </Label>
              <Input
                id="category"
                placeholder="Product category"
                value={formData.category}
                onChange={(e) => handleInputChange("category", e.target.value)}
                className="bg-white text-black border-gray-300"
              />
            </div>

            {/* Brand */}
            <div className="space-y-2">
              <Label htmlFor="brand" className="text-black">
                Brand
              </Label>
              <Input
                id="brand"
                placeholder="Product brand"
                value={formData.brand}
                onChange={(e) => handleInputChange("brand", e.target.value)}
                className="bg-white text-black border-gray-300"
              />
            </div>

            {/* Active Status */}
            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="active"
                checked={formData.active}
                onChange={(e) => handleInputChange("active", e.target.checked)}
                className="h-4 w-4"
              />
              <Label htmlFor="active" className="text-black cursor-pointer">
                Active
              </Label>
            </div>
          </div>

          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline" type="button">
                Cancel
              </Button>
            </DialogClose>
            <Button type="submit" disabled={loading}>
              {loading ? "Creating..." : "Create"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
