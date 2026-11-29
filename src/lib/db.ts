import fs from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { Pool, type PoolClient } from "pg";

const nodeRequire = createRequire(import.meta.url);

export type SqlParam = string | number | boolean | null;

export interface DbAdapter {
  driver: "sqlite" | "postgres";
  query<T = Record<string, unknown>>(
    sql: string,
    params?: SqlParam[]
  ): Promise<T[]>;
  queryOne<T = Record<string, unknown>>(
    sql: string,
    params?: SqlParam[]
  ): Promise<T | null>;
  execute(sql: string, params?: SqlParam[]): Promise<void>;
  execScript(sql: string): Promise<void>;
  transaction<T>(fn: (tx: DbAdapter) => Promise<T>): Promise<T>;
}

function prepareSqliteQuery(
  sql: string,
  params: SqlParam[] = []
): { sql: string; params: (string | number | null)[] } {
  const expandedParams: (string | number | null)[] = [];
  const normalizedSql = sql.replace(/\$(\d+)/g, (_, numStr: string) => {
    const idx = Number(numStr) - 1;
    const val = params[idx];
    if (typeof val === "boolean") {
      expandedParams.push(val ? 1 : 0);
    } else if (val === undefined) {
      expandedParams.push(null);
    } else {
      expandedParams.push(val);
    }
    return "?";
  });
  return { sql: normalizedSql, params: expandedParams };
}

// Dynamic wrapper for Node 22 built-in node:sqlite to keep compatibility with bundlers
type SqliteDbInstance = {
  exec(sql: string): void;
  prepare(sql: string): {
    all(...params: unknown[]): Record<string, unknown>[];
    get(...params: unknown[]): Record<string, unknown> | undefined;
    run(...params: unknown[]): { changes: number };
  };
};

let sqliteInstance: SqliteDbInstance | null = null;
let pgPool: Pool | null = null;
let initPromise: Promise<void> | null = null;

function isPostgresMode(): boolean {
  const driver = process.env.DB_DRIVER?.toLowerCase();
  if (driver === "postgres" || driver === "postgresql") return true;
  if (driver === "sqlite") return false;
  return Boolean(
    process.env.DATABASE_URL &&
      (process.env.DATABASE_URL.startsWith("postgres://") ||
        process.env.DATABASE_URL.startsWith("postgresql://"))
  );
}

async function getSqliteDb(): Promise<SqliteDbInstance> {
  if (sqliteInstance) return sqliteInstance;
  const sqlitePath = process.env.SQLITE_PATH || path.join(process.cwd(), "data", "keylany.db");
  const dir = path.dirname(sqlitePath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  const mod = nodeRequire("node:sqlite") as {
    DatabaseSync: new (path: string) => SqliteDbInstance;
  };
  const db = new mod.DatabaseSync(sqlitePath) as unknown as SqliteDbInstance;
  db.exec("PRAGMA foreign_keys = ON;");
  db.exec("PRAGMA journal_mode = WAL;");
  db.exec("PRAGMA busy_timeout = 5000;");
  sqliteInstance = db;
  return db;
}

function getPgPool(): Pool {
  if (pgPool) return pgPool;
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("DATABASE_URL is required when DB_DRIVER=postgres");
  }
  pgPool = new Pool({
    connectionString,
    ssl:
      process.env.NODE_ENV === "production" && !connectionString.includes("localhost")
        ? { rejectUnauthorized: false }
        : undefined,
  });
  return pgPool;
}

function createPgAdapter(client: Pool | PoolClient): DbAdapter {
  const adapter: DbAdapter = {
    driver: "postgres",
    async query<T = Record<string, unknown>>(sql: string, params: SqlParam[] = []) {
      const res = await client.query(sql, params);
      return res.rows as T[];
    },
    async queryOne<T = Record<string, unknown>>(sql: string, params: SqlParam[] = []) {
      const res = await client.query(sql, params);
      return (res.rows[0] as T | undefined) ?? null;
    },
    async execute(sql: string, params: SqlParam[] = []) {
      await client.query(sql, params);
    },
    async execScript(sql: string) {
      await client.query(sql);
    },
    async transaction<T>(fn: (tx: DbAdapter) => Promise<T>): Promise<T> {
      if ("release" in client) {
        return fn(adapter);
      }
      const txClient = await (client as Pool).connect();
      try {
        await txClient.query("BEGIN ISOLATION LEVEL SERIALIZABLE");
        const txAdapter = createPgAdapter(txClient);
        const result = await fn(txAdapter);
        await txClient.query("COMMIT");
        return result;
      } catch (err) {
        await txClient.query("ROLLBACK");
        throw err;
      } finally {
        txClient.release();
      }
    },
  };
  return adapter;
}

async function createSqliteAdapter(inTx = false): Promise<DbAdapter> {
  const db = await getSqliteDb();
  const adapter: DbAdapter = {
    driver: "sqlite",
    async query<T = Record<string, unknown>>(sql: string, params: SqlParam[] = []) {
      const prepared = prepareSqliteQuery(sql, params);
      const stmt = db.prepare(prepared.sql);
      return stmt.all(...prepared.params) as T[];
    },
    async queryOne<T = Record<string, unknown>>(sql: string, params: SqlParam[] = []) {
      const prepared = prepareSqliteQuery(sql, params);
      const stmt = db.prepare(prepared.sql);
      return (stmt.get(...prepared.params) as T | undefined) ?? null;
    },
    async execute(sql: string, params: SqlParam[] = []) {
      const prepared = prepareSqliteQuery(sql, params);
      const stmt = db.prepare(prepared.sql);
      stmt.run(...prepared.params);
    },
    async execScript(sql: string) {
      db.exec(sql);
    },
    async transaction<T>(fn: (tx: DbAdapter) => Promise<T>): Promise<T> {
      if (inTx) {
        return fn(adapter);
      }
      db.exec("BEGIN IMMEDIATE;");
      try {
        const txAdapter = await createSqliteAdapter(true);
        const result = await fn(txAdapter);
        db.exec("COMMIT;");
        return result;
      } catch (err) {
        db.exec("ROLLBACK;");
        throw err;
      }
    },
  };
  return adapter;
}

export async function getRawDb(): Promise<DbAdapter> {
  if (isPostgresMode()) {
    return createPgAdapter(getPgPool());
  }
  return createSqliteAdapter();
}

export async function getDb(): Promise<DbAdapter> {
  if (!initPromise) {
    initPromise = (async () => {
      const db = await getRawDb();
      const migrationsDir = path.join(process.cwd(), "database", "migrations");
      if (fs.existsSync(migrationsDir)) {
        const files = fs
          .readdirSync(migrationsDir)
          .filter((f) => f.endsWith(".sql"))
          .sort();
        for (const file of files) {
          const sql = fs.readFileSync(path.join(migrationsDir, file), "utf8");
          await db.execScript(sql);
        }
      }
      const { seedDatabaseIfEmpty } = await import("@/lib/seed");
      await seedDatabaseIfEmpty(db);
    })().catch((err) => {
      initPromise = null;
      throw err;
    });
  }
  await initPromise;
  return getRawDb();
}
