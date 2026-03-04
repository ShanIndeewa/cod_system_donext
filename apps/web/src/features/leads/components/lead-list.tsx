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
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MapPin, Phone, Trash2, User } from "lucide-react";
import { useId } from "react";
import { toast } from "sonner";
import { useGetLeads } from "../actions/get-leads.action";
import { useDeleteLead } from "../actions/delete-leads.action";
import type { SelectLeadT } from "core/zod";

interface LeadListProps {
  searchQuery?: string;
}

const SOURCE_LABELS: Record<string, string> = {
  meta: "Meta",
  whatsapp: "WhatsApp",
  call: "Call",
};

const STATUS_LABELS: Record<string, string> = {
  new: "New",
  no_answer: "No Answer",
  callback: "Callback",
  confirmed: "Confirmed",
  lost: "Lost",
};

const STATUS_COLORS: Record<string, string> = {
  new: "bg-blue-100 text-blue-800",
  no_answer: "bg-yellow-100 text-yellow-800",
  callback: "bg-orange-100 text-orange-800",
  confirmed: "bg-green-100 text-green-800",
  lost: "bg-red-100 text-red-800",
};

export function LeadList({ searchQuery = "" }: LeadListProps) {
  const toastId = useId();
  const { data, isLoading, error } = useGetLeads({
    page: 1,
    limit: 100,
    search: searchQuery,
    sort: "asc",
  });

  const deleteMutation = useDeleteLead();

  const handleDelete = (lead: SelectLeadT) => {
    toast.loading(`Deleting ${lead.fullName}...`, { id: toastId });
    deleteMutation.mutate(lead.id, {
      onSuccess: () => {
        toast.success("Lead deleted successfully!", { id: toastId });
      },
      onError: (error) => {
        toast.error(error.message || "Failed to delete lead", {
          id: toastId,
        });
      },
    });
  };

  if (isLoading) {
    return <p className="text-center py-16">Loading leads...</p>;
  }

  if (error) {
    return (
      <div className="text-center py-16">
        <p className="text-lg text-red-600">Error loading leads</p>
        <p className="text-sm text-gray-500 mt-2">{error.message}</p>
      </div>
    );
  }

  const leads = data?.data || [];

  if (leads.length === 0) {
    return (
      <div className="text-center py-16">
        <p className="text-lg text-gray-600">
          {searchQuery
            ? "No leads found matching your search."
            : "No leads recorded yet."}
        </p>
      </div>
    );
  }

  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {leads.map((lead) => (
        <div
          key={lead.id}
          className="group relative bg-white/70 backdrop-blur-sm rounded-3xl border border-white/50 shadow-xl p-6 transition-all hover:shadow-2xl"
        >
          {/* Lead Avatar */}
          <div className="flex justify-center mb-4">
            <Avatar className="w-20 h-20">
              <AvatarFallback className="bg-gradient-to-br from-blue-500 to-purple-600 text-white font-bold text-2xl rounded-xl">
                {lead.fullName
                  .split(" ")
                  .map((n) => n[0])
                  .join("")
                  .toUpperCase()
                  .slice(0, 2)}
              </AvatarFallback>
            </Avatar>
          </div>

          {/* Lead Name */}
          <h3 className="text-lg font-bold text-slate-800 mb-2 text-center">
            {lead.fullName}
          </h3>

          {/* Status & Source Badges */}
          <div className="flex gap-2 justify-center mb-4 flex-wrap">
            <Badge className={`${STATUS_COLORS[lead.status] || "bg-gray-100 text-gray-800"} text-xs`}>
              {STATUS_LABELS[lead.status] || lead.status}
            </Badge>
            <Badge variant="outline" className="text-xs">
              {SOURCE_LABELS[lead.source] || lead.source}
            </Badge>
          </div>

          {/* Phone */}
          <div className="flex items-center gap-2 text-sm text-slate-600 mb-3 justify-center">
            <Phone className="w-4 h-4 text-blue-600" />
            <p>{lead.phone}</p>
          </div>

          {/* Address */}
          {lead.address && (
            <div className="flex items-start gap-2 text-sm text-slate-600 mb-3">
              <MapPin className="w-4 h-4 mt-0.5 flex-shrink-0 text-blue-600" />
              <p className="line-clamp-2">{lead.address}</p>
            </div>
          )}

          {/* Region */}
          {lead.region && (
            <div className="text-sm text-gray-600 mb-3 text-center">
              📍 {lead.region}
            </div>
          )}

          {/* Assigned To */}
          {lead.assignedTo && (
            <div className="flex items-center gap-2 text-sm text-slate-600 mb-3 justify-center">
              <User className="w-4 h-4 text-purple-600" />
              <p className="text-xs">Assigned: {lead.assignedTo}</p>
            </div>
          )}

          {/* Metadata */}
          <div className="text-xs text-gray-500 text-center mb-3">
            {lead.createdAt && (
              <div>
                Created: {new Date(lead.createdAt).toLocaleDateString()}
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
                  <AlertDialogTitle>Delete Lead</AlertDialogTitle>
                  <AlertDialogDescription>
                    Are you sure you want to delete "{lead.fullName}"? This
                    action cannot be undone.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={() => handleDelete(lead)}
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
