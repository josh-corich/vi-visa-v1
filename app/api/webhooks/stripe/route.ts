import { NextResponse } from "next/server"
import { headers } from "next/headers"
import Stripe from "stripe"
import { stripe } from "@/lib/stripe"
import { db, submissions } from "@/lib/db"
import { eq } from "drizzle-orm"

export async function POST(request: Request) {
  if (!stripe)
    return NextResponse.json({ error: "Stripe not configured" }, { status: 503 })

  const body = await request.text()
  const headersList = await headers()
  const sig = headersList.get("stripe-signature")
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET

  if (!sig || !webhookSecret)
    return NextResponse.json({ error: "Missing signature or secret" }, { status: 400 })

  let event: Stripe.Event
  try {
    event = stripe.webhooks.constructEvent(body, sig, webhookSecret)
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Unknown"
    return NextResponse.json({ error: `Webhook verify failed: ${msg}` }, { status: 400 })
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session
    const submissionId = session.metadata?.submissionId
    if (submissionId) {
      const now = new Date().toISOString()
      db.update(submissions).set({ status: "paid", paidAt: now, updatedAt: now })
        .where(eq(submissions.id, submissionId)).run()
    }
  }

  return NextResponse.json({ received: true })
}
