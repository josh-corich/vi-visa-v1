"use client"

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"

const faqs = [
  {
    q: "Is VisaPath a visa agency?",
    a: "No. VisaPath is a software tool that provides AI-powered guidance through the official visa application process. We do not submit applications on your behalf, handle your documents, or act as an intermediary with any government. You apply directly through official channels.",
  },
  {
    q: "How is this different from using a visa agency?",
    a: "Visa agencies charge $80-200+ and often have hidden fees. They submit on your behalf but provide little transparency. VisaPath charges a flat $14 fee, gives you a personalized checklist, validates your documents, and guides you step-by-step through the official process — you maintain full control.",
  },
  {
    q: "Can I trust the AI recommendations?",
    a: "Our eligibility engine uses deterministic rules based on official government regulations — not AI guesswork. The AI conversational layer is backed by a structured rules engine with guardrails to prevent incorrect information. We always link to official sources and clearly state when information should be verified.",
  },
  {
    q: "What if my visa gets rejected?",
    a: "While we can't guarantee approval (only governments make that decision), our validation layer is specifically designed to catch the most common rejection reasons: name mismatches, wrong photo formats, expired documents, and incorrect form entries. Most rejections happen due to preventable errors that our system catches.",
  },
  {
    q: "Which countries do you support?",
    a: "We currently support Vietnam tourist visas (e-visa and visa on arrival). Thailand, Indonesia, Philippines, and Malaysia are coming soon. Each country module is built independently to ensure accuracy and up-to-date requirements.",
  },
  {
    q: "Do you store my passport or personal data?",
    a: "Document validation happens in real-time and we do not permanently store passport images or sensitive documents. Your basic trip information is stored securely to provide your personalized checklist, and you can request deletion at any time.",
  },
  {
    q: "What does the $14 fee include?",
    a: "The flat fee covers: AI eligibility determination, personalized document checklist, passport & photo validation, rejection risk detection, and form-ready data mapping for the official application. Government visa fees (e.g., $25 for Vietnam e-visa) are separate and paid directly to the government.",
  },
  {
    q: "Is this legal advice?",
    a: "No. VisaPath does not provide legal advice. We are a software automation tool that organizes publicly available government regulations into an easy-to-follow format. For complex immigration situations, we recommend consulting a licensed immigration attorney.",
  },
]

export function FAQ() {
  return (
    <section id="faq" className="bg-background py-20 lg:py-28">
      <div className="mx-auto max-w-3xl px-4 lg:px-8">
        <div className="text-center">
          <p className="text-sm font-semibold tracking-wider text-primary uppercase">
            FAQ
          </p>
          <h2 className="font-heading mt-3 text-3xl font-bold text-foreground md:text-4xl">
            Frequently asked questions
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-muted-foreground">
            Everything you need to know about using VisaPath for your visa
            application.
          </p>
        </div>

        <Accordion type="single" collapsible className="mt-12">
          {faqs.map((faq, i) => (
            <AccordionItem key={i} value={`faq-${i}`}>
              <AccordionTrigger className="text-left text-base font-medium text-foreground">
                {faq.q}
              </AccordionTrigger>
              <AccordionContent className="text-sm leading-relaxed text-muted-foreground">
                {faq.a}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  )
}
