import type { Db, Param, RunResult, Stmt } from "./types";

/** Minimal shape of the D1 binding we use (avoids a hard dependency on workers types here). */
type D1Like = {
  prepare(sql: string): {
    bind(...v: Param[]): D1StmtLike;
  } & D1StmtLike;
  batch(stmts: D1StmtLike[]): Promise<{ meta: { changes?: number; last_row_id?: number } }[]>;
};
type D1StmtLike = {
  all<T>(): Promise<{ results: T[] }>;
  first<T>(): Promise<T | null>;
  run(): Promise<{ meta: { changes?: number; last_row_id?: number } }>;
};

const toRun = (meta: { changes?: number; last_row_id?: number }): RunResult => ({
  changes: meta.changes ?? 0,
  lastRowId: meta.last_row_id ?? 0,
});

export function d1Db(d1: D1Like): Db {
  const prep = (sql: string, params: Param[] = []) => d1.prepare(sql).bind(...params);
  return {
    async all<T>(sql: string, params?: Param[]) {
      return (await prep(sql, params).all<T>()).results;
    },
    first: <T>(sql: string, params?: Param[]) => prep(sql, params).first<T>(),
    async run(sql, params) {
      return toRun((await prep(sql, params).run()).meta);
    },
    async batch(stmts: Stmt[]) {
      const res = await d1.batch(stmts.map((s) => prep(s.sql, s.params)));
      return res.map((r) => toRun(r.meta));
    },
  };
}
