/**
 * Small data-access interface (HLD ADR-3) so the same code runs on
 * Cloudflare D1 (Plan 1) and on a SQLite file on a VM (Plans 2 and 3).
 */
export type Param = string | number | null;
export type Stmt = { sql: string; params?: Param[] };
export type RunResult = { changes: number; lastRowId: number };

export interface Db {
  all<T = Record<string, unknown>>(sql: string, params?: Param[]): Promise<T[]>;
  first<T = Record<string, unknown>>(sql: string, params?: Param[]): Promise<T | null>;
  run(sql: string, params?: Param[]): Promise<RunResult>;
  /** Runs all statements atomically: all succeed or none are applied. */
  batch(stmts: Stmt[]): Promise<RunResult[]>;
}

export const isUniqueViolation = (err: unknown, column?: string): boolean => {
  const msg = String((err as { message?: string })?.message ?? err);
  if (!/UNIQUE constraint failed/i.test(msg)) return false;
  return column ? msg.includes(column) : true;
};
