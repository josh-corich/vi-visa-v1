"use client"

import { useState, useCallback } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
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
  XCircle,
  AlertTriangle,
  FileText,
  DollarSign,
  Clock,
  ExternalLink,
  Info,
  ArrowRight,
  ArrowLeft,
  Loader2,
  Download,
  User,
  Shield,
  Circle,
} from "lucide-react"
import type { EligibilityResult } from "@/lib/visa-rules/types"
import { checkEligibility, COUNTRY_OPTIONS } from "@/lib/visa-rules/engine"
import { PhotoUpload, type UploadResult } from "./photo-upload"

function visaTypeLabel(type: string) {
  switch (type) {
    case "visa-exemption":
      return "Visa Exemption"
    case "e-visa":
      return "E-Visa"
    case "visa-on-arrival":
      return "Visa on Arrival"
    case "embassy-visa":
      return "Embassy Visa"
    default:
      return type
  }
}

interface PersonalDetails {
  fullName: string
  sex: string
  dateOfBirth: string
  placeOfBirth: string
  passportNumber: string
  passportExpiry: string
  passportIssueDate: string
  email: string
  phone: string
  travelDateFrom: string
  travelDateTo: string
  permanentAddress: string
  intendedAddressVietnam: string
}

const EMPTY_DETAILS: PersonalDetails = {
  fullName: "",
  sex: "",
  dateOfBirth: "",
  placeOfBirth: "",
  passportNumber: "",
  passportExpiry: "",
  passportIssueDate: "",
  email: "",
  phone: "",
  travelDateFrom: "",
  travelDateTo: "",
  permanentAddress: "",
  intendedAddressVietnam: "",
}

type FormStep = "info" | "documents" | "review"

