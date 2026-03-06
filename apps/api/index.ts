/**
 * This file is the entry point for Vercel build.
 * Vercel Node.js runtime requires a Node.js HTTP handler — use Hono's
 * official Vercel adapter from @hono/node-server/vercel.
 */
import { handle } from "@hono/node-server/vercel";
import app from "./src/app";

export default handle(app);
