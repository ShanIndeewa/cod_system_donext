import { createAPIRouter } from "@/lib/setup-api";

import * as handlers from "@/handlers/categories.handlers";
import * as routes from "@/routes/categories.routes";

const router = createAPIRouter()
  .openapi(routes.list, handlers.list)
  .openapi(routes.getCategoryTree, handlers.getCategoryTree)
  .openapi(routes.getOne, handlers.getOne)
  .openapi(routes.create, handlers.create)
  .openapi(routes.patch, handlers.patch)
  .openapi(routes.remove, handlers.remove)
  .openapi(routes.moveCategory, handlers.moveCategory)
  .openapi(routes.addSubcategory, handlers.addSubcategory)
  .openapi(routes.removeSubcategory, handlers.removeSubcategory)
  .openapi(routes.getProductsByCategory, handlers.productsByCategory);

export default router;
