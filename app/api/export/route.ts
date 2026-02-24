import { NextResponse } from "next/server"
import { mapToVietnamForm } from "@/lib/form-mapper"
import type { SubmissionPayload } from "@/lib/form-mapper"

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}))
    const { payload = {}, visaTypeSlug = null } = body as {
      payload?: SubmissionPayload; visaTypeSlug?: string | null
    }
    const output = mapToVietnamForm(payload, visaTypeSlug)
    return NextResponse.json(output)
  } catch (e) {
    console.error("Export error:", e)
    return NextResponse.json({ error: "Export failed" }, { status: 500 })
  }
}
