declare const router: import("@hono/zod-openapi").OpenAPIHono<import("../types").APIBindings, {
    "/": {
        $get: {
            input: {
                query: {
                    page?: string | undefined;
                    limit?: string | undefined;
                    sort?: "asc" | "desc" | undefined;
                    search?: string | undefined;
                };
            };
            output: {
                message: string;
            };
            outputFormat: "json";
            status: 500;
        } | {
            input: {
                query: {
                    page?: string | undefined;
                    limit?: string | undefined;
                    sort?: "asc" | "desc" | undefined;
                    search?: string | undefined;
                };
            };
            output: {
                data: {
                    id: string;
                    organizationId: string | null;
                    userId: string;
                    fullName: string;
                    phone: string;
                    address: string | null;
                    category: string;
                    codRiskScore: string | null;
                    updatedAt: string | null;
                    createdAt: string | null;
                }[];
                meta: {
                    currentPage: number;
                    limit: number;
                    totalCount: number;
                    totalPages: number;
                };
            };
            outputFormat: "json";
            status: 200;
        };
    };
} & {
    "/": {
        $post: {
            input: {
                json: {
                    fullName: string;
                    phone: string;
                    category: "golden" | "normal" | "blacklisted";
                    address?: string | undefined;
                    codRiskScore?: "low" | "medium" | "high" | undefined;
                };
            };
            output: {
                message: string;
            };
            outputFormat: "json";
            status: 500;
        } | {
            input: {
                json: {
                    fullName: string;
                    phone: string;
                    category: "golden" | "normal" | "blacklisted";
                    address?: string | undefined;
                    codRiskScore?: "low" | "medium" | "high" | undefined;
                };
            };
            output: {
                message: string;
            };
            outputFormat: "json";
            status: 401;
        } | {
            input: {
                json: {
                    fullName: string;
                    phone: string;
                    category: "golden" | "normal" | "blacklisted";
                    address?: string | undefined;
                    codRiskScore?: "low" | "medium" | "high" | undefined;
                };
            };
            output: {
                message: string;
            };
            outputFormat: "json";
            status: 422;
        } | {
            input: {
                json: {
                    fullName: string;
                    phone: string;
                    category: "golden" | "normal" | "blacklisted";
                    address?: string | undefined;
                    codRiskScore?: "low" | "medium" | "high" | undefined;
                };
            };
            output: {
                id: string;
                organizationId: string | null;
                userId: string;
                fullName: string;
                phone: string;
                address: string | null;
                category: string;
                codRiskScore: string | null;
                updatedAt: string | null;
                createdAt: string | null;
            };
            outputFormat: "json";
            status: 201;
        };
    };
} & {
    "/:id": {
        $get: {
            input: {
                param: {
                    id: string;
                };
            };
            output: {
                message: string;
            };
            outputFormat: "json";
            status: 500;
        } | {
            input: {
                param: {
                    id: string;
                };
            };
            output: {
                message: string;
            };
            outputFormat: "json";
            status: 422;
        } | {
            input: {
                param: {
                    id: string;
                };
            };
            output: {
                message: string;
            };
            outputFormat: "json";
            status: 404;
        } | {
            input: {
                param: {
                    id: string;
                };
            };
            output: {
                id: string;
                organizationId: string | null;
                userId: string;
                fullName: string;
                phone: string;
                address: string | null;
                category: string;
                codRiskScore: string | null;
                updatedAt: string | null;
                createdAt: string | null;
            };
            outputFormat: "json";
            status: 200;
        };
    };
} & {
    "/:id": {
        $patch: {
            input: {
                param: {
                    id: string;
                };
            } & {
                json: {
                    fullName?: string | undefined;
                    phone?: string | undefined;
                    address?: string | undefined;
                    category?: "golden" | "normal" | "blacklisted" | undefined;
                    codRiskScore?: "low" | "medium" | "high" | undefined;
                };
            };
            output: {
                message: string;
            };
            outputFormat: "json";
            status: 500;
        } | {
            input: {
                param: {
                    id: string;
                };
            } & {
                json: {
                    fullName?: string | undefined;
                    phone?: string | undefined;
                    address?: string | undefined;
                    category?: "golden" | "normal" | "blacklisted" | undefined;
                    codRiskScore?: "low" | "medium" | "high" | undefined;
                };
            };
            output: {
                message: string;
            };
            outputFormat: "json";
            status: 401;
        } | {
            input: {
                param: {
                    id: string;
                };
            } & {
                json: {
                    fullName?: string | undefined;
                    phone?: string | undefined;
                    address?: string | undefined;
                    category?: "golden" | "normal" | "blacklisted" | undefined;
                    codRiskScore?: "low" | "medium" | "high" | undefined;
                };
            };
            output: {
                message: string;
            };
            outputFormat: "json";
            status: 422;
        } | {
            input: {
                param: {
                    id: string;
                };
            } & {
                json: {
                    fullName?: string | undefined;
                    phone?: string | undefined;
                    address?: string | undefined;
                    category?: "golden" | "normal" | "blacklisted" | undefined;
                    codRiskScore?: "low" | "medium" | "high" | undefined;
                };
            };
            output: {
                message: string;
            };
            outputFormat: "json";
            status: 404;
        } | {
            input: {
                param: {
                    id: string;
                };
            } & {
                json: {
                    fullName?: string | undefined;
                    phone?: string | undefined;
                    address?: string | undefined;
                    category?: "golden" | "normal" | "blacklisted" | undefined;
                    codRiskScore?: "low" | "medium" | "high" | undefined;
                };
            };
            output: {
                id: string;
                organizationId: string | null;
                userId: string;
                fullName: string;
                phone: string;
                address: string | null;
                category: string;
                codRiskScore: string | null;
                updatedAt: string | null;
                createdAt: string | null;
            };
            outputFormat: "json";
            status: 200;
        };
    };
} & {
    "/:id": {
        $delete: {
            input: {
                param: {
                    id: string;
                };
            };
            output: {};
            outputFormat: string;
            status: 204;
        } | {
            input: {
                param: {
                    id: string;
                };
            };
            output: {
                message: string;
            };
            outputFormat: "json";
            status: 500;
        } | {
            input: {
                param: {
                    id: string;
                };
            };
            output: {
                message: string;
            };
            outputFormat: "json";
            status: 401;
        } | {
            input: {
                param: {
                    id: string;
                };
            };
            output: {
                message: string;
            };
            outputFormat: "json";
            status: 422;
        } | {
            input: {
                param: {
                    id: string;
                };
            };
            output: {
                message: string;
            };
            outputFormat: "json";
            status: 404;
        };
    };
}, "/">;
export default router;
