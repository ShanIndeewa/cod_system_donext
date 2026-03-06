import { createAPIRouter } from "@/lib/setup-api";

import * as handlers from "@/handlers/orders.handlers";
import * as routes from "@/routes/orders.routes";

const router = createAPIRouter()
  .openapi(routes.list, handlers.list)
  .openapi(routes.getUserOrders, handlers.getUserOrders)
  .openapi(routes.getOrderById, handlers.getOrderById)
  .openapi(routes.checkout, handlers.checkout)
  .openapi(routes.calculateTotals, handlers.calculateTotals)
  .openapi(routes.updateOrderStatus, handlers.updateOrderStatus)
  .openapi(routes.cancelOrder, handlers.cancelOrder);

export default router;
