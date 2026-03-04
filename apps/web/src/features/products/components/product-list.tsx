"use client";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Package, Trash2, Tag } from "lucide-react";
import { useId } from "react";
import { toast } from "sonner";
import { useGetProducts } from "../actions/get-product.action";
import { useDeleteProduct } from "../actions/delete-product.action";
import type { SelectProductT } from "core/zod";

interface ProductListProps {
  searchQuery?: string;
}

export function ProductList({ searchQuery = "" }: ProductListProps) {
  const toastId = useId();
  const { data, isLoading, error } = useGetProducts({
    page: 1,
    limit: 100,
    search: searchQuery,
    sort: "asc",
  });

  const deleteMutation = useDeleteProduct();

  const handleDelete = (product: SelectProductT) => {
    toast.loading(`Deleting ${product.name}...`, { id: toastId });
    deleteMutation.mutate(product.id, {
      onSuccess: () => {
        toast.success("Product deleted successfully!", { id: toastId });
      },
      onError: (error) => {
        toast.error(error.message || "Failed to delete product", {
          id: toastId,
        });
      },
    });
  };

  if (isLoading) {
    return <p className="text-center py-16">Loading products...</p>;
  }

  if (error) {
    return (
      <div className="text-center py-16">
        <p className="text-lg text-red-600">Error loading products</p>
        <p className="text-sm text-gray-500 mt-2">{error.message}</p>
      </div>
    );
  }

  const products = data?.data || [];

  if (products.length === 0) {
    return (
      <div className="text-center py-16">
        <p className="text-lg text-gray-600">
          {searchQuery
            ? "No products found matching your search."
            : "No products recorded yet."}
        </p>
      </div>
    );
  }

  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {products.map((product) => (
        <div
          key={product.id}
          className="group relative bg-white/70 backdrop-blur-sm rounded-3xl border border-white/50 shadow-xl p-6 transition-all hover:shadow-2xl"
        >
          {/* Product Icon */}
          <div className="flex justify-center mb-4">
            <Avatar className="w-20 h-20">
              <AvatarFallback className="bg-gradient-to-br from-blue-500 to-purple-600 text-white font-bold text-2xl rounded-xl">
                <Package className="w-10 h-10" />
              </AvatarFallback>
            </Avatar>
          </div>

          {/* Product Name */}
          <h3 className="text-lg font-bold text-slate-800 mb-2 text-center">
            {product.name}
          </h3>

          {/* Product Details */}
          <div className="space-y-2 mb-4">
            {product.sku && (
              <div className="flex items-center gap-2 text-sm text-slate-600">
                <Tag className="w-4 h-4 flex-shrink-0 text-blue-600" />
                <span className="font-medium">SKU:</span>
                <span>{product.sku}</span>
              </div>
            )}
            {product.category && (
              <div className="text-sm text-slate-600 text-center">
                <span className="inline-block px-3 py-1 bg-blue-100 text-blue-700 rounded-full">
                  {product.category}
                </span>
              </div>
            )}
            {product.brand && (
              <div className="text-sm text-slate-600 text-center">
                <span className="font-medium">Brand:</span> {product.brand}
              </div>
            )}
            <div className="text-sm text-center">
              <span className={`inline-block px-3 py-1 rounded-full ${
                product.active
                  ? "bg-green-100 text-green-700"
                  : "bg-gray-100 text-gray-700"
              }`}>
                {product.active ? "Active" : "Inactive"}
              </span>
            </div>
          </div>

          {/* Metadata */}
          <div className="text-xs text-gray-500 text-center mb-3">
            {product.createdAt && (
              <div>
                Created: {new Date(product.createdAt).toLocaleDateString()}
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex gap-2 pt-4 mt-4 border-t border-white/50">
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  className="flex-1 text-red-700 hover:bg-red-50 rounded-xl"
                  disabled={deleteMutation.isPending}
                >
                  <Trash2 className="w-4 h-4 mr-2" />
                  Delete
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Delete Product</AlertDialogTitle>
                  <AlertDialogDescription>
                    Are you sure you want to delete "{product.name}"? This
                    action cannot be undone.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={() => handleDelete(product)}
                    className="bg-red-600 hover:bg-red-700"
                  >
                    Delete
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </div>
      ))}
    </div>
  );
}
