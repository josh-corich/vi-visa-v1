import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Check, X } from "lucide-react"

const plans = [
  {
    name: "Self-Service",
    subtitle: "Free forever",
    price: "$0",
    description: "Basic eligibility check and general guidance.",
    features: [
      { text: "Basic eligibility check", included: true },
      { text: "General visa type recommendation", included: true },
      { text: "Country visa overview pages", included: true },
      { text: "Personalized document checklist", included: false },
      { text: "Input validation & error detection", included: false },
      { text: "Form mapping to official application", included: false },
    ],
    cta: "Get Started Free",
    href: "/assistant",
    highlighted: false,
  },
  {
    name: "Guided",
    subtitle: "Most popular",
    price: "$14",
    description:
      "Full AI-powered guidance with validation and form preparation.",
    features: [
      { text: "Everything in Self-Service", included: true },
      { text: "Personalized document checklist", included: true },
      { text: "Passport & photo validation", included: true },
      { text: "Rejection risk detection", included: true },
      { text: "Form-ready data mapping", included: true },
      { text: "Email support", included: true },
    ],
    cta: "Start Guided Process",
    href: "/assistant",
    highlighted: true,
  },
  {
    name: "Comparison",
    subtitle: "vs. visa agencies",
    price: "$80–200",
    description: "What typical visa agencies charge for the same result.",
    features: [
      { text: "Manual form filling by agent", included: true },
      { text: "Hidden processing fees", included: true },
      { text: "3-5 day turnaround", included: true },
      { text: "No transparency on status", included: false },
      { text: "Often outdated requirements", included: false },
      { text: "No AI validation", included: false },
    ],
    cta: "Choose VisaPath Instead",
    href: "/assistant",
    highlighted: false,
  },
]

export function Pricing() {
  return (
    <section id="pricing" className="bg-card py-20 lg:py-28">
      <div className="mx-auto max-w-7xl px-4 lg:px-8">
        <div className="text-center">
          <p className="text-sm font-semibold tracking-wider text-primary uppercase">
            Pricing
          </p>
          <h2 className="font-heading mt-3 text-3xl font-bold text-foreground md:text-4xl">
            <span className="text-balance">
              Transparent pricing. No hidden fees.
            </span>
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-muted-foreground">
            Pay a flat fee for complete AI-powered guidance. Government fees are
            separate and clearly listed.
          </p>
        </div>

        <div className="mt-16 grid grid-cols-1 gap-6 md:grid-cols-3">
          {plans.map((plan) => (
            <div
              key={plan.name}
              className={`relative flex flex-col rounded-2xl border p-8 ${
                plan.highlighted
                  ? "border-primary bg-background shadow-lg ring-1 ring-primary/20"
                  : "border-border bg-background"
              }`}
            >
              {plan.highlighted && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-primary px-4 py-1 text-xs font-semibold text-primary-foreground">
                  Recommended
                </div>
              )}
              <div className="mb-6">
                <h3 className="font-heading text-lg font-semibold text-foreground">
                  {plan.name}
                </h3>
                <p className="mt-1 text-xs text-muted-foreground">
                  {plan.subtitle}
                </p>
                <div className="mt-4 flex items-baseline gap-1">
                  <span className="font-heading text-4xl font-bold text-foreground">
                    {plan.price}
                  </span>
                  {plan.price !== "$0" && plan.name !== "Comparison" && (
                    <span className="text-sm text-muted-foreground">
                      / application
                    </span>
                  )}
                  {plan.name === "Comparison" && (
                    <span className="text-sm text-muted-foreground">
                      + hidden fees
                    </span>
                  )}
                </div>
                <p className="mt-2 text-sm text-muted-foreground">
                  {plan.description}
                </p>
              </div>
              <ul className="mb-8 flex flex-1 flex-col gap-3">
                {plan.features.map((f) => (
                  <li key={f.text} className="flex items-start gap-2.5">
                    {f.included ? (
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                    ) : (
                      <X className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground/40" />
                    )}
                    <span
                      className={`text-sm ${
                        f.included
                          ? "text-foreground"
                          : "text-muted-foreground/60"
                      }`}
                    >
                      {f.text}
                    </span>
                  </li>
                ))}
              </ul>
              <Button
                asChild
                variant={plan.highlighted ? "default" : "outline"}
                className="w-full"
              >
                <Link href={plan.href}>{plan.cta}</Link>
              </Button>
            </div>
          ))}
        </div>

        <p className="mt-8 text-center text-xs text-muted-foreground">
          Government visa fees (e.g., $25 for Vietnam e-visa) are paid directly
          to the official portal — not to VisaPath.
        </p>
      </div>
    </section>
  )
}
