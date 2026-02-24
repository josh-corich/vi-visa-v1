import type { Metadata } from "next"
import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { PassportFlow } from "@/components/assistant/passport-flow"

export const metadata: Metadata = {
  title: "Scan Passport & Apply — Vietnam Visa | VisaPath",
  description:
    "Upload your passport photo. We read it instantly, auto-fill your application, check eligibility, and prepare everything for the official e-visa portal.",
}

export default function AssistantPage() {
  return (
    <>
      <Navbar />
      <main className="bg-background py-12 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 lg:px-8">
          <PassportFlow />
        </div>
      </main>
      <Footer />
    </>
  )
}
