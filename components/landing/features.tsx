import {
  Bot,
  ShieldCheck,
  FileSearch,
  Globe2,
  AlertTriangle,
  Calculator,
} from "lucide-react"

const features = [
  {
    icon: Bot,
    title: "AI Eligibility Engine",
    description:
      "Conversational AI determines your exact visa type based on nationality, purpose, and travel dates using deterministic rules — no hallucinations.",
  },
  {
    icon: ShieldCheck,
    title: "Rejection Prevention",
    description:
      "Our validation layer catches common mistakes: name mismatches, wrong photo sizes, expired passports, and incorrect date formats before you apply.",
  },
  {
    icon: FileSearch,
    title: "Document Validation",
    description:
      "Upload your passport photo and documents for AI-powered compliance checks against official requirements. Know issues before submission.",
  },
  {
    icon: Globe2,
    title: "Multi-Country Support",
    description:
      "Starting with Vietnam, expanding across Southeast Asia. Each country module is independently maintained with up-to-date regulation tracking.",
  },
  {
    icon: AlertTriangle,
    title: "Smart Guardrails",
    description:
      "We never provide legal advice. Clear disclaimers, rule-based fallbacks, and transparent sourcing keep you safe and informed.",
  },
  {
    icon: Calculator,
    title: "Fee Transparency",
    description:
      "See exactly what the government charges and what you pay us. No hidden fees, no upsells. Our flat $14 fee covers the entire guidance flow.",
  },
]

export function Features() {
  return (
    <section id="features" className="bg-background py-20 lg:py-28">
      <div className="mx-auto max-w-7xl px-4 lg:px-8">
        <div className="text-center">
          <p className="text-sm font-semibold tracking-wider text-primary uppercase">
            Platform Features
          </p>
          <h2 className="font-heading mt-3 text-3xl font-bold text-foreground md:text-4xl">
            <span className="text-balance">
              Everything you need, nothing you don{"'"}t
            </span>
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-muted-foreground">
            Built for travelers who want to handle their visa themselves but
            don{"'"}t want to risk getting rejected.
          </p>
        </div>

        <div className="mt-16 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {features.map((f) => (
            <div
              key={f.title}
              className="flex flex-col rounded-2xl border border-border bg-card p-6 transition-shadow hover:shadow-md"
            >
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10">
                <f.icon className="h-6 w-6 text-primary" />
              </div>
              <h3 className="font-heading text-lg font-semibold text-foreground">
                {f.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {f.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
