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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import { createLead } from "../actions/create-leads.action";

interface AddNewLeadProps {
  onSuccess?: () => void;
}

export function AddNewLead({ onSuccess }: AddNewLeadProps) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const toastId = useId();

  const [formData, setFormData] = useState({
    fullName: "",
    phone: "",
    source: "meta" as "meta" | "whatsapp" | "call",
    status: "new" as "new" | "no_answer" | "callback" | "confirmed" | "lost",
    address: "",
    region: "",
    assignedTo: "",
  });

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      e.stopPropagation();

      if (!formData.fullName.trim()) {
        toast.error("Full name is required", { id: toastId });
        return;
      }

      if (!formData.phone.trim()) {
        toast.error("Phone is required", { id: toastId });
        return;
      }

      setLoading(true);
      try {
        toast.loading("Creating lead...", { id: toastId });

        await createLead({
          fullName: formData.fullName,
          phone: formData.phone,
          source: formData.source,
          status: formData.status,
          address: formData.address || undefined,
          region: formData.region || undefined,
          assignedTo: formData.assignedTo || undefined,
        });

        toast.success("Lead created successfully!", { id: toastId });

        setFormData({
          fullName: "",
          phone: "",
          source: "meta",
          status: "new",
          address: "",
          region: "",
          assignedTo: "",
        });

        setOpen(false);
        onSuccess?.();
      } catch (error) {
        const err = error as Error;
        console.error("Failed to create lead:", error);
        toast.error(err.message || "Failed to create lead", {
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
          Add New Lead
        </Button>
      </DialogTrigger>

      <DialogContent className="sm:max-w-[500px] bg-white text-black rounded-lg shadow-lg max-h-[90vh] overflow-y-auto">
        <form className="space-y-6" onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle className="text-black">
              Create New Lead
            </DialogTitle>
            <DialogDescription className="text-gray-700">
              Fill in the details to add a new lead.
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4">
            {/* Full Name */}
            <div className="space-y-2">
              <Label htmlFor="fullName" className="text-black">
                Full Name <span className="text-red-500">*</span>
              </Label>
              <Input
                id="fullName"
                placeholder="John Doe"
                value={formData.fullName}
                onChange={(e) => handleInputChange("fullName", e.target.value)}
                required
                className="bg-white text-black border-gray-300"
              />
            </div>

            {/* Phone */}
            <div className="space-y-2">
              <Label htmlFor="phone" className="text-black">
                Phone <span className="text-red-500">*</span>
              </Label>
              <Input
                id="phone"
                type="tel"
                placeholder="+1234567890"
                value={formData.phone}
                onChange={(e) => handleInputChange("phone", e.target.value)}
                required
                className="bg-white text-black border-gray-300"
              />
            </div>

            {/* Source */}
            <div className="space-y-2">
              <Label htmlFor="source" className="text-black">
                Source <span className="text-red-500">*</span>
              </Label>
              <Select
                value={formData.source}
                onValueChange={(value) => handleInputChange("source", value)}
              >
                <SelectTrigger className="bg-white text-black border-gray-300">
                  <SelectValue placeholder="Select source" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="meta">Meta</SelectItem>
                  <SelectItem value="whatsapp">WhatsApp</SelectItem>
                  <SelectItem value="call">Call</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Status */}
            <div className="space-y-2">
              <Label htmlFor="status" className="text-black">
                Status <span className="text-red-500">*</span>
              </Label>
              <Select
                value={formData.status}
                onValueChange={(value) => handleInputChange("status", value)}
              >
                <SelectTrigger className="bg-white text-black border-gray-300">
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="new">New</SelectItem>
                  <SelectItem value="no_answer">No Answer</SelectItem>
                  <SelectItem value="callback">Callback</SelectItem>
                  <SelectItem value="confirmed">Confirmed</SelectItem>
                  <SelectItem value="lost">Lost</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Address */}
            <div className="space-y-2">
              <Label htmlFor="address" className="text-black">
                Address
              </Label>
              <Textarea
                id="address"
                placeholder="123 Main St, City, State"
                value={formData.address}
                onChange={(e) => handleInputChange("address", e.target.value)}
                className="bg-white text-black border-gray-300"
                rows={2}
              />
            </div>

            {/* Region */}
            <div className="space-y-2">
              <Label htmlFor="region" className="text-black">
                Region
              </Label>
              <Input
                id="region"
                placeholder="North Region"
                value={formData.region}
                onChange={(e) => handleInputChange("region", e.target.value)}
                className="bg-white text-black border-gray-300"
              />
            </div>

            {/* Assigned To */}
            <div className="space-y-2">
              <Label htmlFor="assignedTo" className="text-black">
                Assigned To
              </Label>
              <Input
                id="assignedTo"
                placeholder="User ID"
                value={formData.assignedTo}
                onChange={(e) => handleInputChange("assignedTo", e.target.value)}
                className="bg-white text-black border-gray-300"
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
              {loading ? "Creating..." : "Create Lead"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
