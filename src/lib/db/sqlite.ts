import type { Db, Param, Stmt } from "./types";

/** Minimal shape of a better-sqlite3 Database, used for tests and the VM hosting plans. */
type SqliteLike = {
  prepare(sql: string): {
    all(...p: Param[]): unknown[];
    get(...p: Param[]): unknown;
    run(...p: Param[]): { changes: number; lastInsertRowid: number | bigint };
  };
  transaction<R>(fn: () => R): () => R;
};

export function sqliteDb(db: SqliteLike): Db {
  const runOne = (s: Stmt) => {
    const r = db.prepare(s.sql).run(...(s.params ?? []));
    return { changes: r.changes, lastRowId: Number(r.lastInsertRowid) };
  };
  return {
    all: async <T>(sql: string, params: Param[] = []) => db.prepare(sql).all(...params) as T[],
    first: async <T>(sql: string, params: Param[] = []) =>
      ((db.prepare(sql).get(...params) as T | undefined) ?? null),
    run: async (sql, params = []) => runOne({ sql, params }),
    batch: async (stmts) => db.transaction(() => stmts.map(runOne))(),
  };
}
