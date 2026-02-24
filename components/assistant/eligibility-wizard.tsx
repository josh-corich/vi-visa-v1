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
import { Input } from "@/components/ui/input"
import {
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  AlertTriangle,
  Info,
  FileText,
  Globe,
  Calendar,
  Users,
  MapPin,
  ScanLine,
} from "lucide-react"
import { checkEligibility, COUNTRY_OPTIONS } from "@/lib/visa-rules/engine"
import type { EligibilityResult } from "@/lib/visa-rules/types"
import { ResultsPanel } from "./results-panel"

type Step = "nationality" | "trip" | "details" | "results" | "direct-form"

interface FormData {
  nationality: string
  destination: string
  purpose: string
  stayDuration: string
  entryType: "single" | "multiple"
  portOfEntry: string
}

export function EligibilityWizard() {
  const [step, setStep] = useState<Step>("nationality")
  const [formData, setFormData] = useState<FormData>({
    nationality: "",
    destination: "vietnam",
    purpose: "tourism",
    stayDuration: "15",
    entryType: "single",
    portOfEntry: "",
  })
  const [result, setResult] = useState<EligibilityResult | null>(null)
  const [saving, setSaving] = useState(false)

  const steps: { key: Step; label: string; icon: React.ElementType }[] = [
    { key: "nationality", label: "Nationality", icon: Globe },
    { key: "trip", label: "Trip Details", icon: Calendar },
    { key: "details", label: "Entry Info", icon: MapPin },
    { key: "results", label: "Results", icon: CheckCircle2 },
  ]

  const currentIndex = steps.findIndex((s) => s.key === step)

  function handleQuickStart() {
    const quickResult = checkEligibility({
      nationality: formData.nationality || "OTHER",
      destination: "vietnam",
      purpose: "tourism",
      stayDuration: 30,
      entryType: "single",
      portOfEntry: "",
    })
    setResult(quickResult)
    setStep("direct-form")
  }

  async function handleNext() {
    if (step === "nationality") setStep("trip")
    else if (step === "trip") setStep("details")
    else if (step === "details") {
      const eligibility = checkEligibility({
        nationality: formData.nationality,
        destination: formData.destination,
        purpose: formData.purpose,
        stayDuration: parseInt(formData.stayDuration) || 15,
        entryType: formData.entryType,
        portOfEntry: formData.portOfEntry,
      })
      setResult(eligibility)
      setStep("results")

      // Persist session in background
      setSaving(true)
      try {
        await fetch("/api/session", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            countrySlug: formData.destination,
            visaTypeSlug: eligibility.recommendedVisa?.visaType ?? null,
            state: {
              nationality: formData.nationality,
              destination: formData.destination,
              purpose: formData.purpose,
              stayDuration: parseInt(formData.stayDuration) || 15,
              entryType: formData.entryType,
              portOfEntry: formData.portOfEntry,
            },
          }),
        })
      } catch { /* best effort */ }
      setSaving(false)
    }
  }

  function handleBack() {
    if (step === "trip") setStep("nationality")
    else if (step === "details") setStep("trip")
    else if (step === "results") setStep("details")
  }

  function canProceed() {
    if (step === "nationality") return formData.nationality !== ""
    if (step === "trip") return formData.destination !== "" && formData.purpose !== ""
    if (step === "details") return parseInt(formData.stayDuration) > 0
    return false
  }

  return (
    <div className="mx-auto max-w-3xl">
      {/* Progress Bar */}
      {step !== "direct-form" && (
      <div className="mb-10">
        <div className="flex items-center justify-between">
          {steps.map((s, i) => (
            <div key={s.key} className="flex flex-1 items-center">
              <div className="flex flex-col items-center gap-1.5">
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-full border-2 transition-colors ${
                    i < currentIndex
                      ? "border-primary bg-primary text-primary-foreground"
                      : i === currentIndex
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-border bg-card text-muted-foreground"
                  }`}
                >
                  {i < currentIndex ? (
                    <CheckCircle2 className="h-5 w-5" />
                  ) : (
                    <s.icon className="h-4 w-4" />
                  )}
                </div>
                <span
                  className={`text-xs font-medium ${
                    i <= currentIndex ? "text-foreground" : "text-muted-foreground"
                  }`}
                >
                  {s.label}
                </span>
              </div>
              {i < steps.length - 1 && (
                <div
                  className={`mx-2 h-0.5 flex-1 rounded-full transition-colors ${
                    i < currentIndex ? "bg-primary" : "bg-border"
                  }`}
                />
              )}
            </div>
          ))}
        </div>
      </div>
      )}

      {/* Step Content */}
      <div className="rounded-2xl border border-border bg-card p-6 shadow-sm md:p-8">
        {step === "nationality" && (
          <div className="flex flex-col gap-6">
            <div>
              <h2 className="font-heading text-2xl font-bold text-foreground">
                What is your nationality?
              </h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Visa requirements vary significantly by nationality. Select the
                country that issued your passport.
              </p>
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="nationality">Passport Country</Label>
              <Select
                value={formData.nationality}
                onValueChange={(val) =>
                  setFormData({ ...formData, nationality: val })
                }
              >
                <SelectTrigger id="nationality" className="h-12">
                  <SelectValue placeholder="Select your nationality" />
                </SelectTrigger>
                <SelectContent>
                  {COUNTRY_OPTIONS.map((c) => (
                    <SelectItem key={c.code} value={c.code}>
                      {c.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-start gap-3 rounded-lg bg-secondary p-4">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
              <p className="text-sm text-secondary-foreground">
                Select the nationality on your passport, not your country of
                residence. Dual citizens should select the passport they plan to
                use for entry.
              </p>
            </div>

            <div className="relative">
              <div className="absolute inset-0 flex items-center" aria-hidden>
                <div className="w-full border-t border-border" />
              </div>
              <div className="relative flex justify-center">
                <span className="bg-card px-3 text-xs text-muted-foreground">or</span>
              </div>
            </div>

            <button
              onClick={handleQuickStart}
              className="group flex w-full items-center gap-4 rounded-xl border-2 border-dashed border-primary/30 bg-primary/5 p-5 text-left transition-all hover:border-primary/60 hover:bg-primary/10"
            >
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                <ScanLine className="h-6 w-6" />
              </div>
              <div>
                <p className="text-sm font-semibold text-foreground">
                  Skip — upload your passport instead
                </p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  We&apos;ll read your passport, auto-fill the form, and check eligibility automatically
                </p>
              </div>
              <ArrowRight className="ml-auto h-5 w-5 shrink-0 text-muted-foreground group-hover:text-primary transition-colors" />
            </button>
          </div>
        )}

        {step === "trip" && (
          <div className="flex flex-col gap-6">
            <div>
              <h2 className="font-heading text-2xl font-bold text-foreground">
                Tell us about your trip
              </h2>
              <p className="mt-2 text-sm text-muted-foreground">
                These details help us determine the best visa option for your
                specific situation.
              </p>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              <div className="flex flex-col gap-2">
                <Label htmlFor="destination">Destination</Label>
                <Select
                  value={formData.destination}
                  onValueChange={(val) =>
                    setFormData({ ...formData, destination: val })
                  }
                >
                  <SelectTrigger id="destination" className="h-12">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="vietnam">Vietnam</SelectItem>
                    <SelectItem value="thailand" disabled>
                      Thailand (Coming Soon)
                    </SelectItem>
                    <SelectItem value="indonesia" disabled>
                      Indonesia (Coming Soon)
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex flex-col gap-2">
                <Label htmlFor="purpose">Purpose of Visit</Label>
                <Select
                  value={formData.purpose}
                  onValueChange={(val) =>
                    setFormData({ ...formData, purpose: val })
                  }
                >
                  <SelectTrigger id="purpose" className="h-12">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="tourism">Tourism</SelectItem>
                    <SelectItem value="business" disabled>
                      Business (Coming Soon)
                    </SelectItem>
                    <SelectItem value="transit" disabled>
                      Transit (Coming Soon)
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              <div className="flex flex-col gap-2">
                <Label htmlFor="stayDuration">Length of Stay (days)</Label>
                <Input
                  id="stayDuration"
                  type="number"
                  min="1"
                  max="365"
                  value={formData.stayDuration}
                  onChange={(e) =>
                    setFormData({ ...formData, stayDuration: e.target.value })
                  }
                  className="h-12"
                />
              </div>

              <div className="flex flex-col gap-2">
                <Label htmlFor="entryType">Entry Type</Label>
                <Select
                  value={formData.entryType}
                  onValueChange={(val) =>
                    setFormData({
                      ...formData,
                      entryType: val as "single" | "multiple",
                    })
                  }
                >
                  <SelectTrigger id="entryType" className="h-12">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="single">Single Entry</SelectItem>
                    <SelectItem value="multiple">Multiple Entry</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
        )}

        {step === "details" && (
          <div className="flex flex-col gap-6">
            <div>
              <h2 className="font-heading text-2xl font-bold text-foreground">
                Entry details
              </h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Optional but helps us provide more accurate recommendations.
              </p>
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="portOfEntry">Port of Entry (Optional)</Label>
              <Select
                value={formData.portOfEntry}
                onValueChange={(val) =>
                  setFormData({ ...formData, portOfEntry: val })
                }
              >
                <SelectTrigger id="portOfEntry" className="h-12">
                  <SelectValue placeholder="Select entry point" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">Not sure yet</SelectItem>
                  <SelectItem value="Noi Bai International Airport">
                    Noi Bai Airport (Hanoi)
                  </SelectItem>
                  <SelectItem value="Tan Son Nhat International Airport">
                    Tan Son Nhat Airport (Ho Chi Minh City)
                  </SelectItem>
                  <SelectItem value="Da Nang International Airport">
                    Da Nang Airport
                  </SelectItem>
                  <SelectItem value="Cam Ranh International Airport">
                    Cam Ranh Airport (Nha Trang)
                  </SelectItem>
                  <SelectItem value="Phu Quoc International Airport">
                    Phu Quoc Airport
                  </SelectItem>
                  <SelectItem value="Mong Cai Border Gate">
                    Mong Cai Land Border
                  </SelectItem>
                  <SelectItem value="Lao Bao Border Gate">
                    Lao Bao Land Border
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="rounded-lg border border-border bg-secondary/50 p-4">
              <h3 className="flex items-center gap-2 text-sm font-semibold text-foreground">
                <Users className="h-4 w-4 text-primary" />
                Summary
              </h3>
              <div className="mt-3 grid grid-cols-2 gap-3">
                <div>
                  <p className="text-xs text-muted-foreground">Nationality</p>
                  <p className="text-sm font-medium text-foreground">
                    {COUNTRY_OPTIONS.find(
                      (c) => c.code === formData.nationality
                    )?.name || "—"}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Destination</p>
                  <p className="text-sm font-medium text-foreground capitalize">
                    {formData.destination}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Stay Duration</p>
                  <p className="text-sm font-medium text-foreground">
                    {formData.stayDuration} days
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Entry Type</p>
                  <p className="text-sm font-medium text-foreground capitalize">
                    {formData.entryType}
                  </p>
                </div>
              </div>
            </div>

            <div className="flex items-start gap-3 rounded-lg border border-border bg-card p-4">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
              <div>
                <p className="text-sm font-medium text-foreground">
                  Disclaimer
                </p>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                  VisaPath provides guidance based on publicly available
                  regulations. This is not legal advice. Always verify
                  requirements with the official Vietnamese immigration portal or
                  your local embassy before applying.
                </p>
              </div>
            </div>
          </div>
        )}

        {step === "results" && result && <ResultsPanel result={result} />}

        {step === "direct-form" && result && <ResultsPanel result={result} startWithForm />}

        {/* Navigation */}
        {step !== "results" && step !== "direct-form" && (
          <div className="mt-8 flex items-center justify-between">
            <Button
              variant="ghost"
              onClick={handleBack}
              disabled={step === "nationality"}
              className="gap-2"
            >
              <ArrowLeft className="h-4 w-4" />
              Back
            </Button>
            <Button
              onClick={handleNext}
              disabled={!canProceed()}
              className="gap-2"
            >
              {step === "details" ? (
                <>
                  Check Eligibility
                  <FileText className="h-4 w-4" />
                </>
              ) : (
                <>
                  Continue
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}
