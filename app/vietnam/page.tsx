import type { Metadata } from "next"
import Link from "next/link"
import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { Button } from "@/components/ui/button"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import {
  ArrowRight,
  Plane,
  MapPin,
  DollarSign,
  Clock,
  FileText,
  Shield,
  AlertTriangle,
  ExternalLink,
  CheckCircle2,
} from "lucide-react"
import { vietnamConfig } from "@/lib/visa-rules/vietnam"

export const metadata: Metadata = {
  title: "Vietnam Visa Guide 2026 — Requirements, Types & How to Apply",
  description:
    "Complete guide to Vietnam tourist visas in 2026. Learn about e-visa, visa on arrival, visa exemption, required documents, fees, and how to apply through the official portal.",
  keywords: [
    "Vietnam visa 2026",
    "Vietnam e-visa",
    "Vietnam visa on arrival",
    "Vietnam tourist visa",
    "Vietnam visa requirements",
    "Vietnam visa exemption",
    "how to apply Vietnam visa",
  ],
}

const visaTypes = [
  {
    name: "E-Visa",
    badge: "Most Popular",
    duration: "Up to 90 days",
    entry: "Single or Multiple",
    fee: "$25–$50",
    processing: "3 business days",
    description:
      "Applied online through the official Vietnam Immigration portal. Available to citizens of most countries worldwide since the August 2023 expansion.",
    pros: [
      "Apply entirely online",
      "No need to visit embassy",
      "Valid for up to 90 days",
      "Available at all ports of entry",
    ],
    cons: [
      "Requires 3 business days processing",
      "Requires payment card",
      "Must upload digital photos",
    ],
  },
  {
    name: "Visa on Arrival",
    badge: "Airport Only",
    duration: "Up to 30 days",
    entry: "Single or Multiple",
    fee: "$25–$50 (stamping fee)",
    processing: "At airport",
    description:
      "Visa stamped at major international airports upon arrival. Requires a pre-approved invitation letter obtained before travel.",
    pros: [
      "Stamped immediately at airport",
      "No embassy visit needed",
      "Can sometimes extend in-country",
    ],
    cons: [
      "Requires pre-approval letter",
      "Only at major airports (not land borders)",
      "Must carry USD cash for stamping fee",
      "Limited to 30 days typically",
    ],
  },
  {
    name: "Visa Exemption",
    badge: "No Visa Needed",
    duration: "14–45 days",
    entry: "Single",
    fee: "Free",
    processing: "N/A",
    description:
      "Citizens of 25 select countries can enter Vietnam without a visa for stays of 14–45 days depending on nationality. Requires proof of onward travel.",
    pros: [
      "Completely free",
      "No application needed",
      "Available at all entry points",
    ],
    cons: [
      "Limited to specific nationalities",
      "Shorter stay duration (14–45 days)",
      "Single entry only",
      "Requires proof of onward travel",
    ],
  },
]

