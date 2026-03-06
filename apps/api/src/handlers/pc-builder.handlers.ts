import { compatibilityRules, pcBuilds, productComponentSpecs, products } from "core/database/schema";
import { and, desc, eq, sql } from "drizzle-orm";
import * as HttpStatusCodes from "stoker/http-status-codes";
import * as HttpStatusPhrases from "stoker/http-status-phrases";

import { APIRouteHandler } from "@/types";

import {
    calculateBuildPrice,
    checkBuildCompatibility,
    getCompatibleProductComponents
} from "@/handlers/pc-builder.helpers";

import type {
    CheckCompatibilityRoute,
    CloneBuildRoute,
    CreateBuildRoute,
    CreateComponentRoute,
    CreateRuleRoute,
    DeleteBuildRoute,
    DeleteComponentRoute,
    DeleteRuleRoute,
    GetBuildRoute,
    GetCompatibleComponentsRoute,
    ListBuildsRoute,
    ListComponentsRoute,
    ListRulesRoute,
    UpdateBuildRoute,
    UpdateComponentRoute,
    UpdateRuleRoute
} from "@/routes/pc-builder.routes";

// ============= PC BUILDS HANDLERS =============

// @ts-ignore
export const getPcBuilds: APIRouteHandler<ListBuildsRoute> = async (c) => {
    const db = c.get("db");
    const { userId, isPublic, isTemplate, page, limit } = c.req.valid("query");

    const pageNum = page || 1;
    const limitNum = limit || 20;
    const offset = (pageNum - 1) * limitNum;

    const conditions = [];
    if (userId) conditions.push(eq(pcBuilds.userId, userId));
    if (isPublic !== undefined) conditions.push(eq(pcBuilds.isPublic, isPublic));
    if (isTemplate !== undefined)
        conditions.push(eq(pcBuilds.isTemplate, isTemplate));

    const [builds, totalResult] = await Promise.all([
        db
            .select()
            .from(pcBuilds)
            .where(conditions.length > 0 ? and(...conditions) : undefined)
            .orderBy(desc(pcBuilds.createdAt))
            .limit(limitNum)
            .offset(offset),
        db
            .select({ count: sql<number>`count(*)` })
            .from(pcBuilds)
            .where(conditions.length > 0 ? and(...conditions) : undefined)
    ]);

    const total = Number(totalResult[0]?.count || 0);

    return c.json(
        {
            builds,
            pagination: {
                page: pageNum,
                limit: limitNum,
                total,
                totalPages: Math.ceil(total / limitNum)
            }
        },
        HttpStatusCodes.OK
    );
};

// @ts-ignore
export const getPcBuildById: APIRouteHandler<GetBuildRoute> = async (c) => {
    const db = c.get("db");
    const { id } = c.req.valid("param");

    const build = await db.query.pcBuilds.findFirst({
        where: eq(pcBuilds.id, id),
        with: {
            processor: true,
            motherboard: true,
            memory: true,
            graphicCard: true,
            ssdNvme: true,
            hardDisk: true,
            powerSupply: true,
            cooler: true,
            pcCase: true,
            keyboard: true,
            mouse: true,
            mousePad: true,
            headset: true,
            speaker: true,
            ups: true,
            table: true,
            chair: true,
            thermalPaste: true,
            user: {
                columns: {
                    id: true,
                    name: true,
                    email: true,
                    image: true
                }
            }
        }
    });

    if (!build) {
        return c.json({ message: "PC build not found" }, HttpStatusCodes.NOT_FOUND);
    }

    return c.json(build, HttpStatusCodes.OK);
};

