import { betterAuth } from "better-auth";
import { admin, openAPI, organization } from "better-auth/plugins";

export const auth = betterAuth({
  database: { type: "sqlite" } as any,
  plugins: [admin(), openAPI(), organization()],
  emailAndPassword: { enabled: true }
});
