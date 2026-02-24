"use client"

import Link from "next/link"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import {
  Globe,
  Menu,
  X,
  ChevronDown,
} from "lucide-react"

const countries = [
  { name: "Vietnam", href: "/vietnam", available: true },
  { name: "Thailand", href: "/thailand", available: false },
  { name: "Indonesia", href: "/indonesia", available: false },
  { name: "Philippines", href: "/philippines", available: false },
  { name: "Malaysia", href: "/malaysia", available: false },
]

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-background/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 lg:px-8">
        <Link href="/" className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
            <Globe className="h-4 w-4 text-primary-foreground" />
          </div>
          <span className="font-heading text-xl font-bold text-foreground">
            VisaPath
          </span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          <div className="group relative">
            <button className="flex items-center gap-1 rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">
              Countries
              <ChevronDown className="h-3.5 w-3.5" />
            </button>
            <div className="invisible absolute left-0 top-full pt-2 opacity-0 transition-all group-hover:visible group-hover:opacity-100">
              <div className="w-52 rounded-lg border border-border bg-card p-2 shadow-lg">
                {countries.map((c) => (
                  <Link
                    key={c.name}
                    href={c.available ? c.href : "#"}
                    className={`flex items-center justify-between rounded-md px-3 py-2 text-sm transition-colors ${
                      c.available
                        ? "text-foreground hover:bg-secondary"
                        : "cursor-not-allowed text-muted-foreground/50"
                    }`}
                  >
                    {c.name}
                    {!c.available && (
                      <span className="rounded bg-secondary px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
                        Soon
                      </span>
                    )}
                  </Link>
                ))}
              </div>
            </div>
          </div>
          <Link
            href="/assistant"
            className="rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            Scan & Apply
          </Link>
          <Link
            href="/checklist"
            className="rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            Checklist
          </Link>
          <Link
            href="/compare"
            className="rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            Compare
          </Link>
          <Link
            href="/#pricing"
            className="rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            Pricing
          </Link>
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <Button asChild>
            <Link href="/assistant">Scan Passport</Link>
          </Button>
        </div>

        <button
          className="md:hidden"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
        >
          {mobileOpen ? (
            <X className="h-6 w-6 text-foreground" />
          ) : (
            <Menu className="h-6 w-6 text-foreground" />
          )}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-border bg-card md:hidden">
          <nav className="mx-auto flex max-w-7xl flex-col gap-1 px-4 py-4">
            <Link
              href="/vietnam"
              className="rounded-md px-3 py-2.5 text-sm font-medium text-foreground hover:bg-secondary"
              onClick={() => setMobileOpen(false)}
            >
              Vietnam
            </Link>
            <Link
              href="/assistant"
              className="rounded-md px-3 py-2.5 text-sm font-medium text-foreground hover:bg-secondary"
              onClick={() => setMobileOpen(false)}
            >
              Scan & Apply
            </Link>
            <Link
              href="/checklist"
              className="rounded-md px-3 py-2.5 text-sm font-medium text-foreground hover:bg-secondary"
              onClick={() => setMobileOpen(false)}
            >
              Document Checklist
            </Link>
            <Link
              href="/compare"
              className="rounded-md px-3 py-2.5 text-sm font-medium text-foreground hover:bg-secondary"
              onClick={() => setMobileOpen(false)}
            >
              Compare
            </Link>
            <Link
              href="/#pricing"
              className="rounded-md px-3 py-2.5 text-sm font-medium text-foreground hover:bg-secondary"
              onClick={() => setMobileOpen(false)}
            >
              Pricing
            </Link>
            <div className="mt-2 border-t border-border pt-3">
              <Button asChild className="w-full">
                <Link href="/assistant" onClick={() => setMobileOpen(false)}>
                  Scan Passport
                </Link>
              </Button>
            </div>
          </nav>
        </div>
      )}
    </header>
  )
}
