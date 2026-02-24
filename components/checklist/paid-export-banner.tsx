"use client"

import { useSearchParams } from "next/navigation"
import { useEffect, useState } from "react"
import {
  CheckCircle2,
  AlertTriangle,
  Circle,
  Copy,
  Download,
  ExternalLink,
  FileText,
  Printer,
  Shield,
} from "lucide-react"
import { Button } from "@/components/ui/button"

interface ExportData {
  formType: string
  formVersion: string
  fields: Record<string, string | number | undefined>
  metadata: {
    countrySlug: string
    visaTypeSlug: string | null
    generatedAt: string
  }
}

interface ReadinessItem {
  label: string
  status: "pass" | "fail" | "warn"
  detail: string
}

interface SubmissionPayload {
  [key: string]: unknown
  documentValidation?: {
    passportScan?: { uploaded: boolean; valid?: boolean; filename?: string; width?: number; height?: number }
    portraitPhoto?: { uploaded: boolean; valid?: boolean; filename?: string; width?: number; height?: number }
    readinessSummary?: ReadinessItem[]
  }
}

const FIELD_LABELS: Record<string, string> = {
  full_name: "Full Name",
  sex: "Sex",
  date_of_birth: "Date of Birth",
  place_of_birth: "Place of Birth",
  nationality: "Nationality",
  passport_number: "Passport Number",
  passport_expiry: "Passport Expiry",
  passport_issue_date: "Passport Issue Date",
  issuing_authority: "Issuing Authority",
  permanent_address: "Permanent Address",
  email: "Email",
  phone: "Phone",
  intended_date_of_entry: "Entry Date",
  intended_date_of_exit: "Exit Date",
  length_of_stay_days: "Length of Stay (days)",
  purpose_of_entry: "Purpose of Entry",
  intended_address_in_vietnam: "Address in Vietnam",
  hosting_name: "Host / Hotel Name",
  hosting_address: "Host / Hotel Address",
  entry_type: "Entry Type",
  port_of_entry: "Port of Entry",
}

const SECTIONS = [
  {
    title: "Personal Information",
    fields: ["full_name", "sex", "date_of_birth", "place_of_birth", "nationality", "email", "phone", "permanent_address"],
  },
  {
    title: "Passport Details",
    fields: ["passport_number", "passport_expiry", "passport_issue_date", "issuing_authority"],
  },
  {
    title: "Travel Details",
    fields: ["intended_date_of_entry", "intended_date_of_exit", "length_of_stay_days", "purpose_of_entry", "entry_type", "port_of_entry", "intended_address_in_vietnam", "hosting_name", "hosting_address"],
  },
]

function formatValue(key: string, val: string | number | undefined): string {
  if (val === undefined || val === null || val === "") return "—"
  if (key === "sex") return String(val).charAt(0).toUpperCase() + String(val).slice(1)
  if (key === "entry_type") return String(val) === "multiple" ? "Multiple Entry" : "Single Entry"
  if (key === "purpose_of_entry") return String(val).charAt(0).toUpperCase() + String(val).slice(1)
  return String(val)
}

