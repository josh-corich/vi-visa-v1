import Link from "next/link"
import { Button } from "@/components/ui/button"
import { ArrowRight, Shield, Zap, ScanLine } from "lucide-react"

export function Hero() {
  return (
    <section className="relative overflow-hidden bg-background">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_50%_at_50%_-20%,oklch(0.55_0.15_195/0.12),transparent)]" />
      <div className="relative mx-auto flex max-w-7xl flex-col items-center px-4 pb-20 pt-20 text-center lg:px-8 lg:pb-32 lg:pt-28">
        <div className="mb-6 flex items-center gap-2 rounded-full border border-border bg-card px-4 py-1.5 text-sm text-muted-foreground shadow-sm">
          <div className="h-1.5 w-1.5 rounded-full bg-accent" />
          Now live: Vietnam tourist visas
        </div>

        <h1 className="font-heading max-w-4xl text-4xl font-bold leading-tight tracking-tight text-foreground md:text-5xl lg:text-6xl">
          <span className="text-balance">
            Scan your passport.{" "}
            <span className="text-primary">Get your visa form in seconds.</span>
          </span>
        </h1>

        <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted-foreground md:text-xl">
          <span className="text-pretty">
            Upload a photo of your passport. VisaPath reads it instantly,
            checks eligibility, and prepares your complete e-visa application
            — ready to submit on the official portal. $14 flat.
          </span>
        </p>

        <div className="mt-10 flex flex-col items-center gap-4 sm:flex-row">
          <Button asChild size="lg" className="gap-2 px-8 text-base">
            <Link href="/assistant">
              Scan My Passport
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
          <Button
            asChild
            variant="outline"
            size="lg"
            className="gap-2 px-8 text-base"
          >
            <Link href="/#how-it-works">See How It Works</Link>
          </Button>
        </div>

        <div className="mt-16 grid w-full max-w-3xl grid-cols-1 gap-4 sm:grid-cols-3">
          {[
            {
              icon: ScanLine,
              label: "Instant passport scan",
              description: "MRZ reading + auto-fill in under 10s",
            },
            {
              icon: Zap,
              label: "Ready in minutes",
              description: "Complete application, no typing",
            },
            {
              icon: Shield,
              label: "You apply officially",
              description: "We prepare, you submit to gov portal",
            },
          ].map((item) => (
            <div
              key={item.label}
              className="flex flex-col items-center gap-2 rounded-xl border border-border bg-card p-5"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                <item.icon className="h-5 w-5 text-primary" />
              </div>
              <p className="text-sm font-semibold text-foreground">
                {item.label}
              </p>
              <p className="text-xs text-muted-foreground">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
