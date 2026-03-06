"use client";

import { useId } from "react";
import { toast } from "sonner";
import { Trash2 } from "lucide-react";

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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import DynamicTable, { type TableColumn } from "@/components/ui/dynamic_table";

import { useGetOrders } from "../actions/get-orders.action";
import { useUpdateOrder } from "../actions/update-order.action";
import { useDeleteOrder } from "../actions/delete-order.action";

import type { SelectOrderT } from "core/zod";

const ORDER_STATUSES = ["confirmed", "packing", "dispatched", "delivered", "returned"] as const;

type OrderRow = {
  id: string;
  orderNumber: string;
  customerId: string;
  totalAmount: string;
  paymentType: string;
  createdBy: string;
  createdAt: string;
  status: string;
  actions: React.ReactNode;
};

function StatusCell({ order }: { order: SelectOrderT }) {
  const toastId = useId();
  const { mutate: update, isPending } = useUpdateOrder();

  const handleChange = (status: string) => {
    toast.loading("Updating status...", { id: toastId });
    update(
      { id: order.id, data: { status: status as any } },
      {
        onSuccess: () => toast.success("Status updated", { id: toastId }),
        onError: (err) => toast.error(err.message || "Failed to update", { id: toastId }),
      }
    );
  };

  return (
    <Select value={order.status} onValueChange={handleChange} disabled={isPending}>
      <SelectTrigger className="h-8 w-36 text-xs border-0 shadow-none focus:ring-0 p-0">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {ORDER_STATUSES.map((s) => (
          <SelectItem key={s} value={s} className="capitalize text-xs">
            {s}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

function DeleteCell({ id }: { id: string }) {
  const toastId = useId();
  const { mutate: del, isPending } = useDeleteOrder();

  const handleDelete = () => {
    toast.loading("Deleting order...", { id: toastId });
    del(id, {
      onSuccess: () => toast.success("Order deleted", { id: toastId }),
      onError: (err) => toast.error(err.message || "Failed to delete", { id: toastId }),
    });
  };

  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button variant="ghost" size="icon" className="h-7 w-7 text-red-500 hover:text-red-700 hover:bg-red-50">
          <Trash2 className="h-4 w-4" />
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete Order</AlertDialogTitle>
          <AlertDialogDescription>
            This action cannot be undone. The order will be permanently removed.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction
            onClick={handleDelete}
            disabled={isPending}
            className="bg-red-600 hover:bg-red-700"
          >
            Delete
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

export function OrdersTable() {
  const { data, isLoading, isError } = useGetOrders({ limit: 100 });

  const orders: SelectOrderT[] = data?.data ?? [];

  const columns: TableColumn<OrderRow>[] = [
    { key: "id", label: "ID", sticky: "left", sortable: false },
    { key: "orderNumber", label: "Order #", sortable: true },
    { key: "customerId", label: "Customer", sortable: true },
    { key: "totalAmount", label: "Amount", sortable: true },
    { key: "paymentType", label: "Payment", sortable: true },
    { key: "createdBy", label: "Created By", sortable: true },
    { key: "createdAt", label: "Date", sortable: true },
    { key: "status", label: "Status", sortable: false },
    { key: "actions", label: "", sticky: "right", sortable: false },
  ];

  const rows: OrderRow[] = orders.map((order) => ({
    id: order.id,
    orderNumber: order.orderNumber ?? "—",
    customerId: order.customerId ?? "—",
    totalAmount: order.totalAmount,
    paymentType: order.paymentType ?? "COD",
    createdBy: order.createdBy ?? "—",
    createdAt: order.createdAt
      ? new Date(order.createdAt).toLocaleDateString()
      : "—",
    status: order.status,
    actions: <DeleteCell id={order.id} />,
  }));

  // Override the status column to render a select dropdown
  const columnsWithStatusRender: TableColumn<OrderRow>[] = columns.map((col) =>
    col.key !== "status"
      ? col
      : {
          ...col,
          label: "Status",
        }
  );

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-16 text-gray-500">
        Loading orders...
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex items-center justify-center py-16 text-red-500">
        Failed to load orders.
      </div>
    );
  }

  // Build rows with live status cell (React node)
  const tableRows = orders.map((order) => ({
    id: order.id,
    orderNumber: order.orderNumber ?? "—",
    customerId: order.customerId ?? "—",
    totalAmount: order.totalAmount,
    paymentType: order.paymentType ?? "COD",
    createdBy: order.createdBy ?? "—",
    createdAt: order.createdAt
      ? new Date(order.createdAt).toLocaleDateString()
      : "—",
    status: <StatusCell order={order} />,
    actions: <DeleteCell id={order.id} />,
  }));

  return (
    <DynamicTable
      data={tableRows as any}
      columns={columnsWithStatusRender as any}
      tableName="Orders"
      showSearch
      stickyLastRow={false}
      pagination
      itemsPerPage={10}
    />
  );
}
