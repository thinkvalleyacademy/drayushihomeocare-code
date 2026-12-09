import { env } from "cloudflare:workers";

/** Worker variables and secrets (LLD section 13). All optional at type level; callers check. */
export type AppEnv = {
  SITE_URL?: string;
  SESSION_SECRET?: string;
  TURNSTILE_SECRET?: string;
  EMAIL_API_KEY?: string;
  EMAIL_FROM?: string;
  NOTIFY_EMAIL?: string;
  ADMIN_EMAIL?: string;
  ADMIN_INITIAL_PASSWORD?: string;
};
export const appEnv = (): AppEnv => env as unknown as AppEnv;
