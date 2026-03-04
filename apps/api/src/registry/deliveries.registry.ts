import { createAPIRouter } from "@/lib/setup-api";

import * as handlers from "@/handlers/deliveries.handlers";
import * as routes from "@/routes/deliveries.routes";

const router = createAPIRouter()
  .openapi(routes.list, handlers.list)
  .openapi(routes.create, handlers.create)
  .openapi(routes.getOne, handlers.getOne)
  .openapi(routes.patch, handlers.patch)
  .openapi(routes.remove, handlers.remove);

export default router;