// @ts-ignore
export const createPcBuild: APIRouteHandler<CreateBuildRoute> = async (c) => {
    const db = c.get("db");
    const user = c.get("user");

    if (!user) {
        return c.json(
            { message: HttpStatusPhrases.UNAUTHORIZED },
            HttpStatusCodes.UNAUTHORIZED
        );
    }

    const body = c.req.valid("json");

    const { isCompatible, issues, estimatedWattage } =
        await checkBuildCompatibility(db, body);
    const totalPrice = await calculateBuildPrice(db, body);

    const cleanArrayField = (arr: any) => {
        if (!arr || !Array.isArray(arr)) return undefined;
        const filtered = arr.filter((item: any) => item && item !== "");
        return filtered.length > 0 ? filtered : undefined;
    };

    const cleanStringField = (value: any) =>
        value === "" || value === null ? undefined : value;

    const buildData: any = {
        name: body.name,
        description: body.description,
        userId: user.id,
        compatibilityIssues: issues,
        totalPrice: totalPrice.toString(),
        estimatedWattage,
        memoryQuantity: body.memoryQuantity,
        isPublic: body.isPublic,
        isTemplate: body.isTemplate
    };

    const fieldMappings = [
        "processorId", "motherboardId", "memoryId", "graphicCardId",
        "ssdNvmeId", "hardDiskId", "powerSupplyId", "coolerId", "pcCaseId",
        "keyboardId", "mouseId", "mousePadId", "headsetId", "speakerId",
        "upsId", "tableId", "chairId", "thermalPasteId"
    ];

    for (const field of fieldMappings) {
        const cleaned = cleanStringField((body as any)[field]);
        if (cleaned !== undefined) buildData[field] = cleaned;
    }

    const arrayMappings = ["fanIds", "extraSsdNvmeIds", "extraHardDiskIds", "monitorIds", "softwareIds", "cableIds"];
    for (const field of arrayMappings) {
        const cleaned = cleanArrayField((body as any)[field]);
        if (cleaned !== undefined) buildData[field] = cleaned;
    }

    try {
        const [newBuild] = await db.insert(pcBuilds).values(buildData).returning();
        return c.json(newBuild, HttpStatusCodes.CREATED);
    } catch (error: any) {
        if (error?.code === "23503") {
            return c.json(
                {
                    message: "Invalid product reference",
                    detail: error?.detail || "One or more product IDs do not exist"
                },
                HttpStatusCodes.BAD_REQUEST
            );
        }
        throw error;
    }
};

// @ts-ignore
export const updatePcBuild: APIRouteHandler<UpdateBuildRoute> = async (c) => {
    const db = c.get("db");
    const user = c.get("user");
    const { id } = c.req.valid("param");
    const body = c.req.valid("json");

    if (!user) {
        return c.json(
            { message: HttpStatusPhrases.UNAUTHORIZED },
            HttpStatusCodes.UNAUTHORIZED
        );
    }

    const existingBuild = await db.query.pcBuilds.findFirst({
        where: eq(pcBuilds.id, id)
    });

    if (!existingBuild) {
        return c.json({ message: "PC build not found" }, HttpStatusCodes.NOT_FOUND);
    }

    if (existingBuild.userId !== user.id) {
        return c.json(
            { message: HttpStatusPhrases.FORBIDDEN },
            HttpStatusCodes.FORBIDDEN
        );
    }

    const updatedComponents = { ...existingBuild, ...body };

    const { isCompatible, issues, estimatedWattage } =
        await checkBuildCompatibility(db, updatedComponents);
    const totalPrice = await calculateBuildPrice(db, updatedComponents);

    const [updatedBuild] = await db
        .update(pcBuilds)
        .set({
            ...body,
            compatibilityIssues: issues,
            totalPrice: totalPrice.toString(),
            estimatedWattage,
            updatedAt: new Date()
        })
        .where(eq(pcBuilds.id, id))
        .returning();

    return c.json(updatedBuild, HttpStatusCodes.OK);
};

