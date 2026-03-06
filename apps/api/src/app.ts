let app: OpenAPIHono<APIBindings>;

// Import at module-level for faster cold starts
import { OpenAPIHono } from "@hono/zod-openapi";
import { Hono } from "hono";

import { initDatabase } from "core/database";
import type { Database } from "core/database";
import { setupAuth } from "core/auth/setup";

import type { APIBindings } from "./types";
import { setupAPI } from "./lib/setup-api";
import { registerRoutes } from "./registry";
import configureOpenAPI from "./lib/open-api-config";

// Module-level initialization - runs during cold start
let db: Database;

try {
  // Initialize database connection at module load
  db = initDatabase(process.env.DATABASE_URL!);

  // Initialize authentication at module load
  setupAuth({
    database: db,
    secret: process.env.BETTER_AUTH_SECRET!
  });

  app = registerRoutes(setupAPI());

  configureOpenAPI(app);
} catch (error) {
  console.error("Failed to initialize database/auth:", error);

  // Fallback app that returns 500 for all requests (with CORS so browser can read the error)
  const fallback = new Hono<APIBindings>();
  const { cors } = await import("hono/cors");

  fallback.use(
    "*",
    cors({
      origin: (origin) => {
        const allowedOrigins = [
          "http://localhost:3000",
          "http://localhost:4000",
          ...(process.env.CLIENT_URL ? [process.env.CLIENT_URL] : []),
          ...(process.env.TRUSTED_ORIGINS
            ? process.env.TRUSTED_ORIGINS.split(",").map((o) => o.trim()).filter(Boolean)
            : [])
        ];
        if (!origin) return process.env.CLIENT_URL ?? "http://localhost:3000";
        if (allowedOrigins.includes(origin)) return origin;
        if (/^https:\/\/[a-z0-9-]+(\.vercel\.app)$/.test(origin)) return origin;
        return process.env.CLIENT_URL ?? "http://localhost:3000";
      },
      allowHeaders: ["Content-Type", "Authorization", "Cookie"],
      allowMethods: ["POST", "GET", "PUT", "DELETE", "PATCH", "OPTIONS"],
      credentials: true
    })
  );

  fallback.all("*", (c) => {
    return c.json(
      { error: "Internal Server Error: Initialization Failed", details: error instanceof Error ? error.message : String(error) },
      500
    );
  });

  app = fallback as unknown as OpenAPIHono<APIBindings>;
}

export default app;
