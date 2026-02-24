export interface ValidationResult {
  valid: boolean
  errors: string[]
  warnings: string[]
}

const PASSPORT_RE = /^[A-Za-z0-9]{6,9}$/
const MIN_VALIDITY_MONTHS = 6

export function validatePassport(input: {
  passportNumber?: string
  expiryDate?: string
}): ValidationResult {
  const errors: string[] = []
  const warnings: string[] = []

  const num = (input.passportNumber ?? "").trim()
  if (!num) {
    errors.push("Passport number is required.")
    return { valid: false, errors, warnings }
  }
  if (!PASSPORT_RE.test(num))
    errors.push("Passport number should be 6–9 alphanumeric characters.")

  if (input.expiryDate) {
    const exp = new Date(input.expiryDate)
    const now = new Date()
    const months =
      (exp.getFullYear() - now.getFullYear()) * 12 + exp.getMonth() - now.getMonth()
    if (isNaN(exp.getTime())) errors.push("Invalid passport expiry date.")
    else if (months < MIN_VALIDITY_MONTHS)
      errors.push("Passport must be valid for at least 6 months from entry date.")
    else if (months < 12)
      warnings.push("Passport validity is under 12 months; some airlines may refuse boarding.")
  } else {
    warnings.push("Passport expiry not provided; ensure at least 6 months validity.")
  }

  return { valid: errors.length === 0, errors, warnings }
}

export function validateDates(input: {
  travelDateFrom?: string
  travelDateTo?: string
  stayDays?: number
}): ValidationResult {
  const errors: string[] = []
  const warnings: string[] = []
  const from = input.travelDateFrom ? new Date(input.travelDateFrom) : null
  const to = input.travelDateTo ? new Date(input.travelDateTo) : null
  const now = new Date()
  now.setHours(0, 0, 0, 0)

  if (from && isNaN(from.getTime())) errors.push("Invalid start date.")
  if (to && isNaN(to.getTime())) errors.push("Invalid end date.")
  if (from && from < now) warnings.push("Travel start date is in the past.")
  if (from && to && to <= from) errors.push("End date must be after start date.")
  if (input.stayDays != null && (input.stayDays < 1 || input.stayDays > 90))
    errors.push("Stay should be 1–90 days for a tourist visa.")

  return { valid: errors.length === 0, errors, warnings }
}

export function validatePhoto(input: {
  widthPx?: number
  heightPx?: number
  fileSizeBytes?: number
}): ValidationResult {
  const errors: string[] = []
  const warnings: string[] = []
  const { widthPx: w, heightPx: h, fileSizeBytes: s } = input
  if (w && h) {
    if (w < 400 || h < 600)
      errors.push("Photo should be at least 400×600 pixels.")
    const ratio = h / w
    if (ratio < 0.7 || ratio > 1.5)
      errors.push("Photo aspect ratio should be passport-style (roughly 3:4).")
  }
  if (s && s > 2 * 1024 * 1024) errors.push("Photo must be under 2 MB.")
  return { valid: errors.length === 0, errors, warnings }
}

function normalize(s: string) {
  return s.trim().toUpperCase().replace(/\s+/g, " ").normalize("NFD").replace(/\p{Diacritic}/gu, "")
}

export function validateNameMatch(input: {
  fullName?: string
  passportName?: string
}): ValidationResult {
  const errors: string[] = []
  const warnings: string[] = []
  const full = normalize(input.fullName ?? "")
  const passport = normalize(input.passportName ?? "")
  if (!full) { errors.push("Full name is required."); return { valid: false, errors, warnings } }
  if (!passport) { warnings.push("Passport name not provided; ensure it matches."); return { valid: true, errors, warnings } }
  if (full !== passport) {
    const fw = full.split(" ")
    const pw = passport.split(" ")
    if (!fw.every(w => pw.includes(w)) && !pw.every(w => fw.includes(w)))
      errors.push("Name does not match passport — this is a common rejection reason.")
    else
      warnings.push("Name order differs from passport; ensure exact match.")
  }
  return { valid: errors.length === 0, errors, warnings }
}

export function validateSubmission(input: {
  passport?: Parameters<typeof validatePassport>[0]
  dates?: Parameters<typeof validateDates>[0]
  photo?: Parameters<typeof validatePhoto>[0]
  nameMatch?: Parameters<typeof validateNameMatch>[0]
}): { valid: boolean; results: Record<string, ValidationResult> } {
  const results: Record<string, ValidationResult> = {}
  if (input.passport) results.passport = validatePassport(input.passport)
  if (input.dates) results.dates = validateDates(input.dates)
  if (input.photo) results.photo = validatePhoto(input.photo)
  if (input.nameMatch) results.nameMatch = validateNameMatch(input.nameMatch)
  return { valid: Object.values(results).every(r => r.valid), results }
}
