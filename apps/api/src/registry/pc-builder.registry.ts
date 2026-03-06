import { createAPIRouter } from "@/lib/setup-api";

import * as handlers from "@/handlers/pc-builder.handlers";
import * as routes from "@/routes/pc-builder.routes";

const router = createAPIRouter()
    // PC Builds
    .openapi(routes.listBuilds, handlers.getPcBuilds)
    .openapi(routes.getBuild, handlers.getPcBuildById)
    .openapi(routes.createBuild, handlers.createPcBuild)
    .openapi(routes.updateBuild, handlers.updatePcBuild)
    .openapi(routes.deleteBuild, handlers.deletePcBuild)
    .openapi(routes.cloneBuild, handlers.clonePcBuild)
    // Compatibility
    .openapi(routes.checkCompatibility, handlers.checkCompatibilityHandler)
    .openapi(routes.getCompatibleComponents, handlers.getCompatibleComponentsHandler)
    // Component Specs
    .openapi(routes.listComponents, handlers.getComponentSpecs)
    .openapi(routes.createComponent, handlers.createComponentSpec)
    .openapi(routes.updateComponent, handlers.updateComponentSpec)
    .openapi(routes.deleteComponent, handlers.deleteComponentSpec)
    // Compatibility Rules
    .openapi(routes.listRules, handlers.getCompatibilityRules)
    .openapi(routes.createRule, handlers.createCompatibilityRule)
    .openapi(routes.updateRule, handlers.updateCompatibilityRule)
    .openapi(routes.deleteRule, handlers.deleteCompatibilityRule);

export default router;