export default function VietnamPage() {
  return (
    <>
      <Navbar />
      <main>
        {/* Hero Section */}
        <section className="relative bg-background">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_50%_at_50%_-20%,oklch(0.55_0.15_195_/_0.08),transparent)]" />
          <div className="relative mx-auto max-w-7xl px-4 pb-16 pt-16 lg:px-8 lg:pb-24 lg:pt-20">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Link href="/" className="hover:text-foreground">
                Home
              </Link>
              <span>/</span>
              <span className="text-foreground">Vietnam</span>
            </div>

            <div className="mt-6 flex flex-col gap-8 lg:flex-row lg:items-start lg:justify-between">
              <div className="max-w-2xl">
                <h1 className="font-heading text-4xl font-bold text-foreground md:text-5xl">
                  <span className="text-balance">
                    Vietnam Visa Guide 2026
                  </span>
                </h1>
                <p className="mt-4 text-lg leading-relaxed text-muted-foreground">
                  Everything you need to know about getting a Vietnam tourist
                  visa. E-visa, visa on arrival, or visa exemption — find the
                  right option for your nationality and travel plans.
                </p>
                <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                  <Button asChild size="lg" className="gap-2">
                    <Link href="/assistant">
                      Check My Eligibility
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </Button>
                  <Button asChild variant="outline" size="lg" className="gap-2">
                    <Link href="/checklist">View Document Checklist</Link>
                  </Button>
                </div>
              </div>

              {/* Quick Facts Card */}
              <div className="w-full shrink-0 rounded-2xl border border-border bg-card p-6 shadow-sm lg:w-80">
                <h2 className="font-heading text-base font-semibold text-foreground">
                  Quick Facts
                </h2>
                <div className="mt-4 flex flex-col gap-4">
                  {[
                    {
                      icon: DollarSign,
                      label: "E-visa fee",
                      value: "$25 (single) / $50 (multiple)",
                    },
                    {
                      icon: Clock,
                      label: "Processing",
                      value: "3 business days",
                    },
                    {
                      icon: Plane,
                      label: "Max stay",
                      value: "90 days (e-visa)",
                    },
                    {
                      icon: FileText,
                      label: "Apply online",
                      value: "evisa.gov.vn",
                    },
                  ].map((fact) => (
                    <div key={fact.label} className="flex items-start gap-3">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                        <fact.icon className="h-4 w-4 text-primary" />
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">
                          {fact.label}
                        </p>
                        <p className="text-sm font-medium text-foreground">
                          {fact.value}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Visa Types Comparison */}
        <section className="bg-card py-16 lg:py-24">
          <div className="mx-auto max-w-7xl px-4 lg:px-8">
            <h2 className="font-heading text-center text-3xl font-bold text-foreground md:text-4xl">
              <span className="text-balance">
                Vietnam Visa Types Compared
              </span>
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-center text-muted-foreground">
              Choose the best option based on your nationality, planned stay
              duration, and entry requirements.
            </p>

            <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-3">
              {visaTypes.map((vt) => (
                <div
                  key={vt.name}
                  className="flex flex-col rounded-2xl border border-border bg-background p-6"
                >
                  <div className="mb-4 flex items-center justify-between">
                    <h3 className="font-heading text-xl font-bold text-foreground">
                      {vt.name}
                    </h3>
                    <span className="rounded-full bg-primary/10 px-3 py-0.5 text-xs font-semibold text-primary">
                      {vt.badge}
                    </span>
                  </div>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {vt.description}
                  </p>

                  <div className="mt-4 grid grid-cols-2 gap-3">
                    <div>
                      <p className="text-xs text-muted-foreground">Duration</p>
                      <p className="text-sm font-medium text-foreground">
                        {vt.duration}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Entry</p>
                      <p className="text-sm font-medium text-foreground">
                        {vt.entry}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Gov Fee</p>
                      <p className="text-sm font-medium text-foreground">
                        {vt.fee}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Processing</p>
                      <p className="text-sm font-medium text-foreground">
                        {vt.processing}
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 border-t border-border pt-4">
                    <p className="text-xs font-semibold text-foreground uppercase">
                      Pros
                    </p>
                    <ul className="mt-2 flex flex-col gap-1.5">
                      {vt.pros.map((p) => (
                        <li
                          key={p}
                          className="flex items-start gap-2 text-sm text-muted-foreground"
                        >
                          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent" />
                          {p}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-4">
                    <p className="text-xs font-semibold text-foreground uppercase">
                      Cons
                    </p>
                    <ul className="mt-2 flex flex-col gap-1.5">
                      {vt.cons.map((c) => (
                        <li
                          key={c}
                          className="flex items-start gap-2 text-sm text-muted-foreground"
                        >
                          <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-chart-4" />
                          {c}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Ports of Entry */}
        <section className="bg-background py-16 lg:py-24">
          <div className="mx-auto max-w-7xl px-4 lg:px-8">
            <h2 className="font-heading text-center text-3xl font-bold text-foreground md:text-4xl">
              Ports of Entry
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-center text-muted-foreground">
              Vietnam accepts visa holders at multiple airports and land border
              crossings. Visa on arrival is only available at major airports.
            </p>

            <div className="mt-12 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {vietnamConfig.portsOfEntry.map((port) => (
                <div
                  key={port.name}
                  className="flex items-start gap-3 rounded-xl border border-border bg-card p-4"
                >
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                    {port.type === "airport" ? (
                      <Plane className="h-4 w-4 text-primary" />
                    ) : (
                      <MapPin className="h-4 w-4 text-primary" />
                    )}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-foreground">
                      {port.name}
                    </p>
                    <p className="text-xs text-muted-foreground">{port.city}</p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {port.supportsEVisa && (
                        <span className="rounded bg-primary/10 px-1.5 py-0.5 text-[10px] font-medium text-primary">
                          E-Visa
                        </span>
                      )}
                      {port.supportsVisaOnArrival && (
                        <span className="rounded bg-accent/20 px-1.5 py-0.5 text-[10px] font-medium text-accent-foreground">
                          VOA
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* FAQ Section */}
        <section className="bg-card py-16 lg:py-24">
          <div className="mx-auto max-w-3xl px-4 lg:px-8">
            <h2 className="font-heading text-center text-3xl font-bold text-foreground md:text-4xl">
              Vietnam Visa FAQ
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-center text-muted-foreground">
              Answers to the most common questions about Vietnam tourist visas.
            </p>

            <Accordion type="single" collapsible className="mt-12">
              {vietnamConfig.faqs.map((faq, i) => (
                <AccordionItem key={i} value={`vn-faq-${i}`}>
                  <AccordionTrigger className="text-left text-base font-medium text-foreground">
                    {faq.question}
                  </AccordionTrigger>
                  <AccordionContent className="text-sm leading-relaxed text-muted-foreground">
                    {faq.answer}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </section>

        {/* CTA */}
        <section className="bg-primary py-16 lg:py-20">
          <div className="mx-auto flex max-w-3xl flex-col items-center px-4 text-center lg:px-8">
            <Shield className="h-10 w-10 text-primary-foreground/80" />
            <h2 className="font-heading mt-4 text-3xl font-bold text-primary-foreground md:text-4xl">
              <span className="text-balance">
                Ready to apply for your Vietnam visa?
              </span>
            </h2>
            <p className="mt-4 max-w-xl text-primary-foreground/80">
              Let our AI check your eligibility, generate your personalized
              document checklist, and guide you through the official process.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button asChild size="lg" variant="secondary" className="gap-2">
                <Link href="/assistant">
                  Check Eligibility Now
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="ghost"
                className="text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground"
              >
                <a
                  href="https://evisa.gov.vn"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Official Vietnam Portal
                  <ExternalLink className="ml-2 h-4 w-4" />
                </a>
              </Button>
            </div>
          </div>
        </section>

        {/* Structured Data for SEO */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "FAQPage",
              mainEntity: vietnamConfig.faqs.map((faq) => ({
                "@type": "Question",
                name: faq.question,
                acceptedAnswer: {
                  "@type": "Answer",
                  text: faq.answer,
                },
              })),
            }),
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "WebPage",
              name: "Vietnam Visa Guide 2026",
              description:
                "Complete guide to Vietnam tourist visas in 2026 including e-visa, visa on arrival, and visa exemption options.",
              publisher: {
                "@type": "Organization",
                name: "VisaPath",
                url: "https://visapath.com",
              },
            }),
          }}
        />
      </main>
      <Footer />
    </>
  )
}