export function PaidExportBanner() {
  const params = useSearchParams()
  const paid = params.get("paid")
  const submissionId = params.get("submission_id")
  const [exportData, setExportData] = useState<ExportData | null>(null)
  const [submissionPayload, setSubmissionPayload] = useState<SubmissionPayload | null>(null)
  const [copied, setCopied] = useState(false)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (paid !== "1" || !submissionId) return
    setLoading(true)
    fetch(`/api/submission/${submissionId}`)
      .then((r) => r.json())
      .then(async (sub) => {
        if (sub.status !== "paid") return
        setSubmissionPayload(sub.payload as SubmissionPayload)
        const res = await fetch("/api/export", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ payload: sub.payload, visaTypeSlug: null }),
        })
        const data = await res.json()
        setExportData(data)
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [paid, submissionId])

  if (!paid || !submissionId) return null
  if (loading) {
    return (
      <div className="mb-8 rounded-2xl border-2 border-primary/30 bg-primary/5 p-8 text-center">
        <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
        <p className="mt-3 text-sm text-muted-foreground">Loading your application package...</p>
      </div>
    )
  }
  if (!exportData) return null

  const fields = exportData.fields
  const docVal = submissionPayload?.documentValidation
  const readiness = docVal?.readinessSummary ?? []

  function handleCopy() {
    const lines = SECTIONS.flatMap((s) => [
      `\n=== ${s.title} ===`,
      ...s.fields
        .filter((k) => fields[k] !== undefined && fields[k] !== "")
        .map((k) => `${FIELD_LABELS[k] ?? k}: ${formatValue(k, fields[k])}`),
    ])
    navigator.clipboard.writeText(lines.join("\n").trim())
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  function handleDownloadJSON() {
    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: "application/json" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `visa-application-${submissionId}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  function handlePrint() {
    window.print()
  }

  const passedCount = readiness.filter((r) => r.status === "pass").length

  return (
    <div className="mb-8 print:mb-0">
      {/* Success header */}
      <div className="rounded-t-2xl border-2 border-b-0 border-accent/40 bg-accent/5 px-6 py-5 flex items-center gap-4">
        <CheckCircle2 className="h-8 w-8 shrink-0 text-accent" />
        <div>
          <h2 className="font-heading text-xl font-bold text-foreground">
            Your application package is ready
          </h2>
          <p className="mt-0.5 text-sm text-muted-foreground">
            Copy each field into the official Vietnam e-visa application at{" "}
            <a
              href="https://evisa.gov.vn"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-primary hover:underline inline-flex items-center gap-1"
            >
              evisa.gov.vn <ExternalLink className="h-3 w-3" />
            </a>
          </p>
        </div>
      </div>

      <div className="border-2 border-accent/40 bg-card">
        {/* Document readiness summary */}
        {readiness.length > 0 && (
          <div className="border-b border-border">
            <div className="bg-secondary/50 px-6 py-3 flex items-center justify-between">
              <h3 className="flex items-center gap-2 text-xs font-semibold text-foreground uppercase tracking-wider">
                <Shield className="h-3.5 w-3.5 text-primary" />
                Application Readiness
              </h3>
              <span className="text-xs font-medium text-muted-foreground">
                {passedCount}/{readiness.length} validated
              </span>
            </div>
            <div className="divide-y divide-border">
              {readiness.map((item, i) => (
                <div key={i} className="flex items-start gap-3 px-6 py-3">
                  {item.status === "pass" ? (
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                  ) : item.status === "warn" ? (
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-chart-4" />
                  ) : (
                    <Circle className="mt-0.5 h-4 w-4 shrink-0 text-destructive" />
                  )}
                  <div>
                    <p className="text-xs font-medium text-foreground">{item.label}</p>
                    <p className="text-[11px] text-muted-foreground">{item.detail}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Form sections */}
        {SECTIONS.map((section, si) => {
          const visibleFields = section.fields.filter(
            (k) => fields[k] !== undefined && fields[k] !== ""
          )
          if (visibleFields.length === 0) return null
          return (
            <div key={section.title} className="border-b border-border last:border-b-0">
              <div className="bg-secondary/50 px-6 py-3">
                <h3 className="flex items-center gap-2 text-xs font-semibold text-foreground uppercase tracking-wider">
                  <FileText className="h-3.5 w-3.5 text-primary" />
                  {section.title}
                </h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2">
                {visibleFields.map((key) => (
                  <div
                    key={key}
                    className={`px-6 py-3 border-b border-border last:border-b-0 ${
                      key === "full_name" || key === "permanent_address" || key === "intended_address_in_vietnam"
                        ? "md:col-span-2"
                        : ""
                    }`}
                  >
                    <p className="text-[11px] font-medium text-muted-foreground uppercase tracking-wide">
                      {FIELD_LABELS[key] ?? key}
                    </p>
                    <p className="mt-0.5 text-sm font-medium text-foreground">
                      {formatValue(key, fields[key])}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )
        })}

        {/* Document uploads status */}
        {docVal && (
          <div className="border-b border-border last:border-b-0">
            <div className="bg-secondary/50 px-6 py-3">
              <h3 className="flex items-center gap-2 text-xs font-semibold text-foreground uppercase tracking-wider">
                <FileText className="h-3.5 w-3.5 text-primary" />
                Uploaded Documents
              </h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2">
              <div className="px-6 py-3 border-b border-border">
                <p className="text-[11px] font-medium text-muted-foreground uppercase tracking-wide">
                  Passport Bio Page
                </p>
                <div className="mt-1 flex items-center gap-2">
                  {docVal.passportScan?.uploaded ? (
                    <>
                      <CheckCircle2 className="h-4 w-4 text-accent" />
                      <span className="text-sm font-medium text-foreground">
                        Uploaded {docVal.passportScan.valid ? "& validated" : "(needs review)"}
                      </span>
                      {docVal.passportScan.width && (
                        <span className="text-xs text-muted-foreground">
                          ({docVal.passportScan.width}×{docVal.passportScan.height} px)
                        </span>
                      )}
                    </>
                  ) : (
                    <>
                      <Circle className="h-4 w-4 text-destructive" />
                      <span className="text-sm text-muted-foreground">Not uploaded</span>
                    </>
                  )}
                </div>
              </div>
              <div className="px-6 py-3 border-b border-border">
                <p className="text-[11px] font-medium text-muted-foreground uppercase tracking-wide">
                  Portrait Photo
                </p>
                <div className="mt-1 flex items-center gap-2">
                  {docVal.portraitPhoto?.uploaded ? (
                    <>
                      <CheckCircle2 className="h-4 w-4 text-accent" />
                      <span className="text-sm font-medium text-foreground">
                        Uploaded {docVal.portraitPhoto.valid ? "& validated" : "(needs review)"}
                      </span>
                      {docVal.portraitPhoto.width && (
                        <span className="text-xs text-muted-foreground">
                          ({docVal.portraitPhoto.width}×{docVal.portraitPhoto.height} px)
                        </span>
                      )}
                    </>
                  ) : (
                    <>
                      <Circle className="h-4 w-4 text-destructive" />
                      <span className="text-sm text-muted-foreground">Not uploaded</span>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="px-6 py-4 flex flex-wrap gap-3 print:hidden">
          <Button variant="outline" size="sm" className="gap-2" onClick={handleCopy}>
            <Copy className="h-3.5 w-3.5" />
            {copied ? "Copied!" : "Copy as Text"}
          </Button>
          <Button variant="outline" size="sm" className="gap-2" onClick={handleDownloadJSON}>
            <Download className="h-3.5 w-3.5" />
            Download JSON
          </Button>
          <Button variant="outline" size="sm" className="gap-2" onClick={handlePrint}>
            <Printer className="h-3.5 w-3.5" />
            Print
          </Button>
          <Button asChild size="sm" className="gap-2 ml-auto">
            <a href="https://evisa.gov.vn" target="_blank" rel="noopener noreferrer">
              Go to Official Portal
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </Button>
        </div>
      </div>

      {/* Bottom border-radius */}
      <div className="h-0 rounded-b-2xl border-2 border-t-0 border-accent/40" />
    </div>
  )
}
