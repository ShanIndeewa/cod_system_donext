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
import { MapPin, Trash2, Warehouse } from "lucide-react";
import { useId } from "react";
import { toast } from "sonner";
import { useGetWarehouses } from "../actions/get-warehouse.action";
import { useDeleteWarehouse } from "../actions/delete-warehouse.action";
import type { SelectWarehouseT } from "core/zod";

interface WarehouseListProps {
  searchQuery?: string;
}

export function WarehouseList({ searchQuery = "" }: WarehouseListProps) {
  const toastId = useId();
  const { data, isLoading, error } = useGetWarehouses({
    page: 1,
    limit: 100,
    search: searchQuery,
    sort: "asc",
  });

  const deleteMutation = useDeleteWarehouse();

  const handleDelete = (warehouse: SelectWarehouseT) => {
    toast.loading(`Deleting ${warehouse.name}...`, { id: toastId });
    deleteMutation.mutate(warehouse.id, {
      onSuccess: () => {
        toast.success("Warehouse deleted successfully!", { id: toastId });
      },
      onError: (error) => {
        toast.error(error.message || "Failed to delete warehouse", {
          id: toastId,
        });
      },
    });
  };

  if (isLoading) {
    return <p className="text-center py-16">Loading warehouses...</p>;
  }

  if (error) {
    return (
      <div className="text-center py-16">
        <p className="text-lg text-red-600">Error loading warehouses</p>
        <p className="text-sm text-gray-500 mt-2">{error.message}</p>
      </div>
    );
  }

  const warehouses = data?.data || [];

  if (warehouses.length === 0) {
    return (
      <div className="text-center py-16">
        <p className="text-lg text-gray-600">
          {searchQuery
            ? "No warehouses found matching your search."
            : "No warehouses recorded yet."}
        </p>
      </div>
    );
  }

  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {warehouses.map((warehouse) => (
        <div
          key={warehouse.id}
          className="group relative bg-white/70 backdrop-blur-sm rounded-3xl border border-white/50 shadow-xl p-6 transition-all hover:shadow-2xl"
        >
          {/* Warehouse Icon */}
          <div className="flex justify-center mb-4">
            <Avatar className="w-20 h-20">
              <AvatarFallback className="bg-gradient-to-br from-blue-500 to-purple-600 text-white font-bold text-2xl rounded-xl">
                <Warehouse className="w-10 h-10" />
              </AvatarFallback>
            </Avatar>
          </div>

          {/* Warehouse Name */}
          <h3 className="text-lg font-bold text-slate-800 mb-2 text-center">
            {warehouse.name}
          </h3>

          {/* Location */}
          {warehouse.location ? (
            <div className="flex items-start gap-2 text-sm text-slate-600 mb-4">
              <MapPin className="w-4 h-4 mt-0.5 flex-shrink-0 text-blue-600" />
              <p className="line-clamp-3">{warehouse.location}</p>
            </div>
          ) : (
            <p className="text-sm text-gray-400 text-center mb-4">
              No location specified
            </p>
          )}

          {/* Metadata */}
          <div className="text-xs text-gray-500 text-center mb-3">
            {warehouse.createdAt && (
              <div>
                Created: {new Date(warehouse.createdAt).toLocaleDateString()}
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
                  <AlertDialogTitle>Delete Warehouse</AlertDialogTitle>
                  <AlertDialogDescription>
                    Are you sure you want to delete "{warehouse.name}"? This
                    action cannot be undone.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={() => handleDelete(warehouse)}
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
