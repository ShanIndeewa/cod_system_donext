/**
 * Local development server entry point.
 * Uses Bun's built-in HTTP server with the port from the .env file.
 */
import app from "./app";

const port = parseInt(process.env.PORT ?? "4000");

export default {
  fetch: app.fetch,
  port
};

console.log(`🚀 API server running on http://localhost:${port}`);
