import { setupAPI } from "@/lib/setup-api";
import { OpenAPI } from "@/types";

import { BASE_PATH } from "@/lib/constants";

import index from "../routes/index.route";
import tasks from "./tasksnew.registry";
import brands from "./brands.registry";
import cart from "./cart.registry";
import categories from "./categories.registry";
import media from "./media.registry";
import orders from "./orders.registry";
import product from "./product.registry";
import quotations from "./quotation.registry";
import tasksnew from "./tasksnew.registry";
import pcBuilder from "./pc-builder.registry";


export function registerRoutes(app: OpenAPI) {
  const registeredApp = app
    .route("/", index)
    .route("/tasks", tasks)
    .route("/brands", brands)
    .route("/cart", cart)
    .route("/categories", categories)
    .route("/media", media)
    .route("/orders", orders)
    .route("/products", product)
    .route("/quotations", quotations)
    .route("/tasksnew", tasksnew)
    .route("/pc-builder", pcBuilder);

  return registeredApp;
}

// Standalone router instance and type export for RPC
export const router = registerRoutes(setupAPI());

export type Router = typeof router;
