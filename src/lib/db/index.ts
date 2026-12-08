import { env } from "cloudflare:workers";
import { d1Db } from "./d1";
import type { Db } from "./types";

/** Database for the current runtime. On Cloudflare this is the D1 binding `DB`. */
export const getDb = (): Db => d1Db((env as unknown as { DB: Parameters<typeof d1Db>[0] }).DB);
export type { Db } from "./types";
