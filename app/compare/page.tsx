import type { Metadata } from "next"
import Link from "next/link"
import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { Button } from "@/components/ui/button"
import { CheckCircle2, XCircle, ArrowRight } from "lucide-react"

export const metadata: Metadata = {
  title: "Agency vs Official — Vietnam Visa Comparison",
  description:
    "Compare using a visa agency vs applying directly through the official Vietnam e-visa portal. Understand costs, timelines, and what you get.",
}

const rows = [
  { label: "Cost", agency: "$50–$150+", official: "$25–$50 (gov fee)", visapath: "$14 + gov fee" },
  { label: "Who submits", agency: "Agency submits for you", official: "You submit yourself", visapath: "You submit yourself" },
  { label: "Processing", agency: "Varies (1–7 days)", official: "3 business days", visapath: "3 business days (same portal)" },
  { label: "Data privacy", agency: "Share passport with 3rd party", official: "Direct to government", visapath: "Your data stays with you" },
  { label: "Eligibility check", agency: "Manual review", official: "None (you figure it out)", visapath: "AI-powered instant check" },
  { label: "Document checklist", agency: "Generic PDF", official: "None", visapath: "Personalized + validation" },
  { label: "Rejection prevention", agency: "Some agencies review", official: "None", visapath: "Automated mistake detection" },
  { label: "Form assistance", agency: "They fill it", official: "You fill it", visapath: "Form-ready data export" },
]

export default function ComparePage() {
  return (
    <>
      <Navbar />
      <main className="bg-background py-12 lg:py-20">
        <div className="mx-auto max-w-5xl px-4 lg:px-8">
          <div className="mb-10 text-center">
            <p className="text-sm font-semibold tracking-wider text-primary uppercase">
              Comparison
            </p>
            <h1 className="font-heading mt-3 text-3xl font-bold text-foreground md:text-4xl">
              Agency vs official vs VisaPath
            </h1>
            <p className="mx-auto mt-4 max-w-xl text-muted-foreground">
              We are not an agency and not the government. We help you prepare —
              you submit directly to the official portal.
            </p>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-border bg-card shadow-sm">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-secondary/50">
                  <th className="px-5 py-4 text-left font-medium text-muted-foreground" />
                  <th className="px-5 py-4 text-left font-semibold text-foreground">Visa Agency</th>
                  <th className="px-5 py-4 text-left font-semibold text-foreground">Official Portal</th>
                  <th className="px-5 py-4 text-left font-semibold text-primary">VisaPath</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.label} className="border-b border-border last:border-0">
                    <td className="px-5 py-4 font-medium text-foreground">{r.label}</td>
                    <td className="px-5 py-4 text-muted-foreground">{r.agency}</td>
                    <td className="px-5 py-4 text-muted-foreground">{r.official}</td>
                    <td className="px-5 py-4 font-medium text-foreground">{r.visapath}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-10 rounded-2xl border border-border bg-card p-8 text-center shadow-sm">
            <h2 className="font-heading text-xl font-bold text-foreground">
              Ready to prepare your Vietnam visa?
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              AI-powered eligibility check, personalized document checklist, and
              form-ready export for a flat $14.
            </p>
            <Button asChild size="lg" className="mt-6 gap-2">
              <Link href="/assistant">
                Check Eligibility
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>

          <p className="mt-8 text-center text-xs text-muted-foreground">
            This is not legal advice. We are not affiliated with any government or
            visa agency. Always verify on official sources.
          </p>
        </div>
      </main>
      <Footer />
    </>
  )
}
