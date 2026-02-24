import OpenAI from "openai"
import { checkEligibility } from "@/lib/visa-rules/engine"
import type { EligibilityResult } from "@/lib/visa-rules/types"

const SYSTEM_PROMPT = `You are a helpful visa assistant called VisaPath. You ONLY explain and rephrase. You NEVER state eligibility, required documents, or government fees — the system handles that. If asked about eligibility, say "The system will show your eligibility after you complete the questionnaire." Return a JSON object with: intent (string), extracted_fields (object), confidence (0-1), explanation (friendly text for the user). Do NOT include eligibility decisions.`

export interface OrchestratorResponse {
  ruleResult: EligibilityResult
  explanation: string | null
  usedAI: boolean
}

export async function runOrchestrator(input: {
  nationality: string
  destination: string
  purpose: string
  stayDuration: number
  entryType: "single" | "multiple"
  portOfEntry?: string
  userMessage?: string
}): Promise<OrchestratorResponse> {
  const ruleResult = checkEligibility({
    nationality: input.nationality,
    destination: input.destination,
    purpose: input.purpose,
    stayDuration: input.stayDuration,
    entryType: input.entryType,
    portOfEntry: input.portOfEntry,
  })

  let explanation: string | null = null
  let usedAI = false

  const apiKey = process.env.OPENAI_API_KEY
  if (apiKey && input.userMessage?.trim()) {
    try {
      const openai = new OpenAI({ apiKey })
      const completion = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          {
            role: "user",
            content: `User asked: "${input.userMessage}". They are from ${input.nationality}, traveling to ${input.destination} for ${input.stayDuration} days (${input.entryType} entry). Provide a friendly explanation. JSON only.`,
          },
        ],
        response_format: { type: "json_object" },
        max_tokens: 256,
      })
      const content = completion.choices[0]?.message?.content
      if (content) {
        const parsed = JSON.parse(content)
        if (parsed.explanation && typeof parsed.explanation === "string") {
          explanation = parsed.explanation.slice(0, 500)
          usedAI = true
        }
      }
    } catch {
      // LLM failed; fall back to rule-only
    }
  }

  return { ruleResult, explanation, usedAI }
}