export function ResultsPanel({ result: initialResult, startWithForm = false }: { result: EligibilityResult; startWithForm?: boolean }) {
  const [result, setResult] = useState(initialResult)
  const [showForm, setShowForm] = useState(startWithForm)
  const [formStep, setFormStep] = useState<FormStep>("info")
  const [details, setDetails] = useState<PersonalDetails>(EMPTY_DETAILS)
  const [passportScan, setPassportScan] = useState<UploadResult | null>(null)
  const [portraitPhoto, setPortraitPhoto] = useState<UploadResult | null>(null)
  const [checkoutLoading, setCheckoutLoading] = useState(false)
  const [errors, setErrors] = useState<string[]>([])
  const nationalityName =
    COUNTRY_OPTIONS.find((c) => c.code === result.nationality)?.name ||
    result.nationality

  function updateField(field: keyof PersonalDetails, value: string) {
    setDetails((prev) => ({ ...prev, [field]: value }))
  }

  const handlePassportUpload = useCallback((r: UploadResult | null) => {
    setPassportScan(r)
    if (r?.extractedData?.fields) {
      const f = r.extractedData.fields
      setDetails((prev) => ({
        ...prev,
        ...(f.fullName && !prev.fullName && { fullName: f.fullName }),
        ...(f.sex && !prev.sex && { sex: f.sex }),
        ...(f.dateOfBirth && !prev.dateOfBirth && { dateOfBirth: f.dateOfBirth }),
        ...(f.passportNumber && !prev.passportNumber && { passportNumber: f.passportNumber }),
        ...(f.passportExpiry && !prev.passportExpiry && { passportExpiry: f.passportExpiry }),
      }))
      // Re-run eligibility with the detected nationality
      if (f.nationality) {
        const code = f.nationality.toUpperCase()
        const matched = COUNTRY_OPTIONS.find(
          (c) => c.code === code || c.code === f.issuingCountry?.toUpperCase()
        )
        if (matched) {
          setResult((prev) => {
            const updated = checkEligibility({
              nationality: matched.code,
              destination: "vietnam",
              purpose: prev.purpose,
              stayDuration: prev.stayDuration,
              entryType: prev.recommendedVisa?.entryType ?? "single",
              portOfEntry: "",
            })
            return updated
          })
        }
      }
    }
  }, [])
  const handlePortraitUpload = useCallback((r: UploadResult | null) => setPortraitPhoto(r), [])

  function validateInfoStep(): string[] {
    const errs: string[] = []
    if (!details.fullName.trim()) errs.push("Full name is required.")
    if (!details.dateOfBirth) errs.push("Date of birth is required.")
    if (!details.passportNumber.trim()) errs.push("Passport number is required.")
    if (!details.passportExpiry) errs.push("Passport expiry date is required.")
    if (!details.email.trim()) errs.push("Email address is required.")
    if (!details.travelDateFrom) errs.push("Intended entry date is required.")
    if (!details.travelDateTo) errs.push("Intended exit date is required.")

    if (details.passportNumber.trim() && !/^[A-Za-z0-9]{6,9}$/.test(details.passportNumber.trim()))
      errs.push("Passport number should be 6–9 alphanumeric characters.")

    if (details.passportExpiry) {
      const exp = new Date(details.passportExpiry)
      const now = new Date()
      const months = (exp.getFullYear() - now.getFullYear()) * 12 + exp.getMonth() - now.getMonth()
      if (months < 6) errs.push("Passport must be valid for at least 6 months from entry date.")
    }

    if (details.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(details.email.trim()))
      errs.push("Please enter a valid email address.")

    if (details.travelDateFrom && details.travelDateTo) {
      if (new Date(details.travelDateTo) <= new Date(details.travelDateFrom))
        errs.push("Exit date must be after entry date.")
    }
    return errs
  }

  function handleInfoNext() {
    const errs = validateInfoStep()
    if (errs.length > 0) {
      setErrors(errs)
      return
    }
    setErrors([])
    setFormStep("documents")
  }

  function handleDocsNext() {
    setErrors([])
    setFormStep("review")
  }

  // Readiness checks
  function getReadinessItems() {
    const items: { label: string; status: "pass" | "fail" | "warn"; detail: string }[] = []

    // Personal info
    const hasName = !!details.fullName.trim()
    const hasDOB = !!details.dateOfBirth
    const hasEmail = !!details.email.trim()
    items.push({
      label: "Personal information",
      status: hasName && hasDOB && hasEmail ? "pass" : "fail",
      detail: hasName && hasDOB && hasEmail ? "Name, DOB, and email provided" : "Missing required personal fields",
    })

    // Passport
    const ppValid =
      !!details.passportNumber.trim() &&
      /^[A-Za-z0-9]{6,9}$/.test(details.passportNumber.trim())
    const ppExpOk = (() => {
      if (!details.passportExpiry) return false
      const months =
        (new Date(details.passportExpiry).getFullYear() - new Date().getFullYear()) * 12 +
        new Date(details.passportExpiry).getMonth() - new Date().getMonth()
      return months >= 6
    })()
    items.push({
      label: "Passport details",
      status: ppValid && ppExpOk ? "pass" : "fail",
      detail:
        ppValid && ppExpOk
          ? `${details.passportNumber.trim().toUpperCase()} — expires ${details.passportExpiry}`
          : !ppValid ? "Invalid or missing passport number" : "Passport expires within 6 months",
    })

    // Passport scan
    if (passportScan) {
      items.push({
        label: "Passport scan uploaded",
        status: passportScan.validation.valid ? "pass" : "warn",
        detail: passportScan.validation.valid
          ? `${passportScan.width}×${passportScan.height} px, ${(passportScan.size / 1024).toFixed(0)} KB`
          : passportScan.validation.errors[0] ?? "Validation issue",
      })
    } else {
      items.push({
        label: "Passport scan",
        status: "fail",
        detail: "No passport bio page photo uploaded",
      })
    }

    // Portrait photo
    if (portraitPhoto) {
      items.push({
        label: "Portrait photo uploaded",
        status: portraitPhoto.validation.valid ? "pass" : "warn",
        detail: portraitPhoto.validation.valid
          ? `${portraitPhoto.width}×${portraitPhoto.height} px, ${(portraitPhoto.size / 1024).toFixed(0)} KB`
          : portraitPhoto.validation.errors[0] ?? "Validation issue",
      })
    } else {
      items.push({
        label: "Portrait photo",
        status: "fail",
        detail: "No portrait photo (4×6cm, white background) uploaded",
      })
    }

    // Travel dates
    const datesOk =
      !!details.travelDateFrom &&
      !!details.travelDateTo &&
      new Date(details.travelDateTo) > new Date(details.travelDateFrom)
    items.push({
      label: "Travel itinerary",
      status: datesOk ? "pass" : "fail",
      detail: datesOk
        ? `${details.travelDateFrom} to ${details.travelDateTo}`
        : "Missing or invalid travel dates",
    })

    // Accommodation
    items.push({
      label: "Accommodation in Vietnam",
      status: details.intendedAddressVietnam.trim() ? "pass" : "warn",
      detail: details.intendedAddressVietnam.trim() || "Not provided — recommended for e-visa",
    })

    return items
  }

  async function handleCheckout() {
    setErrors([])
    setCheckoutLoading(true)
    try {
      const readiness = getReadinessItems()
      const payload = {
        fullName: details.fullName.trim(),
        sex: details.sex || undefined,
        dateOfBirth: details.dateOfBirth,
        placeOfBirth: details.placeOfBirth || undefined,
        nationality: result.nationality,
        passportCountry: result.nationality,
        passportNumber: details.passportNumber.trim(),
        passportExpiry: details.passportExpiry,
        passportIssueDate: details.passportIssueDate || undefined,
        email: details.email.trim(),
        phone: details.phone || undefined,
        travelDateFrom: details.travelDateFrom,
        travelDateTo: details.travelDateTo,
        stayDays: result.stayDuration,
        entryType: result.recommendedVisa?.entryType ?? "single",
        purposeOfEntry: result.purpose,
        permanentAddress: details.permanentAddress || undefined,
        intendedAddressVietnam: details.intendedAddressVietnam || undefined,
        documentValidation: {
          passportScan: passportScan
            ? { uploaded: true, valid: passportScan.validation.valid, filename: passportScan.filename, width: passportScan.width, height: passportScan.height }
            : { uploaded: false },
          portraitPhoto: portraitPhoto
            ? { uploaded: true, valid: portraitPhoto.validation.valid, filename: portraitPhoto.filename, width: portraitPhoto.width, height: portraitPhoto.height }
            : { uploaded: false },
          readinessSummary: readiness.map((r) => ({
            label: r.label,
            status: r.status,
            detail: r.detail,
          })),
        },
      }

      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ payload }),
      })
      const data = await res.json()
      if (data.url) window.location.href = data.url
      else if (data.error) setErrors([data.error])
    } catch {
      setErrors(["Something went wrong. Please try again."])
    }
    setCheckoutLoading(false)
  }

  // ============================================================
  // FORM VIEW (multi-step: info → documents → review)
  // ============================================================
  if (showForm && result.eligible) {
    const stepLabels = [
      { key: "info" as const, label: "Your Info" },
      { key: "documents" as const, label: "Documents" },
      { key: "review" as const, label: "Review" },
    ]
    const stepIndex = stepLabels.findIndex((s) => s.key === formStep)

    return (
      <div className="flex flex-col gap-6">
        {/* Mini stepper */}
        <div className="flex items-center gap-2">
          {stepLabels.map((s, i) => (
            <div key={s.key} className="flex items-center gap-2">
              <button
                onClick={() => {
                  if (i < stepIndex) { setFormStep(s.key); setErrors([]) }
                }}
                className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                  i === stepIndex
                    ? "bg-primary text-primary-foreground"
                    : i < stepIndex
                    ? "bg-primary/10 text-primary cursor-pointer hover:bg-primary/20"
                    : "bg-secondary text-muted-foreground"
                }`}
              >
                {i < stepIndex ? <CheckCircle2 className="h-3 w-3" /> : null}
                {s.label}
              </button>
              {i < stepLabels.length - 1 && (
                <div className="h-px w-6 bg-border" />
              )}
            </div>
          ))}
        </div>

        {/* ---- STEP 1: Personal info ---- */}
        {formStep === "info" && (
          <>
            <div className="flex items-start gap-4 rounded-xl border border-primary/30 bg-primary/5 p-5">
              <User className="mt-0.5 h-6 w-6 shrink-0 text-primary" />
              <div>
                <h2 className="font-heading text-xl font-bold text-foreground">
                  Scan passport & enter details
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Upload your passport bio page to auto-fill the form, or enter details manually.
                </p>
              </div>
            </div>

            <PhotoUpload
              slot="passport_scan"
              label="Passport Bio Page — auto-fill your details"
              description="Upload a clear photo of your passport information page. We'll read the MRZ code and auto-fill the form below."
              specs={["JPEG or PNG", "Max 2 MB", "Min 600×400 px", "Full page visible", "MRZ lines readable"]}
              onUploadComplete={handlePassportUpload}
            />

            <div>
              <h3 className="mb-4 text-sm font-semibold text-foreground uppercase tracking-wider">
                Personal Information
              </h3>
              <div className="grid gap-4 md:grid-cols-2">
                <div className="flex flex-col gap-1.5 md:col-span-2">
                  <Label htmlFor="fullName">Full Name (as on passport) *</Label>
                  <Input id="fullName" placeholder="e.g. JOHN MICHAEL SMITH" value={details.fullName} onChange={(e) => updateField("fullName", e.target.value)} className="h-11 uppercase" />
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="sex">Sex</Label>
                  <Select value={details.sex} onValueChange={(v) => updateField("sex", v)}>
                    <SelectTrigger id="sex" className="h-11"><SelectValue placeholder="Select" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="male">Male</SelectItem>
                      <SelectItem value="female">Female</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="dob">Date of Birth *</Label>
                  <Input id="dob" type="date" value={details.dateOfBirth} onChange={(e) => updateField("dateOfBirth", e.target.value)} className="h-11" />
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="pob">Place of Birth</Label>
                  <Input id="pob" placeholder="City, Country" value={details.placeOfBirth} onChange={(e) => updateField("placeOfBirth", e.target.value)} className="h-11" />
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="email">Email Address *</Label>
                  <Input id="email" type="email" placeholder="you@example.com" value={details.email} onChange={(e) => updateField("email", e.target.value)} className="h-11" />
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="phone">Phone Number</Label>
                  <Input id="phone" type="tel" placeholder="+1 555 123 4567" value={details.phone} onChange={(e) => updateField("phone", e.target.value)} className="h-11" />
                </div>
                <div className="flex flex-col gap-1.5 md:col-span-2">
                  <Label htmlFor="address">Permanent Address</Label>
                  <Input id="address" placeholder="123 Main St, City, State, Country" value={details.permanentAddress} onChange={(e) => updateField("permanentAddress", e.target.value)} className="h-11" />
                </div>
              </div>
            </div>

            <div>
              <h3 className="mb-4 text-sm font-semibold text-foreground uppercase tracking-wider">
                Passport Details
              </h3>
              <div className="grid gap-4 md:grid-cols-3">
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="ppNum">Passport Number *</Label>
                  <Input id="ppNum" placeholder="AB1234567" value={details.passportNumber} onChange={(e) => updateField("passportNumber", e.target.value)} className="h-11 uppercase" />
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="ppExp">Expiry Date *</Label>
                  <Input id="ppExp" type="date" value={details.passportExpiry} onChange={(e) => updateField("passportExpiry", e.target.value)} className="h-11" />
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="ppIssue">Issue Date</Label>
                  <Input id="ppIssue" type="date" value={details.passportIssueDate} onChange={(e) => updateField("passportIssueDate", e.target.value)} className="h-11" />
                </div>
              </div>
            </div>

            <div>
              <h3 className="mb-4 text-sm font-semibold text-foreground uppercase tracking-wider">
                Travel Details
              </h3>
              <div className="grid gap-4 md:grid-cols-2">
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="dateFrom">Intended Entry Date *</Label>
                  <Input id="dateFrom" type="date" value={details.travelDateFrom} onChange={(e) => updateField("travelDateFrom", e.target.value)} className="h-11" />
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="dateTo">Intended Exit Date *</Label>
                  <Input id="dateTo" type="date" value={details.travelDateTo} onChange={(e) => updateField("travelDateTo", e.target.value)} className="h-11" />
                </div>
                <div className="flex flex-col gap-1.5 md:col-span-2">
                  <Label htmlFor="vnAddress">Accommodation Address in Vietnam</Label>
                  <Input id="vnAddress" placeholder="Hotel name, street, city" value={details.intendedAddressVietnam} onChange={(e) => updateField("intendedAddressVietnam", e.target.value)} className="h-11" />
                </div>
              </div>
            </div>

            {errors.length > 0 && (
              <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-4">
                <p className="text-sm font-semibold text-destructive mb-2">Please fix the following:</p>
                <ul className="flex flex-col gap-1">
                  {errors.map((e, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-destructive">
                      <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-destructive" />
                      {e}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="flex items-center justify-between">
              <Button variant="ghost" className="gap-2" onClick={() => { setShowForm(false); setErrors([]); setFormStep("info") }}>
                <ArrowLeft className="h-4 w-4" />
                Back to results
              </Button>
              <Button onClick={handleInfoNext} className="gap-2">
                Continue to Documents
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </>
        )}

        {/* ---- STEP 2: Document uploads ---- */}
        {formStep === "documents" && (
          <>
            <div className="flex items-start gap-4 rounded-xl border border-primary/30 bg-primary/5 p-5">
              <FileText className="mt-0.5 h-6 w-6 shrink-0 text-primary" />
              <div>
                <h2 className="font-heading text-xl font-bold text-foreground">
                  Upload portrait photo
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Upload your passport-style portrait photo. We validate it against
                  the official requirements and flag any issues before you apply.
                </p>
              </div>
            </div>

            <PhotoUpload
              slot="portrait_photo"
              label="Portrait Photo (4×6 cm)"
              description="Passport-style photo with plain white background, taken within the last 6 months. This will be used on your e-visa application."
              specs={[
                "JPEG or PNG",
                "Max 2 MB",
                "Min 400×600 px",
                "3:4 aspect ratio",
                "White background",
                "No glasses/hat",
              ]}
              onUploadComplete={handlePortraitUpload}
            />

            <div className="rounded-lg border border-border bg-secondary/50 p-4">
              <div className="flex items-start gap-3">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                <div>
                  <p className="text-sm font-medium text-foreground">
                    Why do we validate your photos?
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    The official portal rejects applications with incorrect photo
                    specifications. We check dimensions, file size, and aspect ratio
                    before you submit to prevent rejection.
                  </p>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <Button variant="ghost" className="gap-2" onClick={() => setFormStep("info")}>
                <ArrowLeft className="h-4 w-4" />
                Back
              </Button>
              <Button onClick={handleDocsNext} className="gap-2">
                Review Application
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </>
        )}

        {/* ---- STEP 3: Review & readiness ---- */}
        {formStep === "review" && (
          <>
            <div className="flex items-start gap-4 rounded-xl border border-primary/30 bg-primary/5 p-5">
              <Shield className="mt-0.5 h-6 w-6 shrink-0 text-primary" />
              <div>
                <h2 className="font-heading text-xl font-bold text-foreground">
                  Application readiness
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Review everything below. Items marked with a check are validated
                  and ready. Fix any issues before proceeding.
                </p>
              </div>
            </div>

            {/* Readiness checklist */}
            <div className="rounded-xl border border-border bg-card overflow-hidden">
              <div className="px-5 py-3 bg-secondary/30 border-b border-border flex items-center justify-between">
                <h3 className="text-sm font-semibold text-foreground">
                  Document & Data Checklist
                </h3>
                {(() => {
                  const items = getReadinessItems()
                  const passed = items.filter((i) => i.status === "pass").length
                  return (
                    <span className="text-xs font-medium text-muted-foreground">
                      {passed}/{items.length} ready
                    </span>
                  )
                })()}
              </div>
              <div className="divide-y divide-border">
                {getReadinessItems().map((item, i) => (
                  <div key={i} className="flex items-start gap-3 px-5 py-3.5">
                    {item.status === "pass" ? (
                      <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-accent" />
                    ) : item.status === "warn" ? (
                      <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-chart-4" />
                    ) : (
                      <Circle className="mt-0.5 h-5 w-5 shrink-0 text-destructive" />
                    )}
                    <div>
                      <p className="text-sm font-medium text-foreground">{item.label}</p>
                      <p className="text-xs text-muted-foreground">{item.detail}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Auto-filled summary */}
            <div className="rounded-lg border border-border bg-secondary/50 p-4">
              <div className="flex items-start gap-3">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                <div>
                  <p className="text-sm font-medium text-foreground">
                    From your eligibility check
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Nationality: <strong>{nationalityName}</strong> &middot;
                    Stay: <strong>{result.stayDuration} days</strong> &middot;
                    Visa: <strong>{result.recommendedVisa ? visaTypeLabel(result.recommendedVisa.visaType) : "—"}</strong> &middot;
                    Entry: <strong>{result.recommendedVisa?.entryType ?? "single"}</strong>
                  </p>
                </div>
              </div>
            </div>

            {errors.length > 0 && (
              <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-4">
                <p className="text-sm font-semibold text-destructive mb-2">Error:</p>
                <ul className="flex flex-col gap-1">
                  {errors.map((e, i) => (
                    <li key={i} className="text-sm text-destructive">{e}</li>
                  ))}
                </ul>
              </div>
            )}

            <div className="flex items-start gap-3 rounded-lg border border-border bg-card p-4">
              <Shield className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
              <p className="text-xs leading-relaxed text-muted-foreground">
                Your data is processed locally and stored only to generate your
                form export. We do not share your information with third parties.
                This is not a visa application — you submit directly on the
                official portal.
              </p>
            </div>

            <div className="flex items-center justify-between">
              <Button variant="ghost" className="gap-2" onClick={() => setFormStep("documents")}>
                <ArrowLeft className="h-4 w-4" />
                Back
              </Button>
              <Button onClick={handleCheckout} disabled={checkoutLoading} className="gap-2">
                {checkoutLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    <Download className="h-4 w-4" />
                    Get Form Export — $14
                  </>
                )}
              </Button>
            </div>
          </>
        )}
      </div>
    )
  }

  // ============================================================
  // RESULTS VIEW (eligibility results before starting the form)
  // ============================================================
  return (
    <div className="flex flex-col gap-6">
      <div
        className={`flex items-start gap-4 rounded-xl border p-5 ${
          result.eligible
            ? "border-accent/30 bg-accent/5"
            : "border-destructive/30 bg-destructive/5"
        }`}
      >
        {result.eligible ? (
          <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-accent" />
        ) : (
          <XCircle className="mt-0.5 h-6 w-6 shrink-0 text-destructive" />
        )}
        <div>
          <h2 className="font-heading text-xl font-bold text-foreground">
            {result.eligible ? "You are eligible!" : "No matching visa found"}
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {result.eligible
              ? `As a ${nationalityName} citizen, you have ${result.allOptions.length} visa option(s) for a ${result.stayDuration}-day tourist visit to Vietnam.`
              : `We couldn't find a standard visa option for your requirements. See details below.`}
          </p>
        </div>
      </div>

      {result.warnings.length > 0 && (
        <div className="flex flex-col gap-3">
          {result.warnings.map((w, i) => (
            <div key={i} className="flex items-start gap-3 rounded-lg border border-border bg-secondary/50 p-4">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-chart-4" />
              <p className="text-sm text-secondary-foreground">{w}</p>
            </div>
          ))}
        </div>
      )}

      {result.recommendedVisa && (
        <div className="rounded-xl border-2 border-primary/30 bg-primary/5 p-6">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <span className="rounded-full bg-primary px-3 py-0.5 text-xs font-semibold text-primary-foreground">
                Recommended
              </span>
              <h3 className="font-heading mt-2 text-lg font-bold text-foreground">
                {visaTypeLabel(result.recommendedVisa.visaType)}
                {" — "}
                {result.recommendedVisa.entryType === "multiple" ? "Multiple Entry" : "Single Entry"}
              </h3>
            </div>
          </div>
          <p className="text-sm leading-relaxed text-muted-foreground">
            {result.recommendedVisa.description}
          </p>
          <div className="mt-4 grid grid-cols-3 gap-4">
            <div className="flex items-center gap-2">
              <DollarSign className="h-4 w-4 text-primary" />
              <div>
                <p className="text-xs text-muted-foreground">Gov Fee</p>
                <p className="text-sm font-semibold text-foreground">${result.recommendedVisa.governmentFee}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-primary" />
              <div>
                <p className="text-xs text-muted-foreground">Processing</p>
                <p className="text-sm font-semibold text-foreground">{result.recommendedVisa.processingDays}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <FileText className="h-4 w-4 text-primary" />
              <div>
                <p className="text-xs text-muted-foreground">Max Stay</p>
                <p className="text-sm font-semibold text-foreground">{result.recommendedVisa.maxStayDays} days</p>
              </div>
            </div>
          </div>
          <div className="mt-4">
            <a href={result.recommendedVisa.officialPortalUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline">
              Official Portal <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      )}

      {result.allOptions.length > 1 && (
        <div>
          <h3 className="font-heading mb-3 text-base font-semibold text-foreground">All Available Options</h3>
          <div className="flex flex-col gap-3">
            {result.allOptions.filter((o) => o !== result.recommendedVisa).map((option, i) => (
              <div key={i} className="flex items-center justify-between rounded-lg border border-border bg-card p-4">
                <div>
                  <p className="text-sm font-medium text-foreground">
                    {visaTypeLabel(option.visaType)} — {option.entryType === "multiple" ? "Multiple Entry" : "Single Entry"}
                  </p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    Up to {option.maxStayDays} days | Gov fee: ${option.governmentFee} | {option.processingDays}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {result.documentsRequired.length > 0 && (
        <div>
          <h3 className="font-heading mb-3 text-base font-semibold text-foreground">Required Documents</h3>
          <div className="flex flex-col gap-2">
            {result.documentsRequired.map((doc, i) => (
              <div key={i} className="flex items-start gap-3 rounded-lg border border-border bg-card p-4">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                <div>
                  <p className="text-sm font-medium text-foreground">{doc.name}</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">{doc.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="flex flex-col gap-3 sm:flex-row">
        {result.eligible && (
          <Button onClick={() => setShowForm(true)} className="gap-2">
            <Download className="h-4 w-4" />
            Prepare Application — $14
          </Button>
        )}
        <Button asChild variant={result.eligible ? "outline" : "default"} className="gap-2">
          <Link href="/checklist">
            View Full Checklist <ArrowRight className="h-4 w-4" />
          </Link>
        </Button>
        <Button asChild variant="outline" className="gap-2">
          <Link href="/vietnam">Vietnam Visa Guide</Link>
        </Button>
      </div>

      {result.notes.length > 0 && (
        <div className="rounded-lg border border-border bg-secondary/50 p-4">
          <h4 className="flex items-center gap-2 text-xs font-semibold text-foreground uppercase">
            <Info className="h-3.5 w-3.5 text-primary" />
            Important Notes
          </h4>
          <ul className="mt-2 flex flex-col gap-1.5">
            {result.notes.map((note, i) => (
              <li key={i} className="text-xs leading-relaxed text-muted-foreground">{note}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
