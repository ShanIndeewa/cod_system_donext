import { createRoute, z } from "@hono/zod-openapi";
import * as HttpStatusCodes from "stoker/http-status-codes";
import { jsonContent, jsonContentRequired } from "stoker/openapi/helpers";

// Helpers Schemas
import {
  stringIdParamSchema,
  errorMessageSchema,
  queryParamsSchema,
  getPaginatedSchema
} from "core/zod";

// Entity Schemas
import { selectDeliverySchema, insertDeliverySchema, updateDeliverySchema } from "core/zod";
import { authMiddleware } from "@/middlewares/auth.middleware";

const tags: string[] = ["Deliveries"];

// List route definition
export const list = createRoute({
  tags,
  summary: "List all deliveries",
  path: "/",
  method: "get",
  request: {
    query: queryParamsSchema
  },
  responses: {
    [HttpStatusCodes.OK]: jsonContent(
      getPaginatedSchema(z.array(selectDeliverySchema)),
      "The list of deliveries"
    ),
    [HttpStatusCodes.INTERNAL_SERVER_ERROR]: jsonContent(
      errorMessageSchema,
      "Internal server error(s)"
    )
  }
});

// Create route definition
export const create = createRoute({
  tags,
  summary: "Create a new delivery",
  path: "/",
  method: "post",
  middleware: [authMiddleware],
  request: {
    body: jsonContentRequired(insertDeliverySchema, "The delivery to create")
  },
  responses: {
    [HttpStatusCodes.CREATED]: jsonContent(
      selectDeliverySchema,
      "The created delivery"
    ),
    [HttpStatusCodes.UNAUTHORIZED]: jsonContent(
      errorMessageSchema,
      "Unauthorized request"
    ),
    [HttpStatusCodes.UNPROCESSABLE_ENTITY]: jsonContent(
      errorMessageSchema,
      "The validation error(s)"
    ),
    [HttpStatusCodes.INTERNAL_SERVER_ERROR]: jsonContent(
      errorMessageSchema,
      "Internal server error(s)"
    )
  }
});

// Get single delivery route definition
export const getOne = createRoute({
  tags,
  summary: "Get a single delivery",
  method: "get",
  path: "/{id}",
  request: {
    params: stringIdParamSchema
  },
  responses: {
    [HttpStatusCodes.OK]: jsonContent(selectDeliverySchema, "Requested delivery"),
    [HttpStatusCodes.NOT_FOUND]: jsonContent(
      errorMessageSchema,
      "Delivery not found"
    ),
    [HttpStatusCodes.UNPROCESSABLE_ENTITY]: jsonContent(
      errorMessageSchema,
      "Invalid ID format"
    ),
    [HttpStatusCodes.INTERNAL_SERVER_ERROR]: jsonContent(
      errorMessageSchema,
      "Internal server error(s)"
    )
  }
});

// Patch route definition
export const patch = createRoute({
  tags,
  summary: "Update a delivery",
  path: "/{id}",
  method: "patch",
  middleware: [authMiddleware],
  request: {
    params: stringIdParamSchema,
    body: jsonContentRequired(updateDeliverySchema, "The delivery updates")
  },
  responses: {
    [HttpStatusCodes.OK]: jsonContent(selectDeliverySchema, "The updated delivery"),
    [HttpStatusCodes.UNAUTHORIZED]: jsonContent(
      errorMessageSchema,
      "Unauthorized request"
    ),
    [HttpStatusCodes.NOT_FOUND]: jsonContent(
      errorMessageSchema,
      "Delivery not found"
    ),
    [HttpStatusCodes.UNPROCESSABLE_ENTITY]: jsonContent(
      errorMessageSchema,
      "The validation error(s)"
    ),
    [HttpStatusCodes.INTERNAL_SERVER_ERROR]: jsonContent(
      errorMessageSchema,
      "Internal server error(s)"
    )
  }
});

// Remove delivery route definition
export const remove = createRoute({
  tags,
  summary: "Remove a delivery",
  path: "/{id}",
  method: "delete",
  middleware: [authMiddleware],
  request: {
    params: stringIdParamSchema
  },
  responses: {
    [HttpStatusCodes.NO_CONTENT]: {
      description: "Delivery deleted"
    },
    [HttpStatusCodes.UNAUTHORIZED]: jsonContent(
      errorMessageSchema,
      "Unauthorized request"
    ),
    [HttpStatusCodes.NOT_FOUND]: jsonContent(
      errorMessageSchema,
      "Delivery not found"
    ),
    [HttpStatusCodes.UNPROCESSABLE_ENTITY]: jsonContent(
      errorMessageSchema,
      "Invalid ID format"
    ),
    [HttpStatusCodes.INTERNAL_SERVER_ERROR]: jsonContent(
      errorMessageSchema,
      "Internal server error(s)"
    )
  }
});

export type ListRoute = typeof list;
export type CreateRoute = typeof create;
export type GetOneRoute = typeof getOne;
export type PatchRoute = typeof patch;
export type RemoveRoute = typeof remove;
