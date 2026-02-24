import Tesseract from "tesseract.js"
import { findMrzLines, parseMrz, extractFromRawText, type MrzData } from "./mrz-parser"

export interface ClientScanResult {
  success: boolean
  data: MrzData | null
  rawText: string
  elapsedMs: number
}

function isCleanName(name: string): boolean {
  if (!name || name.length < 2) return false
  // Reject names with 3+ consecutive identical characters
  if (/(.)\1{2,}/.test(name)) return false
  // Reject names that are all consonants or look like garbage
  if (/^[^AEIOUaeiou\s]+$/.test(name) && name.length > 4) return false
  return true
}

function isValidPassportNumber(num: string): boolean {
  if (!num || num.length < 6) return false
  // Must contain at least one digit (to exclude words like URUWHENUA)
  if (!/\d/.test(num)) return false
  return true
}

function sanitizeName(name: string): string {
  return name
    .replace(/(.)\1{2,}/g, "$1")  // collapse repeated chars: LLL → L
    .replace(/\s{2,}/g, " ")
    .trim()
}

/**
 * Merge strategy: raw text extraction (printed labels) is the PRIMARY source
 * because tesseract reads standard fonts much better than OCRB on patterned
 * MRZ backgrounds. MRZ fills in any gaps.
 */
function mergeResults(raw: MrzData | null, mrz: MrzData | null): MrzData | null {
  if (!raw && !mrz) return null
  if (!raw) return mrz ? sanitizeResult(mrz) : null
  if (!mrz) return sanitizeResult(raw)

  const merged: MrzData = {
    documentType: mrz.documentType || raw.documentType,
    issuingCountry: raw.issuingCountry || mrz.issuingCountry,
    surname: "",
    givenNames: "",
    passportNumber: "",
    nationality: raw.nationality || mrz.nationality,
    dateOfBirth: raw.dateOfBirth || mrz.dateOfBirth,
    sex: raw.sex ?? mrz.sex,
    expiryDate: raw.expiryDate || mrz.expiryDate,
    issueDate: raw.issueDate || mrz.issueDate,
    placeOfBirth: raw.placeOfBirth || mrz.placeOfBirth,
    issuingAuthority: raw.issuingAuthority || mrz.issuingAuthority,
    rawLine1: mrz.rawLine1,
    rawLine2: mrz.rawLine2,
    confidence: Math.min(Math.max(raw.confidence, mrz.confidence) + 0.1, 1),
  }

  // Name: prefer raw text, fall back to MRZ if raw is missing/garbage
  merged.surname = isCleanName(raw.surname) ? raw.surname
    : isCleanName(mrz.surname) ? mrz.surname
    : sanitizeName(raw.surname || mrz.surname)
  merged.givenNames = isCleanName(raw.givenNames) ? raw.givenNames
    : isCleanName(mrz.givenNames) ? mrz.givenNames
    : sanitizeName(raw.givenNames || mrz.givenNames)

  // Passport number: must contain digits
  merged.passportNumber =
    isValidPassportNumber(raw.passportNumber) ? raw.passportNumber
    : isValidPassportNumber(mrz.passportNumber) ? mrz.passportNumber
    : raw.passportNumber || mrz.passportNumber

  return merged
}

function sanitizeResult(data: MrzData): MrzData {
  return {
    ...data,
    surname: isCleanName(data.surname) ? data.surname : sanitizeName(data.surname),
    givenNames: isCleanName(data.givenNames) ? data.givenNames : sanitizeName(data.givenNames),
    passportNumber: isValidPassportNumber(data.passportNumber) ? data.passportNumber : "",
  }
}

export async function scanPassportInBrowser(
  file: File,
  onProgress?: (status: string, pct: number) => void
): Promise<ClientScanResult> {
  const start = Date.now()

  try {
    const { data } = await Tesseract.recognize(file, "eng", {
      logger: (m) => {
        if (onProgress && m.status) {
          const pct = typeof m.progress === "number" ? Math.round(m.progress * 100) : 0
          onProgress(m.status, pct)
        }
      },
    })

    const rawText = data.text

    // Primary: extract from printed text labels (more reliable)
    const rawResult = extractFromRawText(rawText)

    // Secondary: try MRZ parsing (fills gaps)
    let mrzResult: MrzData | null = null
    const lines = findMrzLines(rawText)
    if (lines) {
      mrzResult = parseMrz(lines[0], lines[1])
    }

    const merged = mergeResults(rawResult, mrzResult)

    if (merged && (merged.passportNumber || merged.surname || merged.givenNames)) {
      return { success: true, data: merged, rawText, elapsedMs: Date.now() - start }
    }

    return { success: false, data: null, rawText, elapsedMs: Date.now() - start }
  } catch (err) {
    console.error("Browser OCR error:", err)
    return { success: false, data: null, rawText: "", elapsedMs: Date.now() - start }
  }
}
