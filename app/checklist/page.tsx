import type { Metadata } from "next"
import { Suspense } from "react"
import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { DocumentChecklist } from "@/components/checklist/document-checklist"
import { PaidExportBanner } from "@/components/checklist/paid-export-banner"

export const metadata: Metadata = {
  title: "Vietnam Visa Document Checklist",
  description:
    "Interactive document checklist for your Vietnam visa application. Track required documents, avoid common mistakes, and validate your submission.",
}

export default function ChecklistPage() {
  return (
    <>
      <Navbar />
      <main className="bg-background py-12 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 lg:px-8">
          <Suspense fallback={null}>
            <PaidExportBanner />
          </Suspense>
          <div className="mb-10 text-center">
            <p className="text-sm font-semibold tracking-wider text-primary uppercase">
              Document Checklist
            </p>
            <h1 className="font-heading mt-3 text-3xl font-bold text-foreground md:text-4xl">
              Vietnam visa document checklist
            </h1>
            <p className="mx-auto mt-4 max-w-xl text-muted-foreground">
              Track your required documents, check for common mistakes, and make
              sure everything is ready before you apply.
            </p>
          </div>
          <DocumentChecklist />
        </div>
      </main>
      <Footer />
    </>
  )
}
