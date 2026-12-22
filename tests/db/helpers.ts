import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { btree_gist } from "@electric-sql/pglite/contrib/btree_gist";

/** Fresh in-memory PostgreSQL with every migration applied, without Docker. */
export async function createDb() {
  const db = await PGlite.create({ extensions: { btree_gist } });
  await db.exec("create role anon; create role authenticated; create role service_role bypassrls;");
  // Supabase grants public roles broad access by default: start from there.
  await db.exec(`alter default privileges in schema public grant all on tables to anon, authenticated;
    alter default privileges in schema public grant all on functions to anon, authenticated;`);
  const dir = join(process.cwd(), "supabase/migrations");
  for (const file of readdirSync(dir).sort()) {
    await db.exec(readFileSync(join(dir, file), "utf8"));
  }
  return db;
}

export async function one<T>(db: PGlite, sql: string, params: unknown[] = []): Promise<T> {
  const { rows } = await db.query<T>(sql, params);
  if (rows.length === 0) throw new Error(`No row for: ${sql}`);
  return rows[0];
}
