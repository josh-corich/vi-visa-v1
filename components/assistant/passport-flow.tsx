"use client"

import { useState, useRef, useCallback, useEffect } from "react"
import Link from "next/link"
import { scanPassportInBrowser } from "@/lib/passport-reader/client"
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
  ScanLine,
  Upload,
  Loader2,
  ArrowRight,
  Download,
  Shield,
  Info,
  Clock,
  DollarSign,
  FileText,
  ExternalLink,
  X,
  ImageIcon,
  User,
  Circle,
  Camera,
  Zap,
} from "lucide-react"
import { checkEligibility, COUNTRY_OPTIONS } from "@/lib/visa-rules/engine"
import type { EligibilityResult } from "@/lib/visa-rules/types"

type Phase = "scan" | "form" | "checkout"

interface PersonalDetails {
  // Personal Information
  fullName: string
  sex: string
  dateOfBirth: string
  placeOfBirth: string
  nationality: string
  religion: string
  email: string
  emailConfirm: string
  phone: string
  permanentAddress: string
  contactAddress: string

  // Passport
  passportNumber: string
  passportType: string
  passportExpiry: string
  passportIssueDate: string
  issuingAuthority: string

  // Visa Options
  entryType: string
  purposeOfEntry: string

  // Travel
  intendedDateOfEntry: string
  intendedLengthOfStay: string
  visaValidFrom: string
  visaValidTo: string
  portOfEntry: string
  portOfExit: string
  intendedAddressVietnam: string
  provinceCity: string

  // Occupation
  occupationStatus: string
  occupationDetail: string
  companyName: string
  companyAddress: string
  companyPhone: string

  // Emergency Contact
  emergencyName: string
  emergencyRelationship: string
  emergencyPhone: string
  emergencyAddress: string

  // Yes/No Questions
  usedOtherPassports: string
  hasMultipleNationalities: string
  violatedVietnameseLaw: string
  beenToVietnamLastYear: string
  hasRelativesInVietnam: string
  hasOtherValidPassports: string

  // Financial & Insurance
  intendedExpenses: string
  hasInsurance: string
  insuranceDetails: string
}

const EMPTY_DETAILS: PersonalDetails = {
  fullName: "",
  sex: "",
  dateOfBirth: "",
  placeOfBirth: "",
  nationality: "",
  religion: "",
  email: "",
  emailConfirm: "",
  phone: "",
  permanentAddress: "",
  contactAddress: "",

  passportNumber: "",
  passportType: "ordinary",
  passportExpiry: "",
  passportIssueDate: "",
  issuingAuthority: "",

  entryType: "single",
  purposeOfEntry: "tourist",

  intendedDateOfEntry: "",
  intendedLengthOfStay: "30",
  visaValidFrom: "",
  visaValidTo: "",
  portOfEntry: "",
  portOfExit: "",
  intendedAddressVietnam: "",
  provinceCity: "",

  occupationStatus: "",
  occupationDetail: "",
  companyName: "",
  companyAddress: "",
  companyPhone: "",

  emergencyName: "",
  emergencyRelationship: "",
  emergencyPhone: "",
  emergencyAddress: "",

  usedOtherPassports: "no",
  hasMultipleNationalities: "no",
  violatedVietnameseLaw: "no",
  beenToVietnamLastYear: "no",
  hasRelativesInVietnam: "no",
  hasOtherValidPassports: "no",

  intendedExpenses: "",
  hasInsurance: "no",
  insuranceDetails: "",
}

const VIETNAM_PORTS = [
  { value: "noi-bai", label: "Noi Bai International Airport (Hanoi)" },
  { value: "tan-son-nhat", label: "Tan Son Nhat International Airport (Ho Chi Minh City)" },
  { value: "da-nang", label: "Da Nang International Airport" },
  { value: "cam-ranh", label: "Cam Ranh International Airport (Nha Trang)" },
  { value: "phu-quoc", label: "Phu Quoc International Airport" },
  { value: "cat-bi", label: "Cat Bi International Airport (Hai Phong)" },
  { value: "can-tho", label: "Can Tho International Airport" },
  { value: "phu-bai", label: "Phu Bai International Airport (Hue)" },
  { value: "lien-khuong", label: "Lien Khuong Airport (Da Lat)" },
  { value: "van-don", label: "Van Don International Airport (Quang Ninh)" },
  { value: "mong-cai", label: "Mong Cai Border Gate (Quang Ninh)" },
  { value: "huu-nghi", label: "Huu Nghi Border Gate (Lang Son)" },
  { value: "lao-bao", label: "Lao Bao Border Gate (Quang Tri)" },
  { value: "moc-bai", label: "Moc Bai Border Gate (Tay Ninh)" },
  { value: "xa-mat", label: "Xa Mat Border Gate (Tay Ninh)" },
  { value: "ha-tien", label: "Ha Tien Border Gate (Kien Giang)" },
  { value: "cau-treo", label: "Cau Treo Border Gate (Ha Tinh)" },
  { value: "cha-lo", label: "Cha Lo Border Gate (Quang Binh)" },
  { value: "nam-can", label: "Nam Can Border Gate (Nghe An)" },
  { value: "lao-cai", label: "Lao Cai Border Gate" },
  { value: "tay-trang", label: "Tay Trang Border Gate (Dien Bien)" },
  { value: "tinh-bien", label: "Tinh Bien Border Gate (An Giang)" },
  { value: "song-tien", label: "Song Tien Border Gate (An Giang)" },
  { value: "vinh-xuong", label: "Vinh Xuong Border Gate (An Giang)" },
]

