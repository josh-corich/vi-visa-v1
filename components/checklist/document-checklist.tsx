"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  CheckCircle2,
  Circle,
  AlertTriangle,
  FileCheck,
  ChevronDown,
  ChevronUp,
  ExternalLink,
} from "lucide-react"
import { getVietnamDocuments } from "@/lib/visa-rules/vietnam"
import type { DocumentItem } from "@/lib/visa-rules/types"

export function DocumentChecklist() {
  const [visaType, setVisaType] = useState("e-visa")
  const [documents, setDocuments] = useState<DocumentItem[]>(
    getVietnamDocuments("e-visa")
  )
  const [checked, setChecked] = useState<Record<string, boolean>>({})
  const [expanded, setExpanded] = useState<Record<string, boolean>>({})

  function handleVisaTypeChange(type: string) {
    setVisaType(type)
    setDocuments(getVietnamDocuments(type))
    setChecked({})
    setExpanded({})
  }

  function toggleCheck(name: string) {
    setChecked((prev) => ({ ...prev, [name]: !prev[name] }))
  }

  function toggleExpand(name: string) {
    setExpanded((prev) => ({ ...prev, [name]: !prev[name] }))
  }

  const completedCount = Object.values(checked).filter(Boolean).length
  const totalRequired = documents.filter((d) => d.required).length
  const progress =
    totalRequired > 0 ? Math.round((completedCount / totalRequired) * 100) : 0

  return (
    <div className="mx-auto max-w-3xl">
      {/* Visa Type Selector */}
      <div className="mb-8 rounded-2xl border border-border bg-card p-6 shadow-sm">
        <h2 className="font-heading text-lg font-semibold text-foreground">
          Select Your Visa Type
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          The document requirements differ based on your visa type. Not sure?{" "}
          <a href="/assistant" className="font-medium text-primary hover:underline">
            Use our eligibility checker
          </a>
          .
        </p>
        <div className="mt-4 flex flex-col gap-2">
          <Label htmlFor="visa-type-select">Visa Type</Label>
          <Select value={visaType} onValueChange={handleVisaTypeChange}>
            <SelectTrigger id="visa-type-select" className="h-12">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="e-visa">E-Visa (Recommended)</SelectItem>
              <SelectItem value="visa-on-arrival">Visa on Arrival</SelectItem>
              <SelectItem value="visa-exemption">
                Visa Exemption (No Visa Needed)
              </SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="mb-6 rounded-xl border border-border bg-card p-5 shadow-sm">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <FileCheck className="h-5 w-5 text-primary" />
            <div>
              <p className="text-sm font-semibold text-foreground">
                Checklist Progress
              </p>
              <p className="text-xs text-muted-foreground">
                {completedCount} of {totalRequired} required documents confirmed
              </p>
            </div>
          </div>
          <span className="font-heading text-2xl font-bold text-primary">
            {progress}%
          </span>
        </div>
        <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-secondary">
          <div
            className="h-full rounded-full bg-primary transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Document Cards */}
      <div className="flex flex-col gap-4">
        {documents.map((doc) => (
          <div
            key={doc.name}
            className={`rounded-xl border bg-card shadow-sm transition-colors ${
              checked[doc.name]
                ? "border-accent/40 bg-accent/5"
                : "border-border"
            }`}
          >
            <div className="flex items-start gap-4 p-5">
              <button
                onClick={() => toggleCheck(doc.name)}
                className="mt-0.5 shrink-0"
                aria-label={`Mark ${doc.name} as ${checked[doc.name] ? "incomplete" : "complete"}`}
              >
                {checked[doc.name] ? (
                  <CheckCircle2 className="h-6 w-6 text-accent" />
                ) : (
                  <Circle className="h-6 w-6 text-border" />
                )}
              </button>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between">
                  <h3
                    className={`text-base font-semibold ${
                      checked[doc.name]
                        ? "text-muted-foreground line-through"
                        : "text-foreground"
                    }`}
                  >
                    {doc.name}
                  </h3>
                  {doc.required && (
                    <span className="ml-2 shrink-0 rounded bg-primary/10 px-2 py-0.5 text-[10px] font-semibold text-primary uppercase">
                      Required
                    </span>
                  )}
                </div>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                  {doc.description}
                </p>
                <button
                  onClick={() => toggleExpand(doc.name)}
                  className="mt-2 flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                >
                  {expanded[doc.name] ? (
                    <>
                      Hide details <ChevronUp className="h-3 w-3" />
                    </>
                  ) : (
                    <>
                      View details & common mistakes{" "}
                      <ChevronDown className="h-3 w-3" />
                    </>
                  )}
                </button>
              </div>
            </div>

            {expanded[doc.name] && (
              <div className="border-t border-border px-5 pb-5 pt-4">
                {doc.commonMistakes.length > 0 && (
                  <div>
                    <h4 className="flex items-center gap-1.5 text-xs font-semibold text-foreground uppercase">
                      <AlertTriangle className="h-3.5 w-3.5 text-chart-4" />
                      Common Mistakes to Avoid
                    </h4>
                    <ul className="mt-2 flex flex-col gap-1.5">
                      {doc.commonMistakes.map((m, i) => (
                        <li
                          key={i}
                          className="flex items-start gap-2 text-sm text-muted-foreground"
                        >
                          <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-chart-4" />
                          {m}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {doc.validationRules.length > 0 && (
                  <div className="mt-4">
                    <h4 className="text-xs font-semibold text-foreground uppercase">
                      Validation Requirements
                    </h4>
                    <ul className="mt-2 flex flex-col gap-1.5">
                      {doc.validationRules.map((r, i) => (
                        <li
                          key={i}
                          className="text-sm text-muted-foreground"
                        >
                          {r.message}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Summary & Actions */}
      {progress === 100 && (
        <div className="mt-8 rounded-xl border-2 border-accent/40 bg-accent/5 p-6 text-center">
          <CheckCircle2 className="mx-auto h-10 w-10 text-accent" />
          <h3 className="font-heading mt-3 text-xl font-bold text-foreground">
            All documents confirmed!
          </h3>
          <p className="mt-2 text-sm text-muted-foreground">
            You{"'"}re ready to submit your application through the official
            Vietnam e-visa portal.
          </p>
          <Button asChild className="mt-4 gap-2">
            <a
              href="https://evisa.gov.vn"
              target="_blank"
              rel="noopener noreferrer"
            >
              Go to Official Portal
              <ExternalLink className="h-4 w-4" />
            </a>
          </Button>
        </div>
      )}
    </div>
  )
}
