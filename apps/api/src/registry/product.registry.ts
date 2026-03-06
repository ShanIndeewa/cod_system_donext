import { createAPIRouter } from "@/lib/setup-api";

import * as handlers from "@/handlers/product.handlers";
import * as routes from "@/routes/product.routes";

const router = createAPIRouter()
  .openapi(routes.list, handlers.list)
  .openapi(routes.create, handlers.create)
  .openapi(routes.getOne, handlers.getOne)
  .openapi(routes.update, handlers.update)
  .openapi(routes.remove, handlers.remove)
  .openapi(routes.updateStock, handlers.updateStock)
  .openapi(routes.updateVariantStock, handlers.updateVariantStock);

export default router;
