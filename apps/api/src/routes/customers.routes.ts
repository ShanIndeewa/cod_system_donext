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
import { selectCustomerSchema, insertCustomerSchema, updateCustomerSchema } from "core/zod";
import { authMiddleware } from "@/middlewares/auth.middleware";

const tags: string[] = ["Customers"];

// List route definition
export const list = createRoute({
  tags,
  summary: "List all customers",
  path: "/",
  method: "get",
  request: {
    query: queryParamsSchema
  },
  responses: {
    [HttpStatusCodes.OK]: jsonContent(
      getPaginatedSchema(z.array(selectCustomerSchema)),
      "The list of customers"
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
  summary: "Create a new customer",
  path: "/",
  method: "post",
  middleware: [authMiddleware],
  request: {
    body: jsonContentRequired(insertCustomerSchema, "The customer to create")
  },
  responses: {
    [HttpStatusCodes.CREATED]: jsonContent(
      selectCustomerSchema,
      "The created customer"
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

// Get single customer route definition
export const getOne = createRoute({
  tags,
  summary: "Get a single customer",
  method: "get",
  path: "/{id}",
  request: {
    params: stringIdParamSchema
  },
  responses: {
    [HttpStatusCodes.OK]: jsonContent(selectCustomerSchema, "Requested customer"),
    [HttpStatusCodes.NOT_FOUND]: jsonContent(
      errorMessageSchema,
      "Customer not found"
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
  summary: "Update a customer",
  path: "/{id}",
  method: "patch",
  middleware: [authMiddleware],
  request: {
    params: stringIdParamSchema,
    body: jsonContentRequired(updateCustomerSchema, "The customer updates")
  },
  responses: {
    [HttpStatusCodes.OK]: jsonContent(selectCustomerSchema, "The updated customer"),
    [HttpStatusCodes.UNAUTHORIZED]: jsonContent(
      errorMessageSchema,
      "Unauthorized request"
    ),
    [HttpStatusCodes.NOT_FOUND]: jsonContent(
      errorMessageSchema,
      "Customer not found"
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

// Remove customer route definition
export const remove = createRoute({
  tags,
  summary: "Remove a customer",
  path: "/{id}",
  method: "delete",
  middleware: [authMiddleware],
  request: {
    params: stringIdParamSchema
  },
  responses: {
    [HttpStatusCodes.NO_CONTENT]: {
      description: "Customer deleted"
    },
    [HttpStatusCodes.UNAUTHORIZED]: jsonContent(
      errorMessageSchema,
      "Unauthorized request"
    ),
    [HttpStatusCodes.NOT_FOUND]: jsonContent(
      errorMessageSchema,
      "Customer not found"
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
