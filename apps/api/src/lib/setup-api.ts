import { OpenAPIHono } from "@hono/zod-openapi";
import type { Hook } from "@hono/zod-openapi";
import { cors } from "hono/cors";
import { notFound, onError, serveEmojiFavicon } from "stoker/middlewares";
import { logger } from "hono/logger";

import { getAuth } from "core/auth/setup";
import { getDatabase } from "core/database";

import { APIBindings, OpenAPI } from "@/types";
import { BASE_PATH } from "./constants";

const defaultHook: Hook<any, any, any, any> = (result, c) => {
  if (!result.success) {
    console.error("[Validation Error]", JSON.stringify(result.error?.issues ?? result.error, null, 2));
    return c.json({ success: false, error: result.error }, 422);
  }
};

// Helper: get session from a request using better-auth directly
export async function getSessionFromRequest(req: Request) {
  try {
    const auth = getAuth();
    const result = await auth.api.getSession({ headers: req.headers });
    return result ?? null;
  } catch {
    return null;
  }
}

// Create a new OpenAPIHono instance with API Bindings
// Includes db + session middleware so all subrouters automatically have access
export function createAPIRouter(): OpenAPIHono<APIBindings> {
  const router = new OpenAPIHono<APIBindings>({
    strict: false,
    defaultHook
  });

  // Inject Database into context
  router.use("*", async (c, next) => {
    c.set("db", getDatabase());
    await next();
  });

  // Attach session using better-auth directly (works regardless of subrouter nesting)
  router.use("*", async (c, next) => {
    try {
      const auth = getAuth();
      const result = await auth.api.getSession({ headers: c.req.raw.headers });
      c.set("session", result?.session ?? null);
      c.set("user", result?.user ?? null);
    } catch {
      c.set("session", null);
      c.set("user", null);
    }
    await next();
  });

  return router;
}

// Setup API
export function setupAPI(): OpenAPIHono<APIBindings> {
  const api = createAPIRouter().basePath(BASE_PATH) as OpenAPI;

  // Logging Middleware
  api.use("*", logger());

  // CORS Middleware
  const allowedOrigins = [
    "http://localhost:3000",
    "http://localhost:4000",
    // Extra origins from env (comma-separated, e.g. TRUSTED_ORIGINS=https://a.com,https://b.com)
    ...(process.env.CLIENT_URL ? [process.env.CLIENT_URL] : []),
    ...(process.env.TRUSTED_ORIGINS
      ? process.env.TRUSTED_ORIGINS.split(",").map((o) => o.trim()).filter(Boolean)
      : [])
  ];

  function isAllowedOrigin(origin: string): boolean {
    if (allowedOrigins.includes(origin)) return true;
    // Allow any Vercel preview or production deployment (*.vercel.app)
    if (/^https:\/\/[a-z0-9-]+(\.vercel\.app)$/.test(origin)) return true;
    return false;
  }

  api.use(
    "*",
    cors({
      origin: (origin) => {
        // Allow requests with no origin (like mobile apps or curl)
        if (!origin) return process.env.CLIENT_URL ?? "http://localhost:3000";
        return isAllowedOrigin(origin)
          ? origin
          : (process.env.CLIENT_URL ?? "http://localhost:3000");
      },
      allowHeaders: ["Content-Type", "Authorization", "Cookie"],
      allowMethods: ["POST", "GET", "PUT", "DELETE", "PATCH", "OPTIONS"],
      exposeHeaders: ["Content-Length", "Set-Cookie"],
      maxAge: 600,
      credentials: true
    })
  );

  // Serve Favicon for fun
  api.use("*", serveEmojiFavicon("🍔"));

  // Register BetterAuth Routing for API
  api.on(["POST", "GET"], "/auth/*", (c) => {
    const auth = getAuth();
    return auth.handler(c.req.raw);
  });

  // Error Handling Middleware
  api.onError(onError);

  // Not Found Middleware
  api.notFound(notFound);

  return api;
}
