import { NextResponse } from "next/server"
import { checkEligibility } from "@/lib/visa-rules/engine"
import { db, auditLog } from "@/lib/db"

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}))
    const {
      nationality = "",
      destination = "vietnam",
      purpose = "tourism",
      stayDuration = 15,
      entryType = "single",
      portOfEntry,
    } = body

    const result = checkEligibility({
      nationality,
      destination,
      purpose,
      stayDuration: Number(stayDuration) || 15,
      entryType,
      portOfEntry,
    })

    try {
      db.insert(auditLog).values({
        id: crypto.randomUUID(),
        entity: "evaluation",
        entityId: `${destination}:${nationality}`,
        action: "result_shown",
        diff: JSON.stringify({
          eligible: result.eligible,
          visa: result.recommendedVisa?.visaType ?? null,
          docs: result.documentsRequired.length,
        }),
        createdAt: new Date().toISOString(),
      }).run()
    } catch { /* audit is best-effort */ }

    return NextResponse.json(result)
  } catch (e) {
    console.error("Evaluate error:", e)
    return NextResponse.json({ error: "Evaluation failed" }, { status: 500 })
  }
}
