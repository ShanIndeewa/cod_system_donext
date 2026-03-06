import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { betterAuth } from "better-auth";

import { type Database } from "../database";
import * as authSchema from "../database/schema/auth.schema";
import { admin, openAPI } from "better-auth/plugins";

export interface AuthConfigurations {
  database: Database;
  secret?: string;
  plugins?: Parameters<typeof betterAuth>[0]["plugins"];
}

export function configAuth(config: AuthConfigurations) {
  const isProduction =
    process.env.VERCEL_ENV === "production" ||
    process.env.NODE_ENV === "production";

  const baseAuthInstance = betterAuth({
    baseURL: process.env.BETTER_AUTH_URL,
    trustedOrigins: [
      "http://localhost:3000",
      "http://localhost:4000",
      ...(process.env.CLIENT_URL ? [process.env.CLIENT_URL] : []),
      // Extra origins from env (comma-separated)
      ...(process.env.TRUSTED_ORIGINS
        ? process.env.TRUSTED_ORIGINS.split(",").map((o) => o.trim()).filter(Boolean)
        : [])
    ],

    database: drizzleAdapter(config.database, {
      provider: "pg",
      schema: authSchema,
      usePlural: true
    }),
    secret: config.secret,
    plugins: [admin(), openAPI(), ...(config.plugins || [])],

    emailAndPassword: {
      enabled: true
    },

    advanced: {
      cookies: {
        session_token: {
          attributes: {
            sameSite: isProduction ? "none" : "lax",
            secure: isProduction,
            httpOnly: true
          }
        }
      },
      // Enable cross-subdomain cookies for Vercel deployment
      crossSubDomainCookies: isProduction
        ? {
            enabled: true,
            domain: ".vercel.app" // Share cookies across *.vercel.app subdomains
          }
        : undefined,
      defaultCookieAttributes: {
        sameSite: isProduction ? "none" : "lax",
        secure: isProduction,
        httpOnly: true,
        ...(isProduction ? { partitioned: true } : {})
      }
    }
  });

  return baseAuthInstance;
}

export type AuthInstance = ReturnType<typeof configAuth>;
