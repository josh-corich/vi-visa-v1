import { NextResponse } from "next/server"
import { getOrCreateAnonymousId } from "@/lib/session"
import { db, sessions } from "@/lib/db"
import { eq, desc } from "drizzle-orm"

function parseJson(s: unknown): Record<string, unknown> {
  if (typeof s !== "string") return (s as Record<string, unknown>) ?? {}
  try { return JSON.parse(s) } catch { return {} }
}

export async function GET() {
  try {
    const anonymousId = await getOrCreateAnonymousId()
    const rows = db.select().from(sessions)
      .where(eq(sessions.anonymousId, anonymousId))
      .orderBy(desc(sessions.updatedAt))
      .limit(1).all()
    const row = rows[0]
    return NextResponse.json({
      anonymousId,
      session: row ? { ...row, state: parseJson(row.state) } : null,
    })
  } catch (e) {
    console.error("Session GET error:", e)
    return NextResponse.json({ error: "Failed to get session" }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const anonymousId = await getOrCreateAnonymousId()
    const body = await request.json().catch(() => ({}))
    const { email, countrySlug, visaTypeSlug, state } = body as {
      email?: string; countrySlug?: string; visaTypeSlug?: string; state?: Record<string, unknown>
    }
    const now = new Date().toISOString()

    const rows = db.select().from(sessions)
      .where(eq(sessions.anonymousId, anonymousId))
      .orderBy(desc(sessions.updatedAt))
      .limit(1).all()
    const existing = rows[0]

    if (existing) {
      const merged = state ? { ...parseJson(existing.state), ...state } : parseJson(existing.state)
      db.update(sessions).set({
        ...(email !== undefined && { email }),
        ...(countrySlug !== undefined && { countrySlug }),
        ...(visaTypeSlug !== undefined && { visaTypeSlug }),
        ...(state !== undefined && { state: JSON.stringify(merged) }),
        updatedAt: now,
      }).where(eq(sessions.id, existing.id)).run()
      const [updated] = db.select().from(sessions).where(eq(sessions.id, existing.id)).limit(1).all()
      return NextResponse.json({ session: { ...updated, state: parseJson(updated?.state) } })
    }

    const id = crypto.randomUUID()
    db.insert(sessions).values({
      id,
      anonymousId,
      email: email ?? null,
      countrySlug: countrySlug ?? "vietnam",
      visaTypeSlug: visaTypeSlug ?? null,
      state: JSON.stringify(state ?? {}),
      createdAt: now,
      updatedAt: now,
    }).run()
    const [created] = db.select().from(sessions).where(eq(sessions.id, id)).limit(1).all()
    return NextResponse.json({ session: { ...created, state: parseJson(created?.state) } })
  } catch (e) {
    console.error("Session POST error:", e)
    return NextResponse.json({ error: "Failed to update session" }, { status: 500 })
  }
}
