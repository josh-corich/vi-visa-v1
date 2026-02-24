import { NextResponse } from "next/server"
import { getOrCreateAnonymousId } from "@/lib/session"
import { db, sessions, submissions } from "@/lib/db"
import { eq, desc } from "drizzle-orm"
import { stripe, FEE_AMOUNT_CENTS, FEE_CURRENCY } from "@/lib/stripe"
import { rateLimitCheck, getRateLimitKey } from "@/lib/rate-limit"

function parseJson(s: unknown): Record<string, unknown> {
  if (typeof s !== "string") return (s as Record<string, unknown>) ?? {}
  try { return JSON.parse(s) } catch { return {} }
}

export async function POST(request: Request) {
  const { allowed } = rateLimitCheck(getRateLimitKey(request))
  if (!allowed)
    return NextResponse.json({ error: "Too many requests" }, { status: 429 })

  try {
    const anonymousId = await getOrCreateAnonymousId()

    const [session] = db.select().from(sessions)
      .where(eq(sessions.anonymousId, anonymousId))
      .orderBy(desc(sessions.updatedAt))
      .limit(1).all()

    if (!session)
      return NextResponse.json({ error: "No session found. Complete the eligibility check first." }, { status: 400 })

    const body = await request.json().catch(() => ({}))
    const payload = body.payload ?? parseJson(session.state)
    const now = new Date().toISOString()
    const submissionId = crypto.randomUUID()

    db.insert(submissions).values({
      id: submissionId,
      sessionId: session.id,
      payload: JSON.stringify(payload),
      status: "draft",
      createdAt: now,
      updatedAt: now,
    }).run()

    const baseUrl = process.env.NEXT_PUBLIC_APP_URL
      ?? request.headers.get("origin")
      ?? "http://localhost:3000"

    // Dev bypass: if Stripe is not configured, mark as paid immediately and redirect
    if (!stripe) {
      db.update(submissions).set({
        status: "paid",
        paidAt: now,
        updatedAt: now,
      }).where(eq(submissions.id, submissionId)).run()
      return NextResponse.json({
        url: `${baseUrl}/checklist?paid=1&submission_id=${submissionId}`,
        submissionId,
        devBypass: true,
      })
    }

    const checkoutSession = await stripe.checkout.sessions.create({
      mode: "payment",
      payment_method_types: ["card"],
      line_items: [{
        price_data: {
          currency: FEE_CURRENCY,
          unit_amount: FEE_AMOUNT_CENTS,
          product_data: {
            name: "VisaPath — Vietnam visa assistant",
            description: "Document checklist, validation, and form-ready export",
          },
        },
        quantity: 1,
      }],
      success_url: `${baseUrl}/checklist?paid=1&submission_id=${submissionId}`,
      cancel_url: `${baseUrl}/assistant?canceled=1`,
      metadata: { submissionId, sessionId: session.id },
    })

    return NextResponse.json({ url: checkoutSession.url, submissionId })
  } catch (e) {
    console.error("Checkout error:", e)
    return NextResponse.json({ error: "Failed to create checkout" }, { status: 500 })
  }
}
