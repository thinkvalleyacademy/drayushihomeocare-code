import Database from "better-sqlite3";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { sqliteDb } from "../../src/lib/db/sqlite";

/** Fresh in-memory database with all migrations applied, in order. */
export function testDb() {
  const raw = new Database(":memory:");
  raw.pragma("foreign_keys = ON");
  const dir = join(import.meta.dirname, "../../migrations");
  for (const f of readdirSync(dir).filter((f) => f.endsWith(".sql")).sort()) {
    raw.exec(readFileSync(join(dir, f), "utf8"));
  }
  return { raw, db: sqliteDb(raw) };
}
