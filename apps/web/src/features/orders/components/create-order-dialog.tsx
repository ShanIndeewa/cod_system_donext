"use client";

import { useId, useState } from "react";
import { toast } from "sonner";
import { PlusCircleIcon } from "lucide-react";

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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useQueryClient } from "@tanstack/react-query";

import { createOrder } from "../actions/create-order.action";

const ORDER_STATUSES = ["confirmed", "packing", "dispatched", "delivered", "returned"] as const;
const PAYMENT_TYPES = ["COD", "card", "bank_transfer"] as const;

export function CreateOrderDialog() {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const toastId = useId();
  const queryClient = useQueryClient();

  const [form, setForm] = useState({
    orderNumber: "",
    status: "confirmed" as typeof ORDER_STATUSES[number],
    totalAmount: "",
    paymentType: "COD" as string,
  });

  const handleChange = (field: string, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!form.totalAmount) {
      toast.error("Total amount is required");
      return;
    }

    setLoading(true);
    toast.loading("Creating order...", { id: toastId });

    try {
      await createOrder({
        orderNumber: form.orderNumber || undefined,
        status: form.status,
        totalAmount: form.totalAmount,
        paymentType: form.paymentType,
      });

      toast.success("Order created successfully!", { id: toastId });
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      setOpen(false);
      setForm({
        orderNumber: "",
        status: "confirmed",
        totalAmount: "",
        paymentType: "COD",
      });
    } catch (err: any) {
      toast.error(err?.message || "Failed to create order", { id: toastId });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="gap-2">
          <PlusCircleIcon className="w-4 h-4" />
          New Order
        </Button>
      </DialogTrigger>

      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Create New Order</DialogTitle>
          <DialogDescription>Fill in the order details below.</DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 py-2">
          <div className="space-y-1">
            <Label htmlFor="orderNumber">Order Number</Label>
            <Input
              id="orderNumber"
              placeholder="ORD-001"
              value={form.orderNumber}
              onChange={(e) => handleChange("orderNumber", e.target.value)}
            />
          </div>

          <div className="space-y-1">
            <Label htmlFor="totalAmount">Total Amount *</Label>
            <Input
              id="totalAmount"
              placeholder="0.00"
              value={form.totalAmount}
              onChange={(e) => handleChange("totalAmount", e.target.value)}
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <Label>Status</Label>
              <Select
                value={form.status}
                onValueChange={(v) => handleChange("status", v)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {ORDER_STATUSES.map((s) => (
                    <SelectItem key={s} value={s} className="capitalize">
                      {s}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1">
              <Label>Payment Type</Label>
              <Select
                value={form.paymentType}
                onValueChange={(v) => handleChange("paymentType", v)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {PAYMENT_TYPES.map((p) => (
                    <SelectItem key={p} value={p}>
                      {p}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <DialogFooter className="pt-2">
            <DialogClose asChild>
              <Button type="button" variant="outline" disabled={loading}>
                Cancel
              </Button>
            </DialogClose>
            <Button type="submit" disabled={loading}>
              {loading ? "Creating..." : "Create Order"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
