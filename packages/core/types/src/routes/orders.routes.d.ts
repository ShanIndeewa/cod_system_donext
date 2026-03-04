import { z } from "@hono/zod-openapi";
export declare const list: {
    tags: string[];
    summary: string;
    path: "/";
    method: "get";
    request: {
        query: z.ZodObject<{
            page: z.ZodOptional<z.ZodString>;
            limit: z.ZodOptional<z.ZodString>;
            sort: z.ZodDefault<z.ZodOptional<z.ZodEnum<{
                asc: "asc";
                desc: "desc";
            }>>>;
            search: z.ZodOptional<z.ZodString>;
        }, z.core.$strip>;
    };
    responses: {
        200: {
            content: {
                "application/json": {
                    schema: z.ZodObject<{
                        data: z.ZodType<{
                            id: string;
                            organizationId: string | null;
                            userId: string;
                            orderNumber: string | null;
                            customerId: string | null;
                            status: string;
                            totalAmount: string;
                            paymentType: string | null;
                            createdBy: string | null;
                            updatedAt: Date | null;
                            createdAt: Date | null;
                        }[], unknown, z.core.$ZodTypeInternals<{
                            id: string;
                            organizationId: string | null;
                            userId: string;
                            orderNumber: string | null;
                            customerId: string | null;
                            status: string;
                            totalAmount: string;
                            paymentType: string | null;
                            createdBy: string | null;
                            updatedAt: Date | null;
                            createdAt: Date | null;
                        }[], unknown>>;
                        meta: z.ZodObject<{
                            currentPage: z.ZodNumber;
                            limit: z.ZodNumber;
                            totalCount: z.ZodNumber;
                            totalPages: z.ZodNumber;
                        }, z.core.$strip>;
                    }, z.core.$strip>;
                };
            };
            description: string;
        };
        500: {
            content: {
                "application/json": {
                    schema: z.ZodObject<{
                        message: z.ZodString;
                    }, z.core.$strip>;
                };
            };
            description: string;
        };
    };
} & {
    getRoutingPath(): "/";
};
export declare const create: {
    tags: string[];
    summary: string;
    path: "/";
    method: "post";
    middleware: import("hono").MiddlewareHandler<import("../types").APIBindings>[];
    request: {
        body: {
            required: boolean;
            content: {
                "application/json": {
                    schema: z.ZodObject<{
                        orderNumber: z.ZodOptional<z.ZodString>;
                        customerId: z.ZodOptional<z.ZodString>;
                        status: z.ZodEnum<{
                            returned: "returned";
                            dispatched: "dispatched";
                            delivered: "delivered";
                            confirmed: "confirmed";
                            packing: "packing";
                        }>;
                        totalAmount: z.ZodString;
                        paymentType: z.ZodDefault<z.ZodString>;
                        createdBy: z.ZodOptional<z.ZodString>;
                    }, z.core.$strip>;
                };
            };
            description: string;
        };
    };
    responses: {
        201: {
            content: {
                "application/json": {
                    schema: z.ZodObject<{
                        id: z.ZodString;
                        organizationId: z.ZodNullable<z.ZodString>;
                        userId: z.ZodString;
                        orderNumber: z.ZodNullable<z.ZodString>;
                        customerId: z.ZodNullable<z.ZodString>;
                        status: z.ZodString;
                        totalAmount: z.ZodString;
                        paymentType: z.ZodNullable<z.ZodString>;
                        createdBy: z.ZodNullable<z.ZodString>;
                        updatedAt: z.ZodNullable<z.ZodDate>;
                        createdAt: z.ZodNullable<z.ZodDate>;
                    }, z.core.$strip>;
                };
            };
            description: string;
        };
        401: {
            content: {
                "application/json": {
                    schema: z.ZodObject<{
                        message: z.ZodString;
                    }, z.core.$strip>;
                };
            };
            description: string;
        };
        422: {
            content: {
                "application/json": {
                    schema: z.ZodObject<{
                        message: z.ZodString;
                    }, z.core.$strip>;
                };
            };
            description: string;
        };
        500: {
            content: {
                "application/json": {
                    schema: z.ZodObject<{
                        message: z.ZodString;
                    }, z.core.$strip>;
                };
            };
            description: string;
        };
    };
} & {
    getRoutingPath(): "/";
};
export declare const getOne: {
    tags: string[];
    summary: string;
    method: "get";
    path: "/{id}";
    request: {
        params: z.ZodObject<{
            id: z.ZodString;
        }, z.core.$strip>;
    };
    responses: {
        200: {
            content: {
                "application/json": {
                    schema: z.ZodObject<{
                        id: z.ZodString;
                        organizationId: z.ZodNullable<z.ZodString>;
                        userId: z.ZodString;
                        orderNumber: z.ZodNullable<z.ZodString>;
                        customerId: z.ZodNullable<z.ZodString>;
                        status: z.ZodString;
                        totalAmount: z.ZodString;
                        paymentType: z.ZodNullable<z.ZodString>;
                        createdBy: z.ZodNullable<z.ZodString>;
                        updatedAt: z.ZodNullable<z.ZodDate>;
                        createdAt: z.ZodNullable<z.ZodDate>;
                    }, z.core.$strip>;
                };
            };
            description: string;
        };
        404: {
            content: {
                "application/json": {
                    schema: z.ZodObject<{
                        message: z.ZodString;
                    }, z.core.$strip>;
                };
            };
            description: string;
        };
        422: {
            content: {
                "application/json": {
                    schema: z.ZodObject<{
                        message: z.ZodString;
                    }, z.core.$strip>;
                };
            };
            description: string;
        };
        500: {
            content: {
                "application/json": {
                    schema: z.ZodObject<{
                        message: z.ZodString;
                    }, z.core.$strip>;
                };
            };
            description: string;
        };
    };
} & {
    getRoutingPath(): "/:id";
};
export declare const patch: {
    tags: string[];
    summary: string;
    path: "/{id}";
    method: "patch";
    middleware: import("hono").MiddlewareHandler<import("../types").APIBindings>[];
    request: {
        params: z.ZodObject<{
            id: z.ZodString;
        }, z.core.$strip>;
        body: {
            required: boolean;
            content: {
                "application/json": {
                    schema: z.ZodObject<{
                        orderNumber: z.ZodOptional<z.ZodOptional<z.ZodString>>;
                        customerId: z.ZodOptional<z.ZodOptional<z.ZodString>>;
                        status: z.ZodOptional<z.ZodOptional<z.ZodEnum<{
                            returned: "returned";
                            dispatched: "dispatched";
                            delivered: "delivered";
                            confirmed: "confirmed";
                            packing: "packing";
                        }>>>;
                        totalAmount: z.ZodOptional<z.ZodOptional<z.ZodString>>;
                        paymentType: z.ZodOptional<z.ZodOptional<z.ZodString>>;
                        createdBy: z.ZodOptional<z.ZodOptional<z.ZodString>>;
                    }, z.core.$strip>;
                };
            };
            description: string;
        };
    };
    responses: {
        200: {
            content: {
                "application/json": {
                    schema: z.ZodObject<{
                        id: z.ZodString;
                        organizationId: z.ZodNullable<z.ZodString>;
                        userId: z.ZodString;
                        orderNumber: z.ZodNullable<z.ZodString>;
                        customerId: z.ZodNullable<z.ZodString>;
                        status: z.ZodString;
                        totalAmount: z.ZodString;
                        paymentType: z.ZodNullable<z.ZodString>;
                        createdBy: z.ZodNullable<z.ZodString>;
                        updatedAt: z.ZodNullable<z.ZodDate>;
                        createdAt: z.ZodNullable<z.ZodDate>;
                    }, z.core.$strip>;
                };
            };
            description: string;
        };
        401: {
            content: {
                "application/json": {
                    schema: z.ZodObject<{
                        message: z.ZodString;
                    }, z.core.$strip>;
                };
            };
            description: string;
        };
        404: {
            content: {
                "application/json": {
                    schema: z.ZodObject<{
                        message: z.ZodString;
                    }, z.core.$strip>;
                };
            };
            description: string;
        };
        422: {
            content: {
                "application/json": {
                    schema: z.ZodObject<{
                        message: z.ZodString;
                    }, z.core.$strip>;
                };
            };
            description: string;
        };
        500: {
            content: {
                "application/json": {
                    schema: z.ZodObject<{
                        message: z.ZodString;
                    }, z.core.$strip>;
                };
            };
            description: string;
        };
    };
} & {
    getRoutingPath(): "/:id";
};
export declare const remove: {
    tags: string[];
    summary: string;
    path: "/{id}";
    method: "delete";
    middleware: import("hono").MiddlewareHandler<import("../types").APIBindings>[];
    request: {
        params: z.ZodObject<{
            id: z.ZodString;
        }, z.core.$strip>;
    };
    responses: {
        204: {
            description: string;
        };
        401: {
            content: {
                "application/json": {
                    schema: z.ZodObject<{
                        message: z.ZodString;
                    }, z.core.$strip>;
                };
            };
            description: string;
        };
        404: {
            content: {
                "application/json": {
                    schema: z.ZodObject<{
                        message: z.ZodString;
                    }, z.core.$strip>;
                };
            };
            description: string;
        };
        422: {
            content: {
                "application/json": {
                    schema: z.ZodObject<{
                        message: z.ZodString;
                    }, z.core.$strip>;
                };
            };
            description: string;
        };
        500: {
            content: {
                "application/json": {
                    schema: z.ZodObject<{
                        message: z.ZodString;
                    }, z.core.$strip>;
                };
            };
            description: string;
        };
    };
} & {
    getRoutingPath(): "/:id";
};
export type ListRoute = typeof list;
export type CreateRoute = typeof create;
export type GetOneRoute = typeof getOne;
export type PatchRoute = typeof patch;
export type RemoveRoute = typeof remove;
