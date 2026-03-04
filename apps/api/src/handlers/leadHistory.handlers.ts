import * as HttpStatusCodes from "stoker/http-status-codes";
import * as HttpStatusPhrases from "stoker/http-status-phrases";

import { leadHistorys } from "core/database/schema";
import { prepareQueryParams } from "core/zod";
import { desc, sql, and, eq } from "drizzle-orm";

import { APIRouteHandler } from "@/types";
import type {
  ListRoute,
  CreateRoute,
  GetOneRoute,
  PatchRoute,
  RemoveRoute
} from "@/routes/leadHistory.routes";

// Get all lead history records as paginated response handler
// @ts-ignore
export const list: APIRouteHandler<ListRoute> = async (c) => {
  try {
    const db = c.get("db");
    const queryParams = c.req.valid("query");
    const { limit, offset, sort, page } = prepareQueryParams(queryParams);

    const allEntries = await db.query.leadHistorys.findMany({
      limit,
      offset,
      orderBy: (fields) => (sort === "asc" ? fields.createdAt : desc(fields.createdAt))
    });

    const totalCountQuery = await db
      .select({ count: sql<number>`count(*)` })
      .from(leadHistorys);

    const totalEntries = totalCountQuery[0]?.count || 0;
    const totalPages = Math.ceil(totalEntries / limit);

    return c.json(
      {
        data: allEntries,
        meta: { currentPage: page, limit, totalCount: totalEntries, totalPages }
      },
      HttpStatusCodes.OK
    );
  } catch (error) {
    return c.json(
      { message: (error as Error).message || HttpStatusPhrases.INTERNAL_SERVER_ERROR },
      HttpStatusCodes.INTERNAL_SERVER_ERROR
    );
  }
};

// Create new lead history record handler
// @ts-ignore
export const create: APIRouteHandler<CreateRoute> = async (c) => {
  try {
    const db = c.get("db");
    const session = c.get("session");
    const user = c.get("user");
    const body = c.req.valid("json");

    if (!session || !user) {
      return c.json({ message: HttpStatusPhrases.UNAUTHORIZED }, HttpStatusCodes.UNAUTHORIZED);
    }

    const created = await db.insert(leadHistorys).values({
      ...body,
      userId: user.id,
      organizationId: session.activeOrganizationId,
    }).returning();

    if (created.length === 0) {
      throw new Error("Failed to create lead history record");
    }

    return c.json(created[0], HttpStatusCodes.CREATED);
  } catch (error) {
    return c.json(
      { message: (error as Error).message || HttpStatusPhrases.INTERNAL_SERVER_ERROR },
      HttpStatusCodes.INTERNAL_SERVER_ERROR
    );
  }
};

// Get single lead history record by ID handler
export const getOne: APIRouteHandler<GetOneRoute> = async (c) => {
  try {
    const db = c.get("db");
    const { id } = c.req.valid("param");

    const entry = await db.query.leadHistorys.findFirst({
      where: (fields) => eq(fields.id, id)
    });

    if (!entry) {
      return c.json({ message: "Lead history record not found!" }, HttpStatusCodes.NOT_FOUND);
    }

    return c.json(entry, HttpStatusCodes.OK);
  } catch (error) {
    return c.json(
      { message: (error as Error).message || HttpStatusPhrases.INTERNAL_SERVER_ERROR },
      HttpStatusCodes.INTERNAL_SERVER_ERROR
    );
  }
};

// Update lead history record handler
export const patch: APIRouteHandler<PatchRoute> = async (c) => {
  try {
    const db = c.get("db");
    const session = c.get("session");

    if (!session) {
      return c.json({ message: HttpStatusPhrases.UNAUTHORIZED }, HttpStatusCodes.UNAUTHORIZED);
    }

    const body = c.req.valid("json");
    const { id } = c.req.valid("param");

    const updated = await db
      .update(leadHistorys)
      .set(body)
      .where(eq(leadHistorys.id, id))
      .returning();

    if (updated.length === 0) {
      return c.json({ message: "Lead history record not found!" }, HttpStatusCodes.NOT_FOUND);
    }

    return c.json(updated[0], HttpStatusCodes.OK);
  } catch (error) {
    return c.json(
      { message: (error as Error).message || HttpStatusPhrases.INTERNAL_SERVER_ERROR },
      HttpStatusCodes.INTERNAL_SERVER_ERROR
    );
  }
};

// Delete lead history record handler
export const remove: APIRouteHandler<RemoveRoute> = async (c) => {
  try {
    const db = c.get("db");
    const session = c.get("session");

    if (!session) {
      return c.json({ message: HttpStatusPhrases.UNAUTHORIZED }, HttpStatusCodes.UNAUTHORIZED);
    }

    const { id } = c.req.valid("param");

    const deleted = await db
      .delete(leadHistorys)
      .where(eq(leadHistorys.id, id))
      .returning();

    if (deleted.length === 0) {
      return c.json({ message: "Lead history record not found!" }, HttpStatusCodes.NOT_FOUND);
    }

    return c.json(HttpStatusCodes.NO_CONTENT);
  } catch (error) {
    return c.json(
      { message: (error as Error).message || HttpStatusPhrases.INTERNAL_SERVER_ERROR },
      HttpStatusCodes.INTERNAL_SERVER_ERROR
    );
  }
};
