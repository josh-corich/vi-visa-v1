import { createClient } from "@libsql/client"
import { drizzle } from "drizzle-orm/libsql"
import * as schema from "./schema"

const client = createClient({
  url: process.env.TURSO_DATABASE_URL ?? "file:./data/vi_visa.sqlite",
  authToken: process.env.TURSO_AUTH_TOKEN,
})

client.executeMultiple(`
  CREATE TABLE IF NOT EXISTS sessions (
    id TEXT PRIMARY KEY,
    anonymous_id TEXT NOT NULL,
    email TEXT,
    country_slug TEXT,
    visa_type_slug TEXT,
    state TEXT NOT NULL DEFAULT '{}',
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS submissions (
    id TEXT PRIMARY KEY,
    session_id TEXT NOT NULL REFERENCES sessions(id) ON DELETE CASCADE,
    payload TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'draft',
    validation_result TEXT,
    paid_at TEXT,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS audit_log (
    id TEXT PRIMARY KEY,
    entity TEXT NOT NULL,
    entity_id TEXT NOT NULL,
    action TEXT NOT NULL,
    changed_by TEXT,
    diff TEXT,
    created_at TEXT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS idx_sessions_anon ON sessions(anonymous_id);
  CREATE INDEX IF NOT EXISTS idx_submissions_session ON submissions(session_id);
`)

export const db = drizzle(client, { schema })
export { sessions, submissions, auditLog } from "./schema"