const VIETNAM_PROVINCES = [
  "An Giang", "Ba Ria - Vung Tau", "Bac Giang", "Bac Kan", "Bac Lieu", "Bac Ninh",
  "Ben Tre", "Binh Dinh", "Binh Duong", "Binh Phuoc", "Binh Thuan", "Ca Mau",
  "Can Tho City", "Cao Bang", "Da Nang City", "Dak Lak", "Dak Nong", "Dien Bien",
  "Dong Nai", "Dong Thap", "Gia Lai", "Ha Giang", "Ha Nam", "Ha Noi City", "Ha Tinh",
  "Hai Duong", "Hai Phong City", "Hau Giang", "Ho Chi Minh City", "Hoa Binh",
  "Hung Yen", "Khanh Hoa", "Kien Giang", "Kon Tum", "Lai Chau", "Lam Dong",
  "Lang Son", "Lao Cai", "Long An", "Nam Dinh", "Nghe An", "Ninh Binh",
  "Ninh Thuan", "Phu Tho", "Phu Yen", "Quang Binh", "Quang Nam", "Quang Ngai",
  "Quang Ninh", "Quang Tri", "Soc Trang", "Son La", "Tay Ninh", "Thai Binh",
  "Thai Nguyen", "Thanh Hoa", "Thua Thien Hue", "Tien Giang", "Tra Vinh",
  "Tuyen Quang", "Vinh Long", "Vinh Phuc", "Yen Bai",
]

interface ScanResult {
  success: boolean
  method: string
  confidence: number
  fields: Record<string, string | null>
  validation: {
    valid: boolean
    checks: { label: string; passed: boolean; detail: string }[]
    warnings: string[]
    errors: string[]
  }
  filename: string
  width: number | null
  height: number | null
}

interface PortraitResult {
  filename: string
  width: number | null
  height: number | null
  validation: {
    valid: boolean
    checks: { label: string; passed: boolean; detail: string }[]
    warnings: string[]
    errors: string[]
  }
}

