import { ScanLine, FileCheck, ClipboardList, Send } from "lucide-react"

const steps = [
  {
    icon: ScanLine,
    step: "01",
    title: "Scan your passport",
    description:
      "Upload a photo of your passport bio page. Our MRZ reader extracts your details in seconds.",
  },
  {
    icon: FileCheck,
    step: "02",
    title: "Instant eligibility check",
    description:
      "Your nationality, visa type, required documents, and government fees are determined automatically.",
  },
  {
    icon: ClipboardList,
    step: "03",
    title: "Review auto-filled form",
    description:
      "Your application is pre-filled from the passport scan. Just add travel dates and portrait photo.",
  },
  {
    icon: Send,
    step: "04",
    title: "Submit on the official portal",
    description:
      "We generate a complete, copy-ready application mapped to the government form. You submit directly.",
  },
]

export function HowItWorks() {
  return (
    <section id="how-it-works" className="bg-card py-20 lg:py-28">
      <div className="mx-auto max-w-7xl px-4 lg:px-8">
        <div className="text-center">
          <p className="text-sm font-semibold tracking-wider text-primary uppercase">
            How it works
          </p>
          <h2 className="font-heading mt-3 text-3xl font-bold text-foreground md:text-4xl">
            <span className="text-balance">
              From passport photo to application in minutes
            </span>
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-muted-foreground">
            No typing. No confusing government sites. Scan, review, submit.
          </p>
        </div>

        <div className="mt-16 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
          {steps.map((s, i) => (
            <div
              key={s.step}
              className="group relative flex flex-col rounded-2xl border border-border bg-background p-6 transition-shadow hover:shadow-md"
            >
              <div className="mb-4 flex items-center justify-between">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10">
                  <s.icon className="h-6 w-6 text-primary" />
                </div>
                <span className="font-heading text-3xl font-bold text-border">
                  {s.step}
                </span>
              </div>
              <h3 className="font-heading text-lg font-semibold text-foreground">
                {s.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {s.description}
              </p>
              {i < steps.length - 1 && (
                <div className="absolute -right-3 top-1/2 hidden h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-card lg:flex">
                  <div className="h-0 w-2 border-t border-border" />
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
