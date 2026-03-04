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
import { Textarea } from "@/components/ui/textarea";

import { createWarehouse } from "../actions/create-warehouse.action";

interface AddNewWarehouseProps {
  onSuccess?: () => void;
}

export function AddNewWarehouse({ onSuccess }: AddNewWarehouseProps) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const toastId = useId();

  const [formData, setFormData] = useState({
    name: "",
    location: "",
  });

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      e.stopPropagation();

      if (!formData.name.trim()) {
        toast.error("Warehouse name is required", { id: toastId });
        return;
      }

      setLoading(true);
      try {
        toast.loading("Creating warehouse...", { id: toastId });

        await createWarehouse({
          name: formData.name,
          location: formData.location || undefined,
        });

        toast.success("Warehouse created successfully!", { id: toastId });

        setFormData({
          name: "",
          location: "",
        });

        setOpen(false);
        onSuccess?.();
      } catch (error) {
        const err = error as Error;
        console.error("Failed to create warehouse:", error);
        toast.error(err.message || "Failed to create warehouse", {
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
          Add New Warehouse
        </Button>
      </DialogTrigger>

      <DialogContent className="sm:max-w-[500px] bg-white text-black rounded-lg shadow-lg">
        <form className="space-y-6" onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle className="text-black">
              Create New Warehouse
            </DialogTitle>
            <DialogDescription className="text-gray-700">
              Fill in the details to add a new warehouse.
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4">
            {/* Warehouse Name */}
            <div className="space-y-2">
              <Label htmlFor="name" className="text-black">
                Warehouse Name <span className="text-red-500">*</span>
              </Label>
              <Input
                id="name"
                placeholder="Main Warehouse"
                value={formData.name}
                onChange={(e) => handleInputChange("name", e.target.value)}
                required
                className="bg-white text-black border-gray-300"
              />
            </div>

            {/* Location */}
            <div className="space-y-2">
              <Label htmlFor="location" className="text-black">
                Location
              </Label>
              <Textarea
                id="location"
                placeholder="123 Storage St, City, State"
                value={formData.location}
                onChange={(e) => handleInputChange("location", e.target.value)}
                className="bg-white text-black border-gray-300"
                rows={3}
              />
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