export function PassportFlow() {
  const [phase, setPhase] = useState<Phase>("scan")
  const [uploading, setUploading] = useState(false)
  const [dragOver, setDragOver] = useState(false)
  const [scanResult, setScanResult] = useState<ScanResult | null>(null)
  const [scanPreview, setScanPreview] = useState<string | null>(null)
  const [scanError, setScanError] = useState<string | null>(null)
  const [elapsed, setElapsed] = useState(0)
  const [details, setDetails] = useState<PersonalDetails>(EMPTY_DETAILS)
  const [eligibility, setEligibility] = useState<EligibilityResult | null>(null)
  const [portraitPreview, setPortraitPreview] = useState<string | null>(null)
  const [portraitResult, setPortraitResult] = useState<PortraitResult | null>(null)
  const [portraitUploading, setPortraitUploading] = useState(false)
  const [checkoutLoading, setCheckoutLoading] = useState(false)
  const [errors, setErrors] = useState<string[]>([])
  const [ocrStatus, setOcrStatus] = useState("")
  const [ocrPct, setOcrPct] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const portraitRef = useRef<HTMLInputElement>(null)
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)

  useEffect(() => {
    return () => { if (timerRef.current) clearInterval(timerRef.current) }
  }, [])

  function updateField(field: keyof PersonalDetails, value: string) {
    setDetails((prev) => ({ ...prev, [field]: value }))
  }

  const handlePassportFile = useCallback(async (file: File) => {
    setScanError(null)
    setScanResult(null)
    setOcrStatus("")
    setOcrPct(0)

    if (!["image/jpeg", "image/jpg", "image/png"].includes(file.type)) {
      setScanError("Only JPEG or PNG images."); return
    }
    if (file.size > 2 * 1024 * 1024) {
      setScanError("File must be under 2 MB."); return
    }

    const reader = new FileReader()
    reader.onload = (e) => setScanPreview(e.target?.result as string)
    reader.readAsDataURL(file)

    setUploading(true)
    setElapsed(0)
    const start = Date.now()
    timerRef.current = setInterval(() => setElapsed(Date.now() - start), 100)

    // Run browser OCR + server upload in parallel
    const ocrPromise = scanPassportInBrowser(file, (status, pct) => {
      setOcrStatus(status)
      setOcrPct(pct)
    }).catch(() => null)

    const uploadPromise = (async () => {
      const fd = new FormData()
      fd.append("file", file)
      fd.append("slot", "passport_scan")
      const res = await fetch("/api/upload", { method: "POST", body: fd })
      if (!res.ok) throw new Error((await res.json()).error ?? "Upload failed")
      return await res.json()
    })().catch(() => null)

    const [ocrResult, uploadData] = await Promise.all([ocrPromise, uploadPromise])

    if (timerRef.current) clearInterval(timerRef.current)
    setElapsed(Date.now() - start)

    if (!uploadData) {
      setScanError("Upload failed. Please try again.")
      setUploading(false)
      return
    }

    // Use browser OCR results
    const ocrData = ocrResult?.success ? ocrResult.data : null

    console.log("=== PASSPORT SCAN DEBUG ===")
    console.log("Raw OCR text:", ocrResult?.rawText)
    console.log("Parsed data:", JSON.stringify(ocrData, null, 2))
    console.log("=== END DEBUG ===")

    const extracted = ocrData ? {
      method: "mrz_ocr",
      confidence: ocrData.confidence,
      fields: {
        fullName: [ocrData.givenNames, ocrData.surname].filter(Boolean).join(" ").toUpperCase(),
        surname: ocrData.surname,
        givenNames: ocrData.givenNames,
        passportNumber: ocrData.passportNumber,
        nationality: ocrData.nationality,
        dateOfBirth: ocrData.dateOfBirth,
        sex: ocrData.sex,
        passportExpiry: ocrData.expiryDate,
        passportIssueDate: ocrData.issueDate,
        issuingCountry: ocrData.issuingCountry,
        placeOfBirth: ocrData.placeOfBirth,
        issuingAuthority: ocrData.issuingAuthority,
      },
    } : null

    if (extracted?.fields) {
      const f = extracted.fields
      const nat = (f.nationality ?? f.issuingCountry ?? "").toUpperCase()
      const matched = COUNTRY_OPTIONS.find((c) => c.code === nat)
      const natCode = matched?.code ?? nat

      setDetails((prev) => ({
        ...EMPTY_DETAILS,
        fullName: f.fullName ?? "",
        sex: f.sex ?? "",
        dateOfBirth: f.dateOfBirth ?? "",
        placeOfBirth: f.placeOfBirth ?? "",
        nationality: natCode,
        passportNumber: f.passportNumber ?? "",
        passportExpiry: f.passportExpiry ?? "",
        passportIssueDate: f.passportIssueDate ?? "",
        issuingAuthority: f.issuingAuthority ?? "",
      }))

      if (natCode) {
        const elig = checkEligibility({
          nationality: natCode, destination: "vietnam", purpose: "tourism",
          stayDuration: 30, entryType: "single", portOfEntry: "",
        })
        setEligibility(elig)
      }

      setScanResult({
        success: true,
        method: extracted.method,
        confidence: extracted.confidence,
        fields: f,
        validation: uploadData.validation,
        filename: uploadData.filename,
        width: uploadData.width,
        height: uploadData.height,
      })
    } else {
      setScanResult({
        success: false, method: "none", confidence: 0, fields: {},
        validation: uploadData.validation, filename: uploadData.filename,
        width: uploadData.width, height: uploadData.height,
      })
    }

    setPhase("form")
    setUploading(false)
  }, [])

  function handleDrop(e: React.DragEvent) {
    e.preventDefault(); setDragOver(false)
    const file = e.dataTransfer.files[0]
    if (file) handlePassportFile(file)
  }

  function handleRescan() {
    setScanResult(null); setScanPreview(null); setScanError(null)
    setDetails(EMPTY_DETAILS); setEligibility(null); setPhase("scan")
    if (inputRef.current) inputRef.current.value = ""
  }

  const handlePortraitFile = useCallback(async (file: File) => {
    if (!["image/jpeg", "image/jpg", "image/png"].includes(file.type)) return
    if (file.size > 2 * 1024 * 1024) return
    const reader = new FileReader()
    reader.onload = (e) => setPortraitPreview(e.target?.result as string)
    reader.readAsDataURL(file)
    setPortraitUploading(true)
    try {
      const fd = new FormData()
      fd.append("file", file)
      fd.append("slot", "portrait_photo")
      const res = await fetch("/api/upload", { method: "POST", body: fd })
      const data = await res.json()
      if (res.ok) setPortraitResult(data)
    } catch { /* ignore */ }
    setPortraitUploading(false)
  }, [])

  function validate(): string[] {
    const errs: string[] = []
    // Personal
    if (!details.fullName.trim()) errs.push("Full name is required.")
    if (!details.nationality) errs.push("Nationality is required.")
    if (!details.sex) errs.push("Sex is required.")
    if (!details.dateOfBirth) errs.push("Date of birth is required.")
    if (!details.placeOfBirth.trim()) errs.push("Place of birth is required.")
    if (!details.religion.trim()) errs.push("Religion is required (enter 'None' if not applicable).")
    if (!details.email.trim()) errs.push("Email address is required.")
    if (details.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(details.email.trim()))
      errs.push("Please enter a valid email address.")
    if (details.email.trim() && details.emailConfirm.trim() && details.email.trim() !== details.emailConfirm.trim())
      errs.push("Email addresses do not match.")
    if (!details.emailConfirm.trim()) errs.push("Please re-enter your email.")
    if (!details.permanentAddress.trim()) errs.push("Permanent address is required.")
    // Passport
    if (!details.passportNumber.trim()) errs.push("Passport number is required.")
    if (details.passportNumber.trim() && !/^[A-Za-z0-9]{6,10}$/.test(details.passportNumber.trim()))
      errs.push("Passport number should be 6-10 alphanumeric characters.")
    if (!details.passportIssueDate) errs.push("Passport issue date is required.")
    if (!details.passportExpiry) errs.push("Passport expiry date is required.")
    if (details.passportExpiry) {
      const exp = new Date(details.passportExpiry)
      const entry = details.intendedDateOfEntry ? new Date(details.intendedDateOfEntry) : new Date()
      const months = (exp.getFullYear() - entry.getFullYear()) * 12 + exp.getMonth() - entry.getMonth()
      if (months < 6) errs.push("Passport must be valid for at least 6 months from entry date.")
    }
    if (!details.issuingAuthority.trim()) errs.push("Passport issuing authority is required.")
    // Travel
    if (!details.intendedDateOfEntry) errs.push("Intended date of entry is required.")
    if (!details.intendedLengthOfStay) errs.push("Intended length of stay is required.")
    if (Number(details.intendedLengthOfStay) > 90) errs.push("E-visa maximum stay is 90 days.")
    if (!details.visaValidFrom) errs.push("E-Visa valid from date is required.")
    if (!details.visaValidTo) errs.push("E-Visa valid to date is required.")
    if (!details.portOfEntry) errs.push("Port of entry is required.")
    if (!details.portOfExit) errs.push("Port of exit is required.")
    if (!details.intendedAddressVietnam.trim()) errs.push("Temporary address in Vietnam is required.")
    if (!details.provinceCity) errs.push("Province/City in Vietnam is required.")
    return errs
  }

  function getReadinessItems() {
    const items: { label: string; status: "pass" | "fail" | "warn"; detail: string }[] = []
    items.push({
      label: "Passport scanned",
      status: scanResult?.success ? "pass" : "fail",
      detail: scanResult?.success
        ? `${scanResult.method === "mrz_ocr" ? "MRZ" : "AI Vision"} — ${Math.round(scanResult.confidence * 100)}% confidence`
        : "Passport not scanned",
    })
    const hasPersonal = !!details.fullName.trim() && !!details.dateOfBirth && !!details.email.trim() && !!details.placeOfBirth.trim() && !!details.sex
    items.push({ label: "Personal info", status: hasPersonal ? "pass" : "fail", detail: hasPersonal ? "Complete" : "Missing required fields" })
    const ppOk = !!details.passportNumber.trim() && /^[A-Za-z0-9]{6,10}$/.test(details.passportNumber.trim()) && !!details.passportIssueDate && !!details.issuingAuthority.trim()
    const expOk = (() => { if (!details.passportExpiry) return false; const m = (new Date(details.passportExpiry).getFullYear() - new Date().getFullYear()) * 12 + new Date(details.passportExpiry).getMonth() - new Date().getMonth(); return m >= 6 })()
    items.push({ label: "Passport", status: ppOk && expOk ? "pass" : "fail", detail: ppOk && expOk ? `${details.passportNumber.trim().toUpperCase()} — valid` : "Incomplete or expiring soon" })
    items.push({ label: "Portrait photo", status: portraitResult?.validation.valid ? "pass" : portraitResult ? "warn" : "fail", detail: portraitResult ? `${portraitResult.width}x${portraitResult.height} px` : "Not uploaded" })
    const travelOk = !!details.intendedDateOfEntry && !!details.portOfEntry && !!details.portOfExit && !!details.intendedAddressVietnam.trim()
    items.push({ label: "Travel details", status: travelOk ? "pass" : "fail", detail: travelOk ? `Entry ${details.intendedDateOfEntry}` : "Incomplete" })
    return items
  }

  async function handleCheckout() {
    const errs = validate()
    if (errs.length > 0) { setErrors(errs); return }
    setErrors([]); setCheckoutLoading(true)
    try {
      const readiness = getReadinessItems()
      const payload = {
        // Personal
        fullName: details.fullName.trim(),
        sex: details.sex,
        dateOfBirth: details.dateOfBirth,
        placeOfBirth: details.placeOfBirth.trim(),
        nationality: details.nationality,
        religion: details.religion.trim(),
        email: details.email.trim(),
        phone: details.phone || undefined,
        permanentAddress: details.permanentAddress.trim(),
        contactAddress: details.contactAddress.trim() || undefined,

        // Passport
        passportNumber: details.passportNumber.trim(),
        passportType: details.passportType,
        passportExpiry: details.passportExpiry,
        passportIssueDate: details.passportIssueDate,
        issuingAuthority: details.issuingAuthority.trim(),
        passportCountry: details.nationality,
        hasOtherValidPassports: details.hasOtherValidPassports,

        // Visa
        entryType: details.entryType,
        purposeOfEntry: details.purposeOfEntry,

        // Travel
        intendedDateOfEntry: details.intendedDateOfEntry,
        intendedLengthOfStay: Number(details.intendedLengthOfStay) || 30,
        visaValidFrom: details.visaValidFrom,
        visaValidTo: details.visaValidTo,
        portOfEntry: details.portOfEntry,
        portOfExit: details.portOfExit,
        intendedAddressVietnam: details.intendedAddressVietnam.trim(),
        provinceCity: details.provinceCity,

        // Occupation
        occupationStatus: details.occupationStatus || undefined,
        occupationDetail: details.occupationDetail || undefined,
        companyName: details.companyName || undefined,
        companyAddress: details.companyAddress || undefined,
        companyPhone: details.companyPhone || undefined,

        // Emergency
        emergencyContact: details.emergencyName ? {
          name: details.emergencyName,
          relationship: details.emergencyRelationship,
          phone: details.emergencyPhone,
          address: details.emergencyAddress,
        } : undefined,

        // Background
        usedOtherPassports: details.usedOtherPassports,
        hasMultipleNationalities: details.hasMultipleNationalities,
        violatedVietnameseLaw: details.violatedVietnameseLaw,
        beenToVietnamLastYear: details.beenToVietnamLastYear,
        hasRelativesInVietnam: details.hasRelativesInVietnam,

        // Financial
        intendedExpenses: details.intendedExpenses || undefined,
        hasInsurance: details.hasInsurance,
        insuranceDetails: details.insuranceDetails || undefined,

        // Documents
        documentValidation: {
          passportScan: scanResult ? { uploaded: true, valid: scanResult.validation.valid, filename: scanResult.filename, width: scanResult.width, height: scanResult.height, ocrMethod: scanResult.method, confidence: scanResult.confidence } : { uploaded: false },
          portraitPhoto: portraitResult ? { uploaded: true, valid: portraitResult.validation.valid, filename: portraitResult.filename, width: portraitResult.width, height: portraitResult.height } : { uploaded: false },
          readinessSummary: readiness,
        },
      }
      const res = await fetch("/api/checkout", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ payload }) })
      const data = await res.json()
      if (data.url) window.location.href = data.url
      else if (data.error) setErrors([data.error])
    } catch { setErrors(["Something went wrong. Please try again."]) }
    setCheckoutLoading(false)
  }

  // ──────────────────────────────────────────────
  // PHASE 1: SCAN
  // ──────────────────────────────────────────────
  if (phase === "scan") {
    return (
      <div className="mx-auto max-w-2xl">
        <div className="rounded-2xl border border-border bg-card shadow-sm overflow-hidden">
          {/* Header */}
          <div className="bg-linear-to-br from-primary/10 via-primary/5 to-transparent px-6 py-8 text-center md:px-10 md:py-10">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-lg">
              <ScanLine className="h-8 w-8" />
            </div>
            <h2 className="font-heading text-2xl font-bold text-foreground md:text-3xl">
              Scan your passport
            </h2>
            <p className="mx-auto mt-3 max-w-md text-sm text-muted-foreground">
              Upload a photo of your passport bio page. We read the MRZ code, auto-fill your application, and check eligibility — in seconds.
            </p>
            <div className="mt-4 flex items-center justify-center gap-6 text-xs text-muted-foreground">
              <span className="flex items-center gap-1.5"><Zap className="h-3.5 w-3.5 text-primary" /> Under 10 seconds</span>
              <span className="flex items-center gap-1.5"><Shield className="h-3.5 w-3.5 text-primary" /> Processed locally</span>
              <span className="flex items-center gap-1.5"><CheckCircle2 className="h-3.5 w-3.5 text-primary" /> Auto-fill form</span>
            </div>
          </div>

          {/* Upload area */}
          <div className="p-6 md:p-10">
            {uploading ? (
              <div className="flex flex-col items-center justify-center py-12">
                <div className="relative">
                  <svg className="h-20 w-20" viewBox="0 0 80 80">
                    <circle cx="40" cy="40" r="36" fill="none" strokeWidth="4" className="stroke-primary/20" />
                    <circle cx="40" cy="40" r="36" fill="none" strokeWidth="4" strokeLinecap="round" className="stroke-primary transition-all duration-300"
                      strokeDasharray={`${Math.max(ocrPct * 2.26, 10)} 226`}
                      transform="rotate(-90 40 40)" />
                  </svg>
                  <ScanLine className="absolute left-1/2 top-1/2 h-8 w-8 -translate-x-1/2 -translate-y-1/2 text-primary" />
                </div>
                <p className="mt-6 text-lg font-semibold text-foreground">Reading passport...</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  {ocrStatus === "recognizing text"
                    ? `Scanning text — ${ocrPct}%`
                    : ocrStatus === "loading language traineddata"
                    ? "Loading OCR engine (first time only)..."
                    : ocrStatus
                    ? ocrStatus.charAt(0).toUpperCase() + ocrStatus.slice(1)
                    : "Initializing scanner..."}
                </p>
                <div className="mt-4 flex items-center gap-2 rounded-full bg-secondary px-4 py-2">
                  <Clock className="h-3.5 w-3.5 text-primary" />
                  <span className="font-mono text-sm font-medium text-foreground">
                    {(elapsed / 1000).toFixed(1)}s
                  </span>
                </div>
              </div>
            ) : (
              <div
                onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
                onDragLeave={() => setDragOver(false)}
                onDrop={handleDrop}
                onClick={() => inputRef.current?.click()}
                className={`group flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-16 transition-all ${
                  dragOver
                    ? "border-primary bg-primary/5 scale-[1.01]"
                    : "border-border hover:border-primary/50 hover:bg-secondary/30"
                }`}
              >
                <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                  <Upload className="h-7 w-7" />
                </div>
                <p className="mt-4 text-base font-semibold text-foreground">
                  Drop your passport photo here
                </p>
                <p className="mt-1 text-sm text-muted-foreground">
                  or click to browse — JPEG/PNG, max 2 MB
                </p>
                <input
                  ref={inputRef}
                  type="file"
                  accept="image/jpeg,image/png"
                  className="hidden"
                  onChange={(e) => { const f = e.target.files?.[0]; if (f) handlePassportFile(f) }}
                />
              </div>
            )}

            {scanError && (
              <div className="mt-4 flex items-start gap-2 rounded-lg bg-destructive/5 border border-destructive/20 p-4">
                <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-destructive" />
                <p className="text-sm text-destructive">{scanError}</p>
              </div>
            )}

            <div className="mt-6 grid grid-cols-3 gap-3">
              {[
                { icon: ImageIcon, text: "Full bio page visible" },
                { icon: ScanLine, text: "MRZ lines readable" },
                { icon: Camera, text: "Good lighting, no glare" },
              ].map((spec) => (
                <div key={spec.text} className="flex flex-col items-center gap-1.5 rounded-lg bg-secondary/50 px-3 py-3 text-center">
                  <spec.icon className="h-4 w-4 text-muted-foreground" />
                  <span className="text-[11px] text-muted-foreground">{spec.text}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Manual fallback */}
          <div className="border-t border-border px-6 py-4 text-center md:px-10">
            <button
              onClick={() => { setPhase("form") }}
              className="text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              Don&apos;t have your passport handy? <span className="font-medium text-primary">Enter details manually</span>
            </button>
          </div>
        </div>
      </div>
    )
  }

  // ──────────────────────────────────────────────
  // PHASE 2: FORM (single page — all at once)
  // ──────────────────────────────────────────────
  const natName = COUNTRY_OPTIONS.find((c) => c.code === details.nationality)?.name ?? details.nationality
  const readiness = getReadinessItems()
  const passCount = readiness.filter((r) => r.status === "pass").length

  return (
    <div className="mx-auto max-w-3xl flex flex-col gap-6">
      {/* Scan result banner */}
      {scanResult?.success && (
        <div className="flex items-center gap-4 rounded-xl border border-accent/30 bg-accent/5 px-5 py-4">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-accent/20 text-accent">
            <CheckCircle2 className="h-5 w-5" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-foreground">
              Passport scanned in {(elapsed / 1000).toFixed(1)}s
            </p>
            <p className="text-xs text-muted-foreground">
              {scanResult.method === "mrz_ocr" ? "MRZ code" : "AI Vision"} — {Math.round(scanResult.confidence * 100)}% confidence.
              {" "}Fields auto-filled below. Please review.
            </p>
          </div>
          {scanPreview && (
            <div className="relative shrink-0">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={scanPreview} alt="Passport" className="h-14 w-auto rounded-lg border border-border object-contain" />
              <button onClick={handleRescan} className="absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-destructive text-destructive-foreground shadow-sm">
                <X className="h-3 w-3" />
              </button>
            </div>
          )}
        </div>
      )}

      {!scanResult?.success && scanResult && (
        <div className="flex items-center gap-4 rounded-xl border border-chart-4/30 bg-chart-4/5 px-5 py-4">
          <AlertTriangle className="h-5 w-5 shrink-0 text-chart-4" />
          <div>
            <p className="text-sm font-semibold text-foreground">Could not read passport automatically</p>
            <p className="text-xs text-muted-foreground">Please fill in your details manually below, or <button onClick={handleRescan} className="text-primary hover:underline">try again with a clearer photo</button>.</p>
          </div>
        </div>
      )}

      {/* Eligibility result (inline, compact) */}
      {eligibility && (
        <div className={`flex items-center gap-4 rounded-xl border px-5 py-4 ${eligibility.eligible ? "border-accent/30 bg-accent/5" : "border-destructive/30 bg-destructive/5"}`}>
          {eligibility.eligible ? <CheckCircle2 className="h-5 w-5 shrink-0 text-accent" /> : <XCircle className="h-5 w-5 shrink-0 text-destructive" />}
          <div className="flex-1">
            <p className="text-sm font-semibold text-foreground">
              {eligibility.eligible ? `Eligible — ${natName}` : "No standard visa found"}
            </p>
            {eligibility.recommendedVisa && (
              <p className="text-xs text-muted-foreground">
                {eligibility.recommendedVisa.visaType === "e-visa" ? "E-Visa" : eligibility.recommendedVisa.visaType === "visa-exemption" ? "Visa Exemption" : eligibility.recommendedVisa.visaType}
                {" "}&middot; Up to {eligibility.recommendedVisa.maxStayDays} days
                {" "}&middot; Gov fee ${eligibility.recommendedVisa.governmentFee}
                {" "}&middot; {eligibility.recommendedVisa.processingDays}
              </p>
            )}
          </div>
          {eligibility.recommendedVisa?.officialPortalUrl && (
            <a href={eligibility.recommendedVisa.officialPortalUrl} target="_blank" rel="noopener noreferrer" className="shrink-0 text-xs font-medium text-primary hover:underline flex items-center gap-1">
              Portal <ExternalLink className="h-3 w-3" />
            </a>
          )}
        </div>
      )}

      {/* Form card */}
      <div className="rounded-2xl border border-border bg-card shadow-sm overflow-hidden">
        <div className="px-6 py-4 bg-secondary/30 border-b border-border flex items-center justify-between">
          <div className="flex items-center gap-3">
            <User className="h-5 w-5 text-primary" />
            <div>
              <h3 className="text-sm font-semibold text-foreground">Application details</h3>
              <p className="text-xs text-muted-foreground">Review and complete all fields</p>
            </div>
          </div>
          <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
            {passCount}/{readiness.length} ready
          </span>
        </div>

        <div className="p-6 flex flex-col gap-8">
          {/* ── 1. Personal Information ── */}
          <div>
            <h4 className="mb-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Personal Information</h4>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="flex flex-col gap-1.5 md:col-span-2">
                <Label htmlFor="fn">Full Name (as on passport) *</Label>
                <Input id="fn" placeholder="JOHN MICHAEL SMITH" value={details.fullName} onChange={(e) => updateField("fullName", e.target.value)} className="h-11 uppercase" />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="nat">Nationality *</Label>
                <Select value={details.nationality} onValueChange={(v) => {
                  updateField("nationality", v)
                  const elig = checkEligibility({ nationality: v, destination: "vietnam", purpose: "tourism", stayDuration: 30, entryType: "single", portOfEntry: "" })
                  setEligibility(elig)
                }}>
                  <SelectTrigger id="nat" className="h-11"><SelectValue placeholder="Select" /></SelectTrigger>
                  <SelectContent>
                    {COUNTRY_OPTIONS.map((c) => (<SelectItem key={c.code} value={c.code}>{c.name}</SelectItem>))}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="sex">Sex *</Label>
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
                <Label htmlFor="pob">Place of Birth *</Label>
                <Input id="pob" placeholder="City, Country" value={details.placeOfBirth} onChange={(e) => updateField("placeOfBirth", e.target.value)} className="h-11" />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="religion">Religion *</Label>
                <Input id="religion" placeholder="None" value={details.religion} onChange={(e) => updateField("religion", e.target.value)} className="h-11" />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="email">Email Address *</Label>
                <Input id="email" type="email" placeholder="you@example.com" value={details.email} onChange={(e) => updateField("email", e.target.value)} className="h-11" />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="emailc">Re-enter Email *</Label>
                <Input id="emailc" type="email" placeholder="you@example.com" value={details.emailConfirm} onChange={(e) => updateField("emailConfirm", e.target.value)} className="h-11" />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="phone">Phone Number</Label>
                <Input id="phone" type="tel" placeholder="+1 555 123 4567" value={details.phone} onChange={(e) => updateField("phone", e.target.value)} className="h-11" />
              </div>
              <div className="flex flex-col gap-1.5 md:col-span-2">
                <Label htmlFor="addr">Permanent Residential Address *</Label>
                <Input id="addr" placeholder="123 Main St, City, Postcode, Country" value={details.permanentAddress} onChange={(e) => updateField("permanentAddress", e.target.value)} className="h-11" />
              </div>
              <div className="flex flex-col gap-1.5 md:col-span-2">
                <Label htmlFor="caddr">Contact Address</Label>
                <Input id="caddr" placeholder="Same as above, or different address" value={details.contactAddress} onChange={(e) => updateField("contactAddress", e.target.value)} className="h-11" />
              </div>
            </div>
          </div>

          {/* ── 2. Passport Details ── */}
          <div>
            <h4 className="mb-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Passport Information</h4>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="ppn">Passport Number *</Label>
                <Input id="ppn" placeholder="AB1234567" value={details.passportNumber} onChange={(e) => updateField("passportNumber", e.target.value)} className="h-11 uppercase" />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="ppt">Passport Type *</Label>
                <Select value={details.passportType} onValueChange={(v) => updateField("passportType", v)}>
                  <SelectTrigger id="ppt" className="h-11"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ordinary">Ordinary Passport</SelectItem>
                    <SelectItem value="diplomatic">Diplomatic Passport</SelectItem>
                    <SelectItem value="official">Official / Service Passport</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="ppi">Date of Issue *</Label>
                <Input id="ppi" type="date" value={details.passportIssueDate} onChange={(e) => updateField("passportIssueDate", e.target.value)} className="h-11" />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="ppx">Expiry Date *</Label>
                <Input id="ppx" type="date" value={details.passportExpiry} onChange={(e) => updateField("passportExpiry", e.target.value)} className="h-11" />
              </div>
              <div className="flex flex-col gap-1.5 md:col-span-2">
                <Label htmlFor="ppauth">Issuing Authority / Place of Issue *</Label>
                <Input id="ppauth" placeholder="e.g. HM Passport Office, DIA WLG" value={details.issuingAuthority} onChange={(e) => updateField("issuingAuthority", e.target.value)} className="h-11" />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="othpp">Do you hold other valid passports?</Label>
                <Select value={details.hasOtherValidPassports} onValueChange={(v) => updateField("hasOtherValidPassports", v)}>
                  <SelectTrigger id="othpp" className="h-11"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="no">No</SelectItem>
                    <SelectItem value="yes">Yes</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          {/* ── 3. Visa Options ── */}
          <div>
            <h4 className="mb-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Visa Options</h4>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="purpose">Purpose of Entry *</Label>
                <Select value={details.purposeOfEntry} onValueChange={(v) => updateField("purposeOfEntry", v)}>
                  <SelectTrigger id="purpose" className="h-11"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="tourist">Tourist</SelectItem>
                    <SelectItem value="business">Business</SelectItem>
                    <SelectItem value="visiting-relatives">Visiting Relatives</SelectItem>
                    <SelectItem value="working">Working</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="etype">Entry Type *</Label>
                <Select value={details.entryType} onValueChange={(v) => updateField("entryType", v)}>
                  <SelectTrigger id="etype" className="h-11"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="single">Single Entry ($25 USD gov fee)</SelectItem>
                    <SelectItem value="multiple">Multiple Entry ($50 USD gov fee)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          {/* ── 4. Travel Details ── */}
          <div>
            <h4 className="mb-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Travel Details</h4>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="entrydt">Intended Date of Entry *</Label>
                <Input id="entrydt" type="date" value={details.intendedDateOfEntry} onChange={(e) => updateField("intendedDateOfEntry", e.target.value)} className="h-11" />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="staylen">Intended Length of Stay (days) *</Label>
                <Input id="staylen" type="number" min="1" max="90" placeholder="30" value={details.intendedLengthOfStay} onChange={(e) => updateField("intendedLengthOfStay", e.target.value)} className="h-11" />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="vfrom">E-Visa Valid From *</Label>
                <Input id="vfrom" type="date" value={details.visaValidFrom} onChange={(e) => updateField("visaValidFrom", e.target.value)} className="h-11" />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="vto">E-Visa Valid To *</Label>
                <Input id="vto" type="date" value={details.visaValidTo} onChange={(e) => updateField("visaValidTo", e.target.value)} className="h-11" />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="poe">Port of Entry *</Label>
                <Select value={details.portOfEntry} onValueChange={(v) => updateField("portOfEntry", v)}>
                  <SelectTrigger id="poe" className="h-11"><SelectValue placeholder="Select checkpoint" /></SelectTrigger>
                  <SelectContent>
                    {VIETNAM_PORTS.map((p) => (<SelectItem key={p.value} value={p.value}>{p.label}</SelectItem>))}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="pox">Port of Exit *</Label>
                <Select value={details.portOfExit} onValueChange={(v) => updateField("portOfExit", v)}>
                  <SelectTrigger id="pox" className="h-11"><SelectValue placeholder="Select checkpoint" /></SelectTrigger>
                  <SelectContent>
                    {VIETNAM_PORTS.map((p) => (<SelectItem key={p.value} value={p.value}>{p.label}</SelectItem>))}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex flex-col gap-1.5 md:col-span-2">
                <Label htmlFor="va">Temporary Residential Address in Vietnam *</Label>
                <Input id="va" placeholder="Hotel name, street address" value={details.intendedAddressVietnam} onChange={(e) => updateField("intendedAddressVietnam", e.target.value)} className="h-11" />
              </div>
              <div className="flex flex-col gap-1.5 md:col-span-2">
                <Label htmlFor="provCity">Province / City *</Label>
                <Select value={details.provinceCity} onValueChange={(v) => updateField("provinceCity", v)}>
                  <SelectTrigger id="provCity" className="h-11"><SelectValue placeholder="Select province/city" /></SelectTrigger>
                  <SelectContent>
                    {VIETNAM_PROVINCES.map((p) => (<SelectItem key={p} value={p}>{p}</SelectItem>))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          {/* ── 5. Occupation ── */}
          <div>
            <h4 className="mb-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Occupation</h4>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="occstat">Status</Label>
                <Select value={details.occupationStatus} onValueChange={(v) => updateField("occupationStatus", v)}>
                  <SelectTrigger id="occstat" className="h-11"><SelectValue placeholder="Select" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="employee">Employee</SelectItem>
                    <SelectItem value="businessman">Businessman</SelectItem>
                    <SelectItem value="student">Student</SelectItem>
                    <SelectItem value="retired">Retired</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="occdet">Job Title / Occupation</Label>
                <Input id="occdet" placeholder="e.g. Software Developer" value={details.occupationDetail} onChange={(e) => updateField("occupationDetail", e.target.value)} className="h-11" />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="compname">Company / School Name</Label>
                <Input id="compname" placeholder="e.g. BrightTech Solutions Ltd." value={details.companyName} onChange={(e) => updateField("companyName", e.target.value)} className="h-11" />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="compphone">Company Phone</Label>
                <Input id="compphone" type="tel" placeholder="+1 555 000 0000" value={details.companyPhone} onChange={(e) => updateField("companyPhone", e.target.value)} className="h-11" />
              </div>
              <div className="flex flex-col gap-1.5 md:col-span-2">
                <Label htmlFor="compaddr">Company Address</Label>
                <Input id="compaddr" placeholder="Street, City, Postcode, Country" value={details.companyAddress} onChange={(e) => updateField("companyAddress", e.target.value)} className="h-11" />
              </div>
            </div>
          </div>

          {/* ── 6. Emergency Contact ── */}
          <div>
            <h4 className="mb-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Emergency Contact</h4>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="emname">Full Name</Label>
                <Input id="emname" placeholder="Jane Smith" value={details.emergencyName} onChange={(e) => updateField("emergencyName", e.target.value)} className="h-11" />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="emrel">Relationship</Label>
                <Input id="emrel" placeholder="e.g. Mother, Spouse, Friend" value={details.emergencyRelationship} onChange={(e) => updateField("emergencyRelationship", e.target.value)} className="h-11" />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="emphone">Phone Number</Label>
                <Input id="emphone" type="tel" placeholder="+1 555 000 0000" value={details.emergencyPhone} onChange={(e) => updateField("emergencyPhone", e.target.value)} className="h-11" />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="emaddr">Address</Label>
                <Input id="emaddr" placeholder="Street, City, Country" value={details.emergencyAddress} onChange={(e) => updateField("emergencyAddress", e.target.value)} className="h-11" />
              </div>
            </div>
          </div>

          {/* ── 7. Background Questions ── */}
          <div>
            <h4 className="mb-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Background Questions</h4>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="usedpp">Used other passports to enter Vietnam?</Label>
                <Select value={details.usedOtherPassports} onValueChange={(v) => updateField("usedOtherPassports", v)}>
                  <SelectTrigger id="usedpp" className="h-11"><SelectValue /></SelectTrigger>
                  <SelectContent><SelectItem value="no">No</SelectItem><SelectItem value="yes">Yes</SelectItem></SelectContent>
                </Select>
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="mulnat">Do you have multiple nationalities?</Label>
                <Select value={details.hasMultipleNationalities} onValueChange={(v) => updateField("hasMultipleNationalities", v)}>
                  <SelectTrigger id="mulnat" className="h-11"><SelectValue /></SelectTrigger>
                  <SelectContent><SelectItem value="no">No</SelectItem><SelectItem value="yes">Yes</SelectItem></SelectContent>
                </Select>
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="vnlaw">Violated Vietnamese laws/regulations?</Label>
                <Select value={details.violatedVietnameseLaw} onValueChange={(v) => updateField("violatedVietnameseLaw", v)}>
                  <SelectTrigger id="vnlaw" className="h-11"><SelectValue /></SelectTrigger>
                  <SelectContent><SelectItem value="no">No</SelectItem><SelectItem value="yes">Yes</SelectItem></SelectContent>
                </Select>
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="vnlast">Been to Vietnam in the last year?</Label>
                <Select value={details.beenToVietnamLastYear} onValueChange={(v) => updateField("beenToVietnamLastYear", v)}>
                  <SelectTrigger id="vnlast" className="h-11"><SelectValue /></SelectTrigger>
                  <SelectContent><SelectItem value="no">No</SelectItem><SelectItem value="yes">Yes</SelectItem></SelectContent>
                </Select>
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="vnrel">Relatives currently residing in Vietnam?</Label>
                <Select value={details.hasRelativesInVietnam} onValueChange={(v) => updateField("hasRelativesInVietnam", v)}>
                  <SelectTrigger id="vnrel" className="h-11"><SelectValue /></SelectTrigger>
                  <SelectContent><SelectItem value="no">No</SelectItem><SelectItem value="yes">Yes</SelectItem></SelectContent>
                </Select>
              </div>
            </div>
          </div>

          {/* ── 8. Expenses & Insurance ── */}
          <div>
            <h4 className="mb-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Expenses & Insurance</h4>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="expenses">Intended Expenses (USD)</Label>
                <Input id="expenses" placeholder="e.g. 3000" value={details.intendedExpenses} onChange={(e) => updateField("intendedExpenses", e.target.value)} className="h-11" />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="insure">Do you have travel insurance?</Label>
                <Select value={details.hasInsurance} onValueChange={(v) => updateField("hasInsurance", v)}>
                  <SelectTrigger id="insure" className="h-11"><SelectValue /></SelectTrigger>
                  <SelectContent><SelectItem value="no">No</SelectItem><SelectItem value="yes">Yes</SelectItem></SelectContent>
                </Select>
              </div>
              {details.hasInsurance === "yes" && (
                <div className="flex flex-col gap-1.5 md:col-span-2">
                  <Label htmlFor="insdet">Insurance Details / Policy Number</Label>
                  <Input id="insdet" placeholder="Insurance company and policy number" value={details.insuranceDetails} onChange={(e) => updateField("insuranceDetails", e.target.value)} className="h-11" />
                </div>
              )}
            </div>
          </div>

          {/* ── 9. Portrait Photo ── */}
          <div>
            <h4 className="mb-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Portrait Photo</h4>
            {!portraitPreview ? (
              <div
                onClick={() => portraitRef.current?.click()}
                className="flex cursor-pointer items-center gap-4 rounded-xl border-2 border-dashed border-border px-5 py-6 transition-colors hover:border-primary/50 hover:bg-secondary/30"
              >
                {portraitUploading ? (
                  <Loader2 className="h-6 w-6 animate-spin text-primary" />
                ) : (
                  <Camera className="h-6 w-6 text-muted-foreground" />
                )}
                <div>
                  <p className="text-sm font-medium text-foreground">
                    {portraitUploading ? "Uploading..." : "Upload portrait photo (4x6 cm)"}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    White background, front-facing, no glasses/hat, JPG under 2 MB
                  </p>
                </div>
                <input ref={portraitRef} type="file" accept="image/jpeg,image/png" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) handlePortraitFile(f) }} />
              </div>
            ) : (
              <div className="flex items-start gap-4 rounded-xl border border-border bg-secondary/30 p-4">
                <div className="relative shrink-0">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={portraitPreview} alt="Portrait" className="h-20 w-auto rounded-lg border border-border object-contain" />
                  <button onClick={() => { setPortraitPreview(null); setPortraitResult(null); if (portraitRef.current) portraitRef.current.value = "" }} className="absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-destructive text-destructive-foreground shadow-sm">
                    <X className="h-3 w-3" />
                  </button>
                </div>
                <div className="flex flex-col gap-1.5">
                  {portraitResult?.validation.checks.map((c, i) => (
                    <div key={i} className="flex items-center gap-2">
                      {c.passed ? <CheckCircle2 className="h-3.5 w-3.5 text-accent" /> : <XCircle className="h-3.5 w-3.5 text-destructive" />}
                      <span className="text-xs text-muted-foreground">{c.label}: {c.detail}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Readiness strip */}
        <div className="border-t border-border px-6 py-4 bg-secondary/20">
          <div className="flex flex-wrap gap-3">
            {readiness.map((r, i) => (
              <div key={i} className="flex items-center gap-1.5 text-xs">
                {r.status === "pass" ? <CheckCircle2 className="h-3.5 w-3.5 text-accent" /> : r.status === "warn" ? <AlertTriangle className="h-3.5 w-3.5 text-chart-4" /> : <Circle className="h-3.5 w-3.5 text-destructive/50" />}
                <span className={r.status === "pass" ? "text-foreground" : "text-muted-foreground"}>{r.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Errors */}
      {errors.length > 0 && (
        <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-4">
          <p className="text-sm font-semibold text-destructive mb-2">Please fix the following:</p>
          <ul className="flex flex-col gap-1">
            {errors.map((e, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-destructive">
                <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-destructive" />{e}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Privacy + checkout */}
      <div className="flex items-start gap-3 rounded-lg border border-border bg-card px-5 py-4">
        <Shield className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
        <p className="text-xs leading-relaxed text-muted-foreground">
          Your data is processed locally and stored only to generate your form export.
          We do not share your information. This is not a visa application — you submit directly on the official portal.
        </p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex gap-3">
          <Button variant="outline" size="sm" asChild>
            <Link href="/checklist">View Checklist</Link>
          </Button>
          <Button variant="outline" size="sm" asChild>
            <Link href="/vietnam">Vietnam Guide</Link>
          </Button>
        </div>
        <Button onClick={handleCheckout} disabled={checkoutLoading} size="lg" className="gap-2">
          {checkoutLoading ? (
            <><Loader2 className="h-4 w-4 animate-spin" /> Processing...</>
          ) : (
            <><Download className="h-4 w-4" /> Get Form Export — $14</>
          )}
        </Button>
      </div>
    </div>
  )
}
