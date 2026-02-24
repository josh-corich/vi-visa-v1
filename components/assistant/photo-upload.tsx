"use client"

import { useState, useRef, useCallback } from "react"
import {
  Upload,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  X,
  Loader2,
  ImageIcon,
  ScanLine,
} from "lucide-react"

interface UploadCheck {
  label: string
  passed: boolean
  detail: string
}

interface UploadValidation {
  valid: boolean
  errors: string[]
  warnings: string[]
  checks: UploadCheck[]
}

interface ExtractedFields {
  fullName?: string
  surname?: string
  givenNames?: string
  passportNumber?: string
  nationality?: string
  dateOfBirth?: string
  sex?: "male" | "female" | null
  passportExpiry?: string
  issuingCountry?: string
}

interface ExtractedData {
  method: string
  confidence: number
  fields: ExtractedFields
}

export interface UploadResult {
  slot: string
  filename: string
  size: number
  type: string
  width: number | null
  height: number | null
  validation: UploadValidation
  extractedData?: ExtractedData | null
}

interface PhotoUploadProps {
  slot: "passport_scan" | "portrait_photo"
  label: string
  description: string
  specs: string[]
  onUploadComplete: (result: UploadResult | null) => void
}

export function PhotoUpload({
  slot,
  label,
  description,
  specs,
  onUploadComplete,
}: PhotoUploadProps) {
  const [dragOver, setDragOver] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [result, setResult] = useState<UploadResult | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const isPassport = slot === "passport_scan"

  const handleFile = useCallback(
    async (file: File) => {
      setError(null)

      if (!["image/jpeg", "image/jpg", "image/png"].includes(file.type)) {
        setError("Only JPEG or PNG images are accepted.")
        return
      }
      if (file.size > 2 * 1024 * 1024) {
        setError("File must be under 2 MB.")
        return
      }

      const reader = new FileReader()
      reader.onload = (e) => setPreview(e.target?.result as string)
      reader.readAsDataURL(file)

      setUploading(true)
      try {
        const fd = new FormData()
        fd.append("file", file)
        fd.append("slot", slot)
        const res = await fetch("/api/upload", { method: "POST", body: fd })
        const data = await res.json()
        if (!res.ok) {
          setError(data.error ?? "Upload failed")
          setResult(null)
          onUploadComplete(null)
        } else {
          setResult(data)
          onUploadComplete(data)
        }
      } catch {
        setError("Upload failed. Please try again.")
        setResult(null)
        onUploadComplete(null)
      }
      setUploading(false)
    },
    [slot, onUploadComplete]
  )

  function handleDrop(e: React.DragEvent) {
    e.preventDefault()
    setDragOver(false)
    const file = e.dataTransfer.files[0]
    if (file) handleFile(file)
  }

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (file) handleFile(file)
  }

  function handleRemove() {
    setResult(null)
    setPreview(null)
    setError(null)
    onUploadComplete(null)
    if (inputRef.current) inputRef.current.value = ""
  }

  const extracted = result?.extractedData

  return (
    <div className="rounded-xl border border-border bg-card overflow-hidden">
      <div className="px-5 py-3 bg-secondary/30 border-b border-border">
        <h4 className="text-sm font-semibold text-foreground">{label}</h4>
        <p className="text-xs text-muted-foreground mt-0.5">{description}</p>
      </div>

      <div className="p-5">
        {!result && !preview && (
          <div
            onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
            onDragLeave={() => setDragOver(false)}
            onDrop={handleDrop}
            onClick={() => inputRef.current?.click()}
            className={`flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed p-8 transition-colors ${
              dragOver
                ? "border-primary bg-primary/5"
                : "border-border hover:border-primary/50 hover:bg-secondary/30"
            }`}
          >
            {uploading ? (
              <>
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
                <p className="mt-3 text-sm font-medium text-foreground">
                  {isPassport ? "Reading passport..." : "Uploading..."}
                </p>
                {isPassport && (
                  <p className="mt-1 text-xs text-muted-foreground">
                    Scanning MRZ and extracting your details
                  </p>
                )}
              </>
            ) : (
              <>
                {isPassport ? (
                  <ScanLine className="h-8 w-8 text-muted-foreground" />
                ) : (
                  <Upload className="h-8 w-8 text-muted-foreground" />
                )}
                <p className="mt-3 text-sm font-medium text-foreground">
                  {isPassport
                    ? "Upload passport to auto-fill your details"
                    : "Drop file here or click to browse"}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  JPEG or PNG, max 2 MB
                </p>
              </>
            )}
            <input
              ref={inputRef}
              type="file"
              accept="image/jpeg,image/png"
              className="hidden"
              onChange={handleChange}
            />
          </div>
        )}

        {(result || (preview && !uploading)) && (
          <div className="flex gap-4">
            {preview && (
              <div className="relative shrink-0">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={preview}
                  alt={label}
                  className="h-32 w-auto rounded-lg border border-border object-contain"
                />
                <button
                  onClick={handleRemove}
                  className="absolute -right-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full bg-destructive text-destructive-foreground shadow-sm hover:bg-destructive/90"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            )}
            <div className="flex-1 min-w-0">
              {result && (
                <div className="flex flex-col gap-2">
                  {result.validation.checks.map((c, i) => (
                    <div key={i} className="flex items-start gap-2">
                      {c.passed ? (
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                      ) : (
                        <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-destructive" />
                      )}
                      <div>
                        <p className="text-xs font-medium text-foreground">{c.label}</p>
                        <p className="text-[11px] text-muted-foreground">{c.detail}</p>
                      </div>
                    </div>
                  ))}
                  {result.validation.warnings.map((w, i) => (
                    <div key={`w${i}`} className="flex items-start gap-2">
                      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-chart-4" />
                      <p className="text-[11px] text-muted-foreground">{w}</p>
                    </div>
                  ))}
                </div>
              )}
              {uploading && (
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  {isPassport ? "Reading passport..." : "Validating..."}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Extracted data preview for passport */}
        {extracted && extracted.fields && (
          <div className="mt-4 rounded-lg border border-accent/30 bg-accent/5 p-4">
            <div className="flex items-center gap-2 mb-3">
              <ScanLine className="h-4 w-4 text-accent" />
              <p className="text-xs font-semibold text-foreground">
                Extracted from passport
                <span className="ml-2 font-normal text-muted-foreground">
                  ({Math.round(extracted.confidence * 100)}% confidence
                  {extracted.method === "mrz_ocr" ? " — MRZ" : " — AI Vision"})
                </span>
              </p>
            </div>
            <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs">
              {extracted.fields.fullName && (
                <div className="col-span-2">
                  <span className="text-muted-foreground">Name: </span>
                  <span className="font-medium text-foreground">{extracted.fields.fullName}</span>
                </div>
              )}
              {extracted.fields.passportNumber && (
                <div>
                  <span className="text-muted-foreground">Passport: </span>
                  <span className="font-medium text-foreground">{extracted.fields.passportNumber}</span>
                </div>
              )}
              {extracted.fields.nationality && (
                <div>
                  <span className="text-muted-foreground">Nationality: </span>
                  <span className="font-medium text-foreground">{extracted.fields.nationality}</span>
                </div>
              )}
              {extracted.fields.dateOfBirth && (
                <div>
                  <span className="text-muted-foreground">DOB: </span>
                  <span className="font-medium text-foreground">{extracted.fields.dateOfBirth}</span>
                </div>
              )}
              {extracted.fields.passportExpiry && (
                <div>
                  <span className="text-muted-foreground">Expiry: </span>
                  <span className="font-medium text-foreground">{extracted.fields.passportExpiry}</span>
                </div>
              )}
              {extracted.fields.sex && (
                <div>
                  <span className="text-muted-foreground">Sex: </span>
                  <span className="font-medium text-foreground capitalize">{extracted.fields.sex}</span>
                </div>
              )}
            </div>
            <p className="mt-2 text-[11px] text-muted-foreground">
              Fields below have been auto-filled. Please review and correct if needed.
            </p>
          </div>
        )}

        {error && (
          <div className="mt-3 flex items-start gap-2 rounded-lg bg-destructive/5 border border-destructive/20 p-3">
            <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-destructive" />
            <p className="text-xs text-destructive">{error}</p>
          </div>
        )}

        <div className="mt-4 flex flex-wrap gap-2">
          {specs.map((s) => (
            <span key={s} className="inline-flex items-center gap-1 rounded-full bg-secondary px-2.5 py-1 text-[10px] font-medium text-muted-foreground">
              <ImageIcon className="h-3 w-3" />
              {s}
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}
