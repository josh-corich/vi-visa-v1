import { cookies } from "next/headers"

const COOKIE_NAME = "vp_anon_id"
const MAX_AGE = 60 * 60 * 24 * 365

export async function getOrCreateAnonymousId(): Promise<string> {
  const store = await cookies()
  let id = store.get(COOKIE_NAME)?.value
  if (!id) {
    id = crypto.randomUUID()
    store.set(COOKIE_NAME, id, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: MAX_AGE,
      path: "/",
    })
  }
  return id
}
