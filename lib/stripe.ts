import Stripe from "stripe"

const secretKey = process.env.STRIPE_SECRET_KEY
export const stripe =
  typeof secretKey === "string" && secretKey.startsWith("sk_")
    ? new Stripe(secretKey)
    : null

export const FEE_AMOUNT_CENTS = 1400
export const FEE_CURRENCY = "usd"
