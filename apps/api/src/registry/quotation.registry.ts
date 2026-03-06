import { createAPIRouter } from "@/lib/setup-api";

import * as handlers from "@/handlers/quotation.handlers";
import * as routes from "@/routes/quotation.routes";

const router = createAPIRouter()
  .openapi(routes.list, handlers.list)
  .openapi(routes.create, handlers.create)
  .openapi(routes.getOne, handlers.getOne)
  .openapi(routes.update, handlers.update)
  .openapi(routes.remove, handlers.remove)
  .openapi(routes.updateStatus, handlers.updateStatus)
  .openapi(routes.generatePDF, handlers.generatePDF)
  .openapi(routes.getUserQuotations, handlers.getUserQuotations);

export default router;
