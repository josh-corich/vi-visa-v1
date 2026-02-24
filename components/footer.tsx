import Link from "next/link"
import { Globe } from "lucide-react"

const footerLinks = {
  Product: [
    { name: "AI Assistant", href: "/assistant" },
    { name: "Document Checklist", href: "/checklist" },
    { name: "Pricing", href: "/#pricing" },
  ],
  Countries: [
    { name: "Vietnam", href: "/vietnam" },
    { name: "Thailand (Coming Soon)", href: "#" },
    { name: "Indonesia (Coming Soon)", href: "#" },
  ],
  Resources: [
    { name: "How It Works", href: "/#how-it-works" },
    { name: "FAQ", href: "/#faq" },
    { name: "Vietnam Visa Guide", href: "/vietnam" },
  ],
  Legal: [
    { name: "Privacy Policy", href: "#" },
    { name: "Terms of Service", href: "#" },
    { name: "Disclaimer", href: "#" },
  ],
}

export function Footer() {
  return (
    <footer className="border-t border-border bg-card">
      <div className="mx-auto max-w-7xl px-4 py-12 lg:px-8 lg:py-16">
        <div className="grid grid-cols-2 gap-8 md:grid-cols-5">
          <div className="col-span-2 md:col-span-1">
            <Link href="/" className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
                <Globe className="h-4 w-4 text-primary-foreground" />
              </div>
              <span className="font-heading text-lg font-bold text-foreground">
                VisaPath
              </span>
            </Link>
            <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
              AI-powered visa guidance for Southeast Asia. Not a visa agency. We
              help you navigate the official process yourself.
            </p>
          </div>
          {Object.entries(footerLinks).map(([title, links]) => (
            <div key={title}>
              <h3 className="text-sm font-semibold text-foreground">{title}</h3>
              <ul className="mt-4 flex flex-col gap-2.5">
                {links.map((link) => (
                  <li key={link.name}>
                    <Link
                      href={link.href}
                      className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                    >
                      {link.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-border pt-8 md:flex-row">
          <p className="text-xs text-muted-foreground">
            {'2026 VisaPath. All rights reserved.'}
          </p>
          <div className="flex items-center gap-2 rounded-md bg-secondary px-3 py-1.5">
            <div className="h-1.5 w-1.5 rounded-full bg-accent" />
            <p className="text-xs font-medium text-secondary-foreground">
              VisaPath is not affiliated with any government. This is a software
              tool, not legal advice.
            </p>
          </div>
        </div>
      </div>
    </footer>
  )
}
