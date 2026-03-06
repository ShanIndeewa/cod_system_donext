"use client";

import { CreateOrderDialog } from "./create-order-dialog";
import { OrdersTable } from "./orders-table";
import { IconShoppingCart } from "@tabler/icons-react";

export function OrderManagement() {
  return (
    <div className="flex flex-col gap-6 p-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="bg-primary text-primary-foreground flex size-10 items-center justify-center rounded-lg">
            <IconShoppingCart className="size-5" />
          </div>
          <div>
            <h1 className="text-2xl font-bold font-heading tracking-tight">
              Orders
            </h1>
            <p className="text-sm text-muted-foreground">
              Manage and track all customer orders
            </p>
          </div>
        </div>

        <CreateOrderDialog />
      </div>

      {/* Table */}
      <OrdersTable />
    </div>
  );
}