// @ts-ignore
export const deletePcBuild: APIRouteHandler<DeleteBuildRoute> = async (c) => {
    const db = c.get("db");
    const user = c.get("user");
    const { id } = c.req.valid("param");

    if (!user) {
        return c.json(
            { message: HttpStatusPhrases.UNAUTHORIZED },
            HttpStatusCodes.UNAUTHORIZED
        );
    }

    const existingBuild = await db.query.pcBuilds.findFirst({
        where: eq(pcBuilds.id, id)
    });

    if (!existingBuild) {
        return c.json({ message: "PC build not found" }, HttpStatusCodes.NOT_FOUND);
    }

    if (existingBuild.userId !== user.id) {
        return c.json(
            { message: HttpStatusPhrases.FORBIDDEN },
            HttpStatusCodes.FORBIDDEN
        );
    }

    await db.delete(pcBuilds).where(eq(pcBuilds.id, id));

    return c.json(
        { message: "PC build deleted successfully" },
        HttpStatusCodes.OK
    );
};

// @ts-ignore
export const clonePcBuild: APIRouteHandler<CloneBuildRoute> = async (c) => {
    const db = c.get("db");
    const user = c.get("user");
    const { id } = c.req.valid("param");

    if (!user) {
        return c.json(
            { message: HttpStatusPhrases.UNAUTHORIZED },
            HttpStatusCodes.UNAUTHORIZED
        );
    }

    const existingBuild = await db.query.pcBuilds.findFirst({
        where: eq(pcBuilds.id, id)
    });

    if (!existingBuild) {
        return c.json({ message: "PC build not found" }, HttpStatusCodes.NOT_FOUND);
    }

    const { id: _id, createdAt, updatedAt, userId, ...buildData } = existingBuild;

    const [clonedBuild] = await db
        .insert(pcBuilds)
        .values({
            ...buildData,
            userId: user.id,
            name: `${buildData.name} (Copy)`,
            isPublic: false
        })
        .returning();

    return c.json(clonedBuild, HttpStatusCodes.CREATED);
};

// ============= COMPATIBILITY HANDLERS =============

// @ts-ignore
export const checkCompatibilityHandler: APIRouteHandler<CheckCompatibilityRoute> = async (c) => {
    const db = c.get("db");
    const body = c.req.valid("json");

    const result = await checkBuildCompatibility(db, body);

    return c.json(result, HttpStatusCodes.OK);
};

// @ts-ignore
export const getCompatibleComponentsHandler: APIRouteHandler<GetCompatibleComponentsRoute> = async (c) => {
    const db = c.get("db");
    const { componentType, buildId, currentComponents } = c.req.valid("query");

    let parsedCurrentComponents = currentComponents
        ? JSON.parse(currentComponents as string)
        : undefined;

    if (buildId) {
        const build = await db.query.pcBuilds.findFirst({
            where: eq(pcBuilds.id, buildId)
        });

        if (build) {
            parsedCurrentComponents = {
                processorId: build.processorId || undefined,
                motherboardId: build.motherboardId || undefined,
                memoryId: build.memoryId || undefined,
                graphicCardId: build.graphicCardId || undefined,
                pcCaseId: build.pcCaseId || undefined,
                powerSupplyId: build.powerSupplyId || undefined
            };
        }
    }

    const compatibleComponents = await getCompatibleProductComponents(
        db,
        componentType,
        parsedCurrentComponents
    );

    return c.json(compatibleComponents, HttpStatusCodes.OK);
};

// ============= COMPONENT SPECS HANDLERS =============

// @ts-ignore
export const getComponentSpecs: APIRouteHandler<ListComponentsRoute> = async (c) => {
    const db = c.get("db");
    const {
        page,
        limit,
        componentType,
        socketType,
        memoryType,
        formFactor
    } = c.req.valid("query");

    const pageNum = page || 1;
    const limitNum = limit || 20;
    const offset = (pageNum - 1) * limitNum;

    const conditions = [];
    if (componentType)
        conditions.push(eq(productComponentSpecs.componentType, componentType as any));
    if (socketType)
        conditions.push(eq(productComponentSpecs.socketType, socketType as any));
    if (memoryType)
        conditions.push(eq(productComponentSpecs.memoryType, memoryType as any));
    if (formFactor)
        conditions.push(eq(productComponentSpecs.formFactor, formFactor as any));

    const [specs, totalResult] = await Promise.all([
        db
            .select({ product: products, specs: productComponentSpecs })
            .from(productComponentSpecs)
            .innerJoin(products, eq(products.id, productComponentSpecs.productId))
            .where(conditions.length > 0 ? and(...conditions) : undefined)
            .limit(limitNum)
            .offset(offset),
        db
            .select({ count: sql<number>`count(*)` })
            .from(productComponentSpecs)
            .where(conditions.length > 0 ? and(...conditions) : undefined)
    ]);

    const total = Number(totalResult[0]?.count || 0);

    return c.json(
        {
            components: specs.map((s: any) => ({ ...s.product, specs: s.specs })),
            pagination: {
                page: pageNum,
                limit: limitNum,
                total,
                totalPages: Math.ceil(total / limitNum)
            }
        },
        HttpStatusCodes.OK
    );
};

