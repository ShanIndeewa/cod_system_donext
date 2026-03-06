import { hc } from "hono/client";
import type { Router } from "../../types";

export type Client = ReturnType<typeof hc<Router>>;

export default (url: string, options?: Parameters<typeof hc>[1]): Client =>
  hc<Router>(url, {
    ...options,
    fetch: (input: string | URL | Request, init?: RequestInit) => {
      // Use new Headers() to correctly handle both Headers instances and plain objects.
      // Spreading a Headers instance ({...headersInstance}) yields {} and drops all headers.
      const mergedHeaders = new Headers(init?.headers);
      if (options?.headers) {
        Object.entries(options.headers as Record<string, string>).forEach(
          ([k, v]) => mergedHeaders.set(k, v)
        );
      }
      return fetch(input, {
        ...init,
        credentials: "include",
        headers: mergedHeaders
      });
    }
  });
