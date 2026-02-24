import Link from "next/link"
import { Button } from "@/components/ui/button"
import { ArrowRight } from "lucide-react"

export function CTA() {
  return (
    <section className="bg-primary py-20 lg:py-24">
      <div className="mx-auto flex max-w-3xl flex-col items-center px-4 text-center lg:px-8">
        <h2 className="font-heading text-3xl font-bold text-primary-foreground md:text-4xl">
          <span className="text-balance">
            Ready to get your Vietnam visa?
          </span>
        </h2>
        <p className="mt-4 max-w-xl text-base leading-relaxed text-primary-foreground/80">
          Scan your passport, review the auto-filled form, and get your
          complete application ready for the official portal — in minutes.
        </p>
        <div className="mt-8 flex flex-col items-center gap-4 sm:flex-row">
          <Button
            asChild
            size="lg"
            variant="secondary"
            className="gap-2 px-8 text-base"
          >
            <Link href="/assistant">
              Scan My Passport
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
          <Button
            asChild
            size="lg"
            variant="ghost"
            className="text-base text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground"
          >
            <Link href="/vietnam">View Vietnam Visa Guide</Link>
          </Button>
        </div>
      </div>
    </section>
  )
}
