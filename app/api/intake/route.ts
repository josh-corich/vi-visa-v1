import { NextResponse } from "next/server"
import { runOrchestrator } from "@/lib/ai/orchestrator"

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
      userMessage,
    } = body

    const response = await runOrchestrator({
      nationality,
      destination,
      purpose,
      stayDuration: Number(stayDuration) || 15,
      entryType,
      portOfEntry,
      userMessage,
    })

    return NextResponse.json(response)
  } catch (e) {
    console.error("Intake error:", e)
    return NextResponse.json({ error: "Intake request failed" }, { status: 500 })
  }
}
