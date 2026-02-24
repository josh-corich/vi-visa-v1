import { NextResponse } from "next/server"
import { db, submissions } from "@/lib/db"
import { eq } from "drizzle-orm"

function parseJson(s: unknown) {
  if (typeof s !== "string") return s ?? {}
  try { return JSON.parse(s) } catch { return {} }
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const [row] = db.select().from(submissions).where(eq(submissions.id, id)).limit(1).all()
    if (!row)
      return NextResponse.json({ error: "Not found" }, { status: 404 })
    return NextResponse.json({
      id: row.id,
      status: row.status,
      paidAt: row.paidAt,
      payload: parseJson(row.payload),
    })
  } catch (e) {
    console.error("Submission GET error:", e)
    return NextResponse.json({ error: "Failed to fetch submission" }, { status: 500 })
  }
}
