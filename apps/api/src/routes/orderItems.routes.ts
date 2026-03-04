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
import { selectOrderItemSchema, insertOrderItemSchema, updateOrderItemSchema } from "core/zod";
import { authMiddleware } from "@/middlewares/auth.middleware";

const tags: string[] = ["Order Items"];

// List route definition
export const list = createRoute({
  tags,
  summary: "List all order items",
  path: "/",
  method: "get",
  request: {
    query: queryParamsSchema
  },
  responses: {
    [HttpStatusCodes.OK]: jsonContent(
      getPaginatedSchema(z.array(selectOrderItemSchema)),
      "The list of order items"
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
  summary: "Create a new order item",
  path: "/",
  method: "post",
  middleware: [authMiddleware],
  request: {
    body: jsonContentRequired(insertOrderItemSchema, "The order item to create")
  },
  responses: {
    [HttpStatusCodes.CREATED]: jsonContent(
      selectOrderItemSchema,
      "The created order item"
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

// Get single order item route definition
export const getOne = createRoute({
  tags,
  summary: "Get a single order item",
  method: "get",
  path: "/{id}",
  request: {
    params: stringIdParamSchema
  },
  responses: {
    [HttpStatusCodes.OK]: jsonContent(selectOrderItemSchema, "Requested order item"),
    [HttpStatusCodes.NOT_FOUND]: jsonContent(
      errorMessageSchema,
      "Order item not found"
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
  summary: "Update an order item",
  path: "/{id}",
  method: "patch",
  middleware: [authMiddleware],
  request: {
    params: stringIdParamSchema,
    body: jsonContentRequired(updateOrderItemSchema, "The order item updates")
  },
  responses: {
    [HttpStatusCodes.OK]: jsonContent(selectOrderItemSchema, "The updated order item"),
    [HttpStatusCodes.UNAUTHORIZED]: jsonContent(
      errorMessageSchema,
      "Unauthorized request"
    ),
    [HttpStatusCodes.NOT_FOUND]: jsonContent(
      errorMessageSchema,
      "Order item not found"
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

// Remove order item route definition
export const remove = createRoute({
  tags,
  summary: "Remove an order item",
  path: "/{id}",
  method: "delete",
  middleware: [authMiddleware],
  request: {
    params: stringIdParamSchema
  },
  responses: {
    [HttpStatusCodes.NO_CONTENT]: {
      description: "Order item deleted"
    },
    [HttpStatusCodes.UNAUTHORIZED]: jsonContent(
      errorMessageSchema,
      "Unauthorized request"
    ),
    [HttpStatusCodes.NOT_FOUND]: jsonContent(
      errorMessageSchema,
      "Order item not found"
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
