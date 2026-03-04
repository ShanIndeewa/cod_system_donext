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
import { selectPackingLogSchema, insertPackingLogSchema, updatePackingLogSchema } from "core/zod";
import { authMiddleware } from "@/middlewares/auth.middleware";

const tags: string[] = ["Packing Logs"];

// List route definition
export const list = createRoute({
  tags,
  summary: "List all packing logs",
  path: "/",
  method: "get",
  request: {
    query: queryParamsSchema
  },
  responses: {
    [HttpStatusCodes.OK]: jsonContent(
      getPaginatedSchema(z.array(selectPackingLogSchema)),
      "The list of packing logs"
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
  summary: "Create a new packing log",
  path: "/",
  method: "post",
  middleware: [authMiddleware],
  request: {
    body: jsonContentRequired(insertPackingLogSchema, "The packing log to create")
  },
  responses: {
    [HttpStatusCodes.CREATED]: jsonContent(
      selectPackingLogSchema,
      "The created packing log"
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

// Get single packing log route definition
export const getOne = createRoute({
  tags,
  summary: "Get a single packing log",
  method: "get",
  path: "/{id}",
  request: {
    params: stringIdParamSchema
  },
  responses: {
    [HttpStatusCodes.OK]: jsonContent(selectPackingLogSchema, "Requested packing log"),
    [HttpStatusCodes.NOT_FOUND]: jsonContent(
      errorMessageSchema,
      "Packing log not found"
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
  summary: "Update a packing log",
  path: "/{id}",
  method: "patch",
  middleware: [authMiddleware],
  request: {
    params: stringIdParamSchema,
    body: jsonContentRequired(updatePackingLogSchema, "The packing log updates")
  },
  responses: {
    [HttpStatusCodes.OK]: jsonContent(selectPackingLogSchema, "The updated packing log"),
    [HttpStatusCodes.UNAUTHORIZED]: jsonContent(
      errorMessageSchema,
      "Unauthorized request"
    ),
    [HttpStatusCodes.NOT_FOUND]: jsonContent(
      errorMessageSchema,
      "Packing log not found"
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

// Remove packing log route definition
export const remove = createRoute({
  tags,
  summary: "Remove a packing log",
  path: "/{id}",
  method: "delete",
  middleware: [authMiddleware],
  request: {
    params: stringIdParamSchema
  },
  responses: {
    [HttpStatusCodes.NO_CONTENT]: {
      description: "Packing log deleted"
    },
    [HttpStatusCodes.UNAUTHORIZED]: jsonContent(
      errorMessageSchema,
      "Unauthorized request"
    ),
    [HttpStatusCodes.NOT_FOUND]: jsonContent(
      errorMessageSchema,
      "Packing log not found"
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
