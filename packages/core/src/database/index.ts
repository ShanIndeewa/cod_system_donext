import { neonConfig, Pool } from "@neondatabase/serverless";
import { drizzle as drizzleNeon, NeonDatabase } from "drizzle-orm/neon-serverless";
import { drizzle as drizzlePostgres, PostgresJsDatabase } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import ws from "ws";

import * as schema from "./schema";

// Database type support: 'neon' for serverless or 'postgres' for localhost/pgAdmin
const DB_TYPE = (process.env.DB_TYPE || "neon") as "neon" | "postgres";

// Database instance - supports both Neon WebSocket and Postgres drivers
let db: NeonDatabase<typeof schema> | PostgresJsDatabase<typeof schema>;

export type Database = typeof db;

/**
 * Initialize the database connection
 * Supports both Neon (serverless) and local PostgreSQL via postgres-js driver
 * @param databaseUrl - PostgreSQL connection string
 * @returns Initialized database instance
 */
export function initDatabase(databaseUrl: string) {
  if (db) {
    return db;
  }

  // Switch between Neon WebSocket and PostgreSQL drivers based on DB_TYPE
  if (DB_TYPE === "neon") {
    // Neon: serverless PostgreSQL - uses WebSocket driver (supports transactions)
    neonConfig.webSocketConstructor = ws;
    const pool = new Pool({ connectionString: databaseUrl });
    db = drizzleNeon(pool, { schema });
    console.log("Database initialized with Neon (WebSocket/serverless)");
  } else {
    // Postgres: local PostgreSQL or managed instance - uses postgres-js driver
    // Better for development/localhost and pgAdmin connections
    const client = postgres(databaseUrl);
    db = drizzlePostgres(client, { schema });
    console.log("Database initialized with PostgreSQL driver");
  }

  return db;
}

/**
 * Get the database instance
 * @returns Initialized database instance
 * @throws Error if database not initialized
 */
export function getDatabase() {
  if (!db) {
    throw new Error("Database not initialized.");
  }

  return db;
}
