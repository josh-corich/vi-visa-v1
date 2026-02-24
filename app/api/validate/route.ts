import { NextResponse } from "next/server"
import { validateSubmission } from "@/lib/validation"

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}))
    const result = validateSubmission(body)
    return NextResponse.json(result)
  } catch (e) {
    console.error("Validate error:", e)
    return NextResponse.json({ error: "Validation failed" }, { status: 500 })
  }
}
