import * as HttpStatusCodes from "stoker/http-status-codes";
import * as HttpStatusPhrases from "stoker/http-status-phrases";

import { leads } from "core/database/schema";
import { prepareQueryParams } from "core/zod";
import { desc, sql, and, ilike, eq } from "drizzle-orm";

import { APIRouteHandler } from "@/types";
import type {
  ListRoute,
  CreateRoute,
  GetOneRoute,
  PatchRoute,
  RemoveRoute
} from "@/routes/leads.routes";

// Get all leads as paginated response handler
// @ts-ignore
export const list: APIRouteHandler<ListRoute> = async (c) => {
  try {
    const db = c.get("db");
    const queryParams = c.req.valid("query");
    const { limit, offset, search, sort, page } = prepareQueryParams(queryParams);

    const allEntries = await db.query.leads.findMany({
      limit,
      offset,
      where: (fields, { ilike, and }) => {
        const conditions = [];
        if (search) {
          conditions.push(ilike(fields.fullName, `%${search}%`));
        }
        return conditions.length > 0 ? and(...conditions) : undefined;
      },
      orderBy: (fields) => (sort === "asc" ? fields.createdAt : desc(fields.createdAt))
    });

    const totalCountQuery = await db
      .select({ count: sql<number>`count(*)` })
      .from(leads)
      .where(search ? and(ilike(leads.fullName, `%${search}%`)) : undefined);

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

// Create new lead handler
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

    // Ensure organizationId is null if empty or undefined
    const organizationId = session.activeOrganizationId && session.activeOrganizationId.trim() 
      ? session.activeOrganizationId 
      : null;

    // Sanitize empty strings to undefined for optional fields
    const sanitizeEmptyString = (value: any) => {
      if (typeof value === 'string' && value.trim() === '') {
        return undefined;
      }
      return value;
    };

    const created = await db.insert(leads).values({
      source: body.source,
      fullName: body.fullName,
      phone: body.phone,
      address: sanitizeEmptyString(body.address),
      region: sanitizeEmptyString(body.region),
      status: body.status,
      assignedTo: sanitizeEmptyString(body.assignedTo),
      userId: user.id,
      organizationId,
    }).returning();

    if (created.length === 0) {
      throw new Error("Failed to create lead");
    }

    return c.json(created[0], HttpStatusCodes.CREATED);
  } catch (error) {
    return c.json(
      { message: (error as Error).message || HttpStatusPhrases.INTERNAL_SERVER_ERROR },
      HttpStatusCodes.INTERNAL_SERVER_ERROR
    );
  }
};

// Get single lead by ID handler
export const getOne: APIRouteHandler<GetOneRoute> = async (c) => {
  try {
    const db = c.get("db");
    const { id } = c.req.valid("param");

    const entry = await db.query.leads.findFirst({
      where: (fields) => eq(fields.id, id)
    });

    if (!entry) {
      return c.json({ message: "Lead not found!" }, HttpStatusCodes.NOT_FOUND);
    }

    return c.json(entry, HttpStatusCodes.OK);
  } catch (error) {
    return c.json(
      { message: (error as Error).message || HttpStatusPhrases.INTERNAL_SERVER_ERROR },
      HttpStatusCodes.INTERNAL_SERVER_ERROR
    );
  }
};

// Update lead handler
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
      .update(leads)
      .set(body)
      .where(eq(leads.id, id))
      .returning();

    if (updated.length === 0) {
      return c.json({ message: "Lead not found!" }, HttpStatusCodes.NOT_FOUND);
    }

    return c.json(updated[0], HttpStatusCodes.OK);
  } catch (error) {
    return c.json(
      { message: (error as Error).message || HttpStatusPhrases.INTERNAL_SERVER_ERROR },
      HttpStatusCodes.INTERNAL_SERVER_ERROR
    );
  }
};

// Delete lead handler
export const remove: APIRouteHandler<RemoveRoute> = async (c) => {
  try {
    const db = c.get("db");
    const session = c.get("session");

    if (!session) {
      return c.json({ message: HttpStatusPhrases.UNAUTHORIZED }, HttpStatusCodes.UNAUTHORIZED);
    }

    const { id } = c.req.valid("param");

    const deleted = await db
      .delete(leads)
      .where(eq(leads.id, id))
      .returning();

    if (deleted.length === 0) {
      return c.json({ message: "Lead not found!" }, HttpStatusCodes.NOT_FOUND);
    }

    return c.json(HttpStatusCodes.NO_CONTENT);
  } catch (error) {
    return c.json(
      { message: (error as Error).message || HttpStatusPhrases.INTERNAL_SERVER_ERROR },
      HttpStatusCodes.INTERNAL_SERVER_ERROR
    );
  }
};
