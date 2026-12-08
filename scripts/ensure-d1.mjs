#!/usr/bin/env node
// Finds the D1 database named in wrangler.jsonc (creating it on first run) and writes its
// real database_id into wrangler.jsonc, so the build and deploy use it. Used by CI only.
// Needs CLOUDFLARE_API_TOKEN and CLOUDFLARE_ACCOUNT_ID in the environment.
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";

const CONFIG = "wrangler.jsonc";
const NAME = "ahc-db";
const wrangler = (...args) => execFileSync("npx", ["wrangler", ...args], { encoding: "utf8" });

const list = JSON.parse(wrangler("d1", "list", "--json"));
let db = list.find((d) => d.name === NAME);
if (!db) {
  console.log(`Creating D1 database ${NAME} (first deploy)...`);
  wrangler("d1", "create", NAME, "--location", "apac");
  db = JSON.parse(wrangler("d1", "list", "--json")).find((d) => d.name === NAME);
  if (!db) throw new Error(`D1 database ${NAME} not found after create`);
}
const id = db.uuid ?? db.database_id ?? db.id;
if (!/^[0-9a-f-]{36}$/.test(id)) throw new Error(`Unexpected D1 id: ${id}`);

const src = readFileSync(CONFIG, "utf8");
const out = src.replace(/"database_id":\s*"[^"]*"/, `"database_id": "${id}"`);
if (out === src && !src.includes(id)) throw new Error("database_id not found in wrangler.jsonc");
writeFileSync(CONFIG, out);
console.log(`Using D1 database ${NAME}`);
