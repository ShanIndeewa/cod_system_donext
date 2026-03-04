import * as HttpStatusCodes from "stoker/http-status-codes";
import * as HttpStatusPhrases from "stoker/http-status-phrases";

import { activityLogs } from "core/database/schema";
import { prepareQueryParams } from "core/zod";
import { desc, sql, and, ilike, eq } from "drizzle-orm";

import { APIRouteHandler } from "@/types";
import type {
  ListRoute,
  CreateRoute,
  GetOneRoute,
  PatchRoute,
  RemoveRoute
} from "@/routes/activityLogs.routes";

// Get all activity logs as paginated response handler
// @ts-ignore
export const list: APIRouteHandler<ListRoute> = async (c) => {
  try {
    const db = c.get("db");
    const queryParams = c.req.valid("query");
    const { limit, offset, search, sort, page } = prepareQueryParams(queryParams);

    const allEntries = await db.query.activityLogs.findMany({
      limit,
      offset,
      where: (fields, { ilike, and }) => {
        const conditions = [];
        if (search) {
          conditions.push(ilike(fields.action, `%${search}%`));
        }
        return conditions.length > 0 ? and(...conditions) : undefined;
      },
      orderBy: (fields) => (sort === "asc" ? fields.createdAt : desc(fields.createdAt))
    });

    const totalCountQuery = await db
      .select({ count: sql<number>`count(*)` })
      .from(activityLogs)
      .where(search ? and(ilike(activityLogs.action, `%${search}%`)) : undefined);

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

// Create new activity log handler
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

    const created = await db.insert(activityLogs).values({
      ...body,
      userId: user.id,
      organizationId: session.activeOrganizationId,
    }).returning();

    if (created.length === 0) {
      throw new Error("Failed to create activity log");
    }

    return c.json(created[0], HttpStatusCodes.CREATED);
  } catch (error) {
    return c.json(
      { message: (error as Error).message || HttpStatusPhrases.INTERNAL_SERVER_ERROR },
      HttpStatusCodes.INTERNAL_SERVER_ERROR
    );
  }
};

// Get single activity log by ID handler
export const getOne: APIRouteHandler<GetOneRoute> = async (c) => {
  try {
    const db = c.get("db");
    const { id } = c.req.valid("param");

    const entry = await db.query.activityLogs.findFirst({
      where: (fields) => eq(fields.id, id)
    });

    if (!entry) {
      return c.json({ message: "Activity log not found!" }, HttpStatusCodes.NOT_FOUND);
    }

    return c.json(entry, HttpStatusCodes.OK);
  } catch (error) {
    return c.json(
      { message: (error as Error).message || HttpStatusPhrases.INTERNAL_SERVER_ERROR },
      HttpStatusCodes.INTERNAL_SERVER_ERROR
    );
  }
};

// Update activity log handler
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
      .update(activityLogs)
      .set(body)
      .where(eq(activityLogs.id, id))
      .returning();

    if (updated.length === 0) {
      return c.json({ message: "Activity log not found!" }, HttpStatusCodes.NOT_FOUND);
    }

    return c.json(updated[0], HttpStatusCodes.OK);
  } catch (error) {
    return c.json(
      { message: (error as Error).message || HttpStatusPhrases.INTERNAL_SERVER_ERROR },
      HttpStatusCodes.INTERNAL_SERVER_ERROR
    );
  }
};

// Delete activity log handler
export const remove: APIRouteHandler<RemoveRoute> = async (c) => {
  try {
    const db = c.get("db");
    const session = c.get("session");

    if (!session) {
      return c.json({ message: HttpStatusPhrases.UNAUTHORIZED }, HttpStatusCodes.UNAUTHORIZED);
    }

    const { id } = c.req.valid("param");

    const deleted = await db
      .delete(activityLogs)
      .where(eq(activityLogs.id, id))
      .returning();

    if (deleted.length === 0) {
      return c.json({ message: "Activity log not found!" }, HttpStatusCodes.NOT_FOUND);
    }

    return c.json(HttpStatusCodes.NO_CONTENT);
  } catch (error) {
    return c.json(
      { message: (error as Error).message || HttpStatusPhrases.INTERNAL_SERVER_ERROR },
      HttpStatusCodes.INTERNAL_SERVER_ERROR
    );
  }
};
