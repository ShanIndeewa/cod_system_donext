import { createAPIRouter } from "@/lib/setup-api";
import { OpenAPI } from "@/types";

import { BASE_PATH } from "@/lib/constants";

import index from "../routes/index.route";
import tasks from "./tasks.registry";
import media from "./media.registry";
import system from "./system.registry";
import activityLogs from "./activityLogs.registry";
import couriers from "./couriers.registry";
import customers from "./customers.registry";
import deliveries from "./deliveries.registry";
import inventory from "./inventory.registry";
import leadHistory from "./leadHistory.registry";
import leads from "./leads.registry";
import orderItems from "./orderItems.registry";
import orders from "./orders.registry";
import packingLogs from "./packingLogs.registry";
import packingStages from "./packingStages.registry";
import products from "./products.registry";
import warehouses from "./warehouses.registry";

export function registerRoutes(app: OpenAPI) {
  const registeredApp = app
    .route("/", index)
    .route("/tasks", tasks)
    .route("/media", media)
    .route("/system", system)
    .route("/activity-logs", activityLogs)
    .route("/couriers", couriers)
    .route("/customers", customers)
    .route("/deliveries", deliveries)
    .route("/inventory", inventory)
    .route("/lead-history", leadHistory)
    .route("/leads", leads)
    .route("/order-items", orderItems)
    .route("/orders", orders)
    .route("/packing-logs", packingLogs)
    .route("/packing-stages", packingStages)
    .route("/products", products)
    .route("/warehouses", warehouses);

  return registeredApp;
}

// Standalone router instance and type export for RPC
export const router = registerRoutes(createAPIRouter().basePath(BASE_PATH));

export type Router = typeof router;
