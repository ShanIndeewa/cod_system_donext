import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { betterAuth } from "better-auth";

import { type Database } from "../database";
import * as authSchema from "../database/schema/auth.schema";
import { admin, openAPI, organization } from "better-auth/plugins";
import { organizationClient } from "better-auth/client/plugins";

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
      // "https://bunplate-web.vercel.app",
      // "https://bunplate-api.vercel.app",
    ],

    database: drizzleAdapter(config.database, {
      provider: "pg",
      schema: authSchema,
      usePlural: true
    }),
    secret: config.secret,
    plugins: [admin(), openAPI(), organization(),organizationClient(), ...(config.plugins || [])],

    emailAndPassword: {
      enabled: true
    },

    advanced: {
      cookies: {
        session_token: {
          attributes: {
            sameSite: "none",
            secure: true,
            httpOnly: true
          }
        }
      },
      // Enable cross-subdomain cookies for Vercel deployment
      crossSubDomainCookies: isProduction
        ? {
            enabled: true,
            domain: ".donext.org"
          }
        : undefined,
      defaultCookieAttributes: {
        sameSite: "none" ,
        secure: true,
        httpOnly: true,
        partitioned: true
      }
    }
  });

  return baseAuthInstance;
}

export type AuthInstance = ReturnType<typeof configAuth>;

export type Session = AuthInstance["$Infer"]["Session"]