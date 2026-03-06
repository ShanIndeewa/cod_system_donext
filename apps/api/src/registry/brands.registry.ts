import { createAPIRouter } from "@/lib/setup-api";

import * as handlers from "@/handlers/brands.handlers";
import * as routes from "@/routes/brands.route";

const router = createAPIRouter()
  .openapi(routes.list, handlers.list)
  .openapi(routes.create, handlers.create)
  .openapi(routes.getOne, handlers.getOne)
  .openapi(routes.update, handlers.update)
  .openapi(routes.remove, handlers.remove);

export default router;