// @ts-ignore
export const createComponentSpec: APIRouteHandler<CreateComponentRoute> = async (c) => {
    const db = c.get("db");
    const body = c.req.valid("json");

    const product = await db.query.products.findFirst({
        where: eq(products.id, body.productId)
    });

    if (!product) {
        return c.json({ message: "Product not found" }, HttpStatusCodes.NOT_FOUND);
    }

    const [newSpec] = await db
        .insert(productComponentSpecs)
        .values(body)
        .returning();

    return c.json(newSpec, HttpStatusCodes.CREATED);
};

// @ts-ignore
export const updateComponentSpec: APIRouteHandler<UpdateComponentRoute> = async (c) => {
    const db = c.get("db");
    const { id } = c.req.valid("param");
    const body = c.req.valid("json");

    const { productId, componentType, ...updateData } = body;

    const [updatedSpec] = await db
        .update(productComponentSpecs)
        .set({ ...updateData, updatedAt: new Date() })
        .where(eq(productComponentSpecs.id, id))
        .returning();

    if (!updatedSpec) {
        return c.json(
            { message: "Component spec not found" },
            HttpStatusCodes.NOT_FOUND
        );
    }

    return c.json(updatedSpec, HttpStatusCodes.OK);
};

// @ts-ignore
export const deleteComponentSpec: APIRouteHandler<DeleteComponentRoute> = async (c) => {
    const db = c.get("db");
    const { id } = c.req.valid("param");

    await db.delete(productComponentSpecs).where(eq(productComponentSpecs.id, id));

    return c.json(
        { message: "Component spec deleted successfully" },
        HttpStatusCodes.OK
    );
};

// ============= COMPATIBILITY RULES HANDLERS =============

// @ts-ignore
export const getCompatibilityRules: APIRouteHandler<ListRulesRoute> = async (c) => {
    const db = c.get("db");
    const rules = await db.select().from(compatibilityRules);
    return c.json(rules, HttpStatusCodes.OK);
};

// @ts-ignore
export const createCompatibilityRule: APIRouteHandler<CreateRuleRoute> = async (c) => {
    const db = c.get("db");
    const body = c.req.valid("json");

    const [newRule] = await db
        .insert(compatibilityRules)
        .values(body)
        .returning();

    return c.json(newRule, HttpStatusCodes.CREATED);
};

// @ts-ignore
export const updateCompatibilityRule: APIRouteHandler<UpdateRuleRoute> = async (c) => {
    const db = c.get("db");
    const { id } = c.req.valid("param");
    const body = c.req.valid("json");

    const [updatedRule] = await db
        .update(compatibilityRules)
        .set({ ...body, updatedAt: new Date() })
        .where(eq(compatibilityRules.id, id))
        .returning();

    if (!updatedRule) {
        return c.json(
            { message: "Compatibility rule not found" },
            HttpStatusCodes.NOT_FOUND
        );
    }

    return c.json(updatedRule, HttpStatusCodes.OK);
};

// @ts-ignore
export const deleteCompatibilityRule: APIRouteHandler<DeleteRuleRoute> = async (c) => {
    const db = c.get("db");
    const { id } = c.req.valid("param");

    await db.delete(compatibilityRules).where(eq(compatibilityRules.id, id));

    return c.json(
        { message: "Compatibility rule deleted successfully" },
        HttpStatusCodes.OK
    );
};
