/**
 * Parses ICAO 9303 TD3 Machine Readable Zone (standard passport).
 * Designed to be extremely forgiving of OCR errors, especially
 * the `<` → `L` misread common with OCRB font on patterned backgrounds.
 */

export interface MrzData {
  documentType: string
  issuingCountry: string
  surname: string
  givenNames: string
  passportNumber: string
  nationality: string
  dateOfBirth: string
  sex: "male" | "female" | null
  expiryDate: string
  issueDate: string
  placeOfBirth: string
  issuingAuthority: string
  rawLine1: string
  rawLine2: string
  confidence: number
}

const COUNTRY_MAP: Record<string, string> = {
  D: "DE", NZL: "NZ", GBR: "GB", USA: "US", AUS: "AU", CAN: "CA",
  FRA: "FR", DEU: "DE", ITA: "IT", ESP: "ES", JPN: "JP", KOR: "KR",
  CHN: "CN", IND: "IN", BRA: "BR", MEX: "MX", NLD: "NL", BEL: "BE",
  CHE: "CH", SWE: "SE", NOR: "NO", DNK: "DK", FIN: "FI", IRL: "IE",
  AUT: "AT", PRT: "PT", POL: "PL", CZE: "CZ", HUN: "HU", ROU: "RO",
  GRC: "GR", TUR: "TR", ISR: "IL", ARE: "AE", SAU: "SA", RUS: "RU",
  UKR: "UA", THA: "TH", MYS: "MY", SGP: "SG", PHL: "PH", IDN: "ID",
  ZAF: "ZA", NGA: "NG", KEN: "KE", EGY: "EG", ARG: "AR", COL: "CO",
  CHL: "CL", PER: "PE", HKG: "HK", TWN: "TW", MAC: "MO", VNM: "VN",
}

const NATIONALITY_WORDS: Record<string, string> = {
  DEUTSCH: "DE", GERMAN: "DE", BRITISH: "GB", AMERICAN: "US",
  FRENCH: "FR", ITALIAN: "IT", SPANISH: "ES", JAPANESE: "JP",
  KOREAN: "KR", CHINESE: "CN", INDIAN: "IN", CANADIAN: "CA",
  AUSTRALIAN: "AU", BRAZILIAN: "BR", MEXICAN: "MX", DUTCH: "NL",
  BELGIAN: "BE", SWISS: "CH", SWEDISH: "SE", NORWEGIAN: "NO",
  DANISH: "DK", FINNISH: "FI", IRISH: "IE", AUSTRIAN: "AT",
  PORTUGUESE: "PT", POLISH: "PL", CZECH: "CZ", HUNGARIAN: "HU",
  ROMANIAN: "RO", GREEK: "GR", TURKISH: "TR", ISRAELI: "IL",
  RUSSIAN: "RU", THAI: "TH", MALAYSIAN: "MY", FILIPINO: "PH",
  INDONESIAN: "ID", VIETNAMESE: "VN", SINGAPOREAN: "SG",
  COLOMBIAN: "CO", ARGENTINE: "AR", CHILEAN: "CL", PERUVIAN: "PE",
  NIGERIAN: "NG", KENYAN: "KE", EGYPTIAN: "EG",
  "NEW ZEALAND": "NZ", "SOUTH AFRICAN": "ZA", "HONG KONG": "HK",
  "UNITED STATES": "US",
}

/**
 * Fix the #1 MRZ OCR problem: `<` is read as `L`, `I`, or `K`.
 * In MRZ, a run of 3+ of these at the end of a line is always `<<<...`.
 * Between name parts, `LL` → `<<`.
 */
function fixAngleBrackets(line: string): string {
  // Trailing L/l/I/i/K/1 → <
  let result = line.replace(/[LlIiK1|]{3,}$/g, (m) => "<".repeat(m.length))
  // Interior runs of 2+ L between uppercase letters → <<
  result = result.replace(/([A-Z])(L{2,})([A-Z<])/g, (_, before, ls, after) => {
    return before + "<".repeat(ls.length) + after
  })
  // Single L between < and uppercase or at boundaries
  result = result.replace(/<L</g, "<<<")
  result = result.replace(/<L([A-Z])/g, "<<$1")
  result = result.replace(/([A-Z])L</g, "$1<<")
  return result
}

function normalizeMrzLine(raw: string): string {
  let cleaned = raw.replace(/\s/g, "").toUpperCase()
  // Replace obvious non-MRZ chars
  cleaned = cleaned.replace(/[|/\\[\]{}().,;:!?~`'"_\-#$%&*+=@^]/g, "<")
  // Fix L→< issue
  cleaned = fixAngleBrackets(cleaned)
  return cleaned
}

function convertDate(yymmdd: string): string {
  const yy = parseInt(yymmdd.slice(0, 2), 10)
  const mmNum = parseInt(yymmdd.slice(2, 4), 10)
  const ddNum = parseInt(yymmdd.slice(4, 6), 10)
  if (isNaN(yy) || isNaN(mmNum) || isNaN(ddNum)) return ""
  if (mmNum < 1 || mmNum > 12 || ddNum < 1 || ddNum > 31) return ""
  const year = yy > 50 ? 1900 + yy : 2000 + yy
  return `${year}-${String(mmNum).padStart(2, "0")}-${String(ddNum).padStart(2, "0")}`
}

function formatName(raw: string): string {
  return raw
    .split("<")
    .filter(Boolean)
    .map((w) => w.charAt(0) + w.slice(1).toLowerCase())
    .join(" ")
}

function mrzScore(line: string): number {
  if (line.length < 25) return 0
  let mrzChars = 0
  for (const c of line) {
    if (/[A-Z0-9<]/.test(c)) mrzChars++
  }
  const ratio = mrzChars / line.length
  const brackets = (line.match(/</g) || []).length
  return ratio * 0.7 + Math.min(brackets / 8, 0.3)
}

export function findMrzLines(text: string): [string, string] | null {
  const rawLines = text.split("\n").map((l) => l.trim()).filter((l) => l.length >= 15)

  // Strategy 1: look for lines starting with P
  for (let i = 0; i < rawLines.length - 1; i++) {
    const l1 = normalizeMrzLine(rawLines[i])
    if (l1.length < 28 || (l1[0] !== "P" && l1[1] !== "<")) continue
    const l2 = normalizeMrzLine(rawLines[i + 1])
    if (l2.length < 28) continue
    return [l1.slice(0, 44).padEnd(44, "<"), l2.slice(0, 44).padEnd(44, "<")]
  }

  // Strategy 2: highest scoring consecutive pair
  const scored = rawLines.map((raw) => {
    const norm = normalizeMrzLine(raw)
    return { norm, score: mrzScore(norm) }
  })
  let bestIdx = -1, bestScore = 0
  for (let i = 0; i < scored.length - 1; i++) {
    const s = scored[i].score + scored[i + 1].score
    if (s > bestScore && scored[i].norm.length >= 28 && scored[i + 1].norm.length >= 28) {
      bestScore = s; bestIdx = i
    }
  }
  if (bestIdx >= 0 && bestScore > 0.8) {
    return [
      scored[bestIdx].norm.slice(0, 44).padEnd(44, "<"),
      scored[bestIdx + 1].norm.slice(0, 44).padEnd(44, "<"),
    ]
  }

  // Strategy 3: find P< in joined text
  const allNorm = normalizeMrzLine(text.replace(/\n/g, " "))
  const pIdx = allNorm.lastIndexOf("P<")
  if (pIdx >= 0 && allNorm.length - pIdx >= 70) {
    const l1 = allNorm.slice(pIdx, pIdx + 44).padEnd(44, "<")
    const l2 = allNorm.slice(pIdx + 44, pIdx + 88).padEnd(44, "<")
    return [l1, l2]
  }

  return null
}

export function parseMrz(line1: string, line2: string): MrzData | null {
  try {
    let l1 = normalizeMrzLine(line1)
    let l2 = normalizeMrzLine(line2)

    // Line 1: names use letters. Fix digit→letter misreads.
    l1 = l1.replace(/0/g, "O").replace(/1(?=[A-Z<])/g, "I").replace(/5(?=[A-Z<])/g, "S")

    // Line 2: first 10 and date sections should be digits.
    const fixDigits = (s: string) => s.replace(/O/g, "0").replace(/I/g, "1").replace(/S/g, "5").replace(/B/g, "8")
    const l2Parts = [
      fixDigits(l2.slice(0, 10)),
      l2.slice(10, 13),                    // nationality (letters)
      fixDigits(l2.slice(13, 20)),          // dob + check
      l2.slice(20, 21),                     // sex
      fixDigits(l2.slice(21, 28)),          // expiry + check
      l2.slice(28),                         // personal number
    ]
    const l2Fixed = l2Parts.join("").padEnd(44, "<")

    l1 = l1.padEnd(44, "<")

    if (l1.length < 28 || l2Fixed.length < 28) return null

    const docType = l1.slice(0, 2).replace(/</g, "")
    const issuingRaw = l1.slice(2, 5).replace(/</g, "")
    const nameSection = l1.slice(5)
    const nameParts = nameSection.split("<<")
    const surname = formatName(nameParts[0] ?? "")
    const given = formatName(nameParts.slice(1).join("<<"))

    const passportNum = l2Fixed.slice(0, 9).replace(/</g, "")
    const nationalityRaw = l2Fixed.slice(10, 13).replace(/</g, "")
    const dobRaw = l2Fixed.slice(13, 19)
    const sexChar = l2Fixed[20]
    const expiryRaw = l2Fixed.slice(21, 27)

    const dob = convertDate(dobRaw)
    const expiry = convertDate(expiryRaw)
    const sex: "male" | "female" | null =
      sexChar === "M" ? "male" : sexChar === "F" ? "female" : null

    const issuing2 = COUNTRY_MAP[issuingRaw] ?? issuingRaw
    const nationality2 = COUNTRY_MAP[nationalityRaw] ?? nationalityRaw

    if (!passportNum || passportNum.length < 4) return null

    let confidence = 0.5
    if (surname.length > 1) confidence += 0.1
    if (given.length > 1) confidence += 0.1
    if (dob) confidence += 0.1
    if (expiry) confidence += 0.1
    if (passportNum.length >= 7) confidence += 0.1
    confidence = Math.min(confidence, 1)

    return {
      documentType: docType,
      issuingCountry: issuing2,
      surname,
      givenNames: given,
      passportNumber: passportNum,
      nationality: nationality2,
      dateOfBirth: dob,
      sex,
      expiryDate: expiry,
      issueDate: "",
      placeOfBirth: "",
      issuingAuthority: "",
      rawLine1: l1.slice(0, 44),
      rawLine2: l2Fixed.slice(0, 44),
      confidence: Math.round(confidence * 100) / 100,
    }
  } catch {
    return null
  }
}

const MONTH_MAP: Record<string, string> = {
  JAN: "01", FEB: "02", MAR: "03", APR: "04", MAY: "05", JUN: "06",
  JUL: "07", AUG: "08", SEP: "09", OCT: "10", NOV: "11", DEC: "12",
}

/**
 * Strip common OCR noise from a name value line.
 * Real example: ": CHAN Sl" → "CHAN", "a HO-YAN JANICE =z" → "HO-YAN JANICE"
 */
function cleanNameValue(raw: string): string {
  let s = raw
    .replace(/^[^A-Za-z]*/, "")
    .replace(/[=|£$%#@!~`^*{}[\]:;()]+/g, " ")
    .replace(/\s{2,}/g, " ")
    .trim()
  // Strip leading short noise (1-3 chars, any case) like "a ", "pe ", "f a ", "Ld "
  s = s.replace(/^(?:[A-Za-z]{1,2}\s+)+(?=[A-Z])/g, "")
  // Remove trailing 1-2 char fragments that are likely noise
  s = s.replace(/\s+[A-Za-z]{1,2}$/, "").trim()
  return s
}

function titleCase(name: string): string {
  return name.split(/\s+/)
    .filter(w => w.length > 0)
    .map(w =>
      w.split("-")
        .map(part => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
        .join("-")
    )
    .join(" ")
}

/**
 * Find all dates in a line, supporting:
 * - DD/MM/YYYY, DD.MM.YYYY, DD-MM-YYYY
 * - YYYY-MM-DD, YYYY/MM/DD
 * - DD MMM YYYY (e.g. "09 NOV 1993", "13 MAR 2029")
 */
function findAllDates(line: string): string[] {
  const dates: string[] = []
  // DD/MM/YYYY etc.
  for (const m of line.matchAll(/(\d{1,2})[./-](\d{2})[./-](\d{4})/g)) {
    dates.push(`${m[3]}-${m[2]}-${m[1].padStart(2, "0")}`)
  }
  // YYYY-MM-DD etc.
  for (const m of line.matchAll(/(\d{4})[./-](\d{2})[./-](\d{2})/g)) {
    dates.push(`${m[1]}-${m[2]}-${m[3]}`)
  }
  // DD MMM YYYY (e.g. "09 NOV 1993")
  const monthPattern = Object.keys(MONTH_MAP).join("|")
  const re = new RegExp(`(\\d{1,2})\\s+(${monthPattern})\\s+(\\d{4})`, "gi")
  for (const m of line.matchAll(re)) {
    const mm = MONTH_MAP[m[2].toUpperCase()]
    if (mm) dates.push(`${m[3]}-${mm}-${m[1].padStart(2, "0")}`)
  }
  return dates
}

/**
 * Extract passport fields from the printed/labeled text area of the passport.
 * This is often MORE reliable than MRZ because the printed text uses standard
 * fonts without the patterned security background.
 */
export function extractFromRawText(text: string): MrzData | null {
  const lines = text.split("\n").map((l) => l.trim()).filter(Boolean)
  const upper = text.toUpperCase()

  let surname = ""
  let givenNames = ""
  let passportNumber = ""
  let nationality = ""
  let dob = ""
  let expiry = ""
  let issueDate = ""
  let sex: "male" | "female" | null = null
  let placeOfBirth = ""
  let issuingAuthority = ""

  const NOISE = /^(PASSPORT|PASSEPORT|REISEPASS|URUWHENUA|BUNDESREPUBLIK|DEUTSCHLAND|REPUBLIC|FEDERAL|IDENTITY|DOCUMENT|TRAVEL|CARD|TYPE|CODE|KODE|KINGDOM|GOVERNMENT|IMMIGRATION|DEPARTMENT|AUTHORITY|ZEALAND|AUSTRALIA|MALAYSIA|INDONESIA|THAILAND|PHILIPPINES|SINGAPORE|SPECIAL|ADMINISTRATIVE|REGION|PEOPLE|REPUBLIQUE|FRANCAISE|EUROPEAN|UNION|STATES|UNITED|CANADA|JAPAN|NACIONAL|PASAPORTE|CERTIFICAT|NATIONALITY|NATIONALITE|STAATSANGEHORIGKEIT|SURNAME|GIVEN|MOMO|WHENUA|NZL|GBR|USA|AUS|CAN)$/i

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]
    const next = lines[i + 1] ?? ""
    const next2 = lines[i + 2] ?? ""
    const prev = lines[i - 1] ?? ""

    // ── Passport number ──
    if (/pass.{0,6}(nr|no|num)|document\s*no|num[eé]ro|tau\s*uruwhenua/i.test(line) && !passportNumber) {
      for (const candidate of [line, next, next2]) {
        // Match patterns like "LT313792", "AB1234567" — letters + digits
        const matches = candidate.match(/\b[A-Z]{1,3}\d{5,9}\b/gi) ?? []
        for (const m of matches) {
          if (!NOISE.test(m)) { passportNumber = m.toUpperCase(); break }
        }
        if (passportNumber) break
      }
    }

    // ── Surname ──
    const isSurnameLine = /\bsurname\b|nachname|\bnom\b|ingoa\s*wh/i.test(line)
      || (/\bfamily\s*name/i.test(line))
    if (isSurnameLine && !surname) {
      for (const candidate of [next, next2]) {
        const cleaned = cleanNameValue(candidate)
        if (cleaned.length >= 2 && cleaned.length <= 30
            && /^[A-Za-z\s''-]+$/.test(cleaned) && !NOISE.test(cleaned)) {
          surname = titleCase(cleaned)
          break
        }
      }
      // Also try same line (value after label)
      if (!surname) {
        const afterLabel = line.replace(/.*(?:surname|nachname|nom|ingoa\s*wh\S*)\s*/i, "")
        const cleaned = cleanNameValue(afterLabel)
        if (cleaned.length >= 2 && /^[A-Za-z\s''-]+$/.test(cleaned) && !NOISE.test(cleaned)) {
          surname = titleCase(cleaned)
        }
      }
    }

    // ── Given names ──
    const isGivenLine = /given.?name|vorname|pr[eé]nom|ingoa\s*ake/i.test(line)
      || (/\bingoa\b/i.test(line) && !/wh[aā]nau|wh\b/i.test(line))
    if (isGivenLine && !givenNames) {
      for (const candidate of [next, next2]) {
        const cleaned = cleanNameValue(candidate)
        if (cleaned.length >= 2 && cleaned.length <= 40
            && /^[A-Za-z\s''.-]+$/.test(cleaned)
            && !NOISE.test(cleaned)
            && !/surname|nachname|family/i.test(cleaned)) {
          givenNames = titleCase(cleaned)
          break
        }
      }
    }

    // ── Dates ──
    const labelContext = prev + " " + line
    const datesHere = findAllDates(line)
    const datesNext = findAllDates(next)
    const allDates = [...datesHere, ...datesNext]

    if (allDates.length > 0) {
      const isBirth = /birth|geburt|naissance|n[eé]e?|wh[aāi]nau|date of b/i.test(labelContext)
      const isExpiry = /expir|g[uü]ltig|valid|expiration|mutunga/i.test(labelContext)
      const isIssue = /issue|ausstell|d[eé]livr|timatanga|date of i/i.test(labelContext)

      if (isIssue && isExpiry && allDates.length >= 2) {
        // Both labels on same line (NZ format) — first = issue, second = expiry
        const issueFirst = /issue.*expir|timatanga.*mutunga/i.test(labelContext)
        if (issueFirst) {
          if (!issueDate) issueDate = allDates[0]
          if (!expiry) expiry = allDates[1]
        } else {
          if (!expiry) expiry = allDates[0]
          if (!issueDate) issueDate = allDates[1]
        }
      } else if (isBirth) {
        for (const d of allDates) { if (!dob) { dob = d; break } }
      } else if (isExpiry) {
        for (const d of allDates) { if (!expiry) { expiry = d; break } }
      } else if (isIssue) {
        for (const d of allDates) { if (!issueDate) { issueDate = d; break } }
      } else {
        for (const d of allDates) {
          if (!dob) { dob = d; continue }
          if (!expiry) { expiry = d; break }
        }
      }
    }

    // ── Sex ──
    // Labels: "Sex", "Geschlecht", "Ira" (NZ), "Tane-Wahine" (NZ)
    if (/geschlecht|\bsex\b|\bsexe\b|\bgender\b|\bira\b|tane.?wahine/i.test(line) && !sex) {
      const sexContext = line + " " + next
      if (/\bF\b/.test(sexContext) || /female|wahine|féminin/i.test(sexContext)) sex = "female"
      else if (/\bM\b/.test(sexContext) || /\bmale\b|tane|masculin/i.test(sexContext)) sex = "male"
    }

    // ── Place of Birth ──
    if (/place\s*of\s*birth|geburtsort|lieu\s*de\s*naissance|wahi\s*wh[aāi]nau/i.test(line) && !placeOfBirth) {
      for (const candidate of [next, next2]) {
        const cleaned = cleanNameValue(candidate)
        if (cleaned.length >= 2 && cleaned.length <= 40
            && /^[A-Za-z\s''.,-]+$/.test(cleaned)
            && !NOISE.test(cleaned)
            && !/place|birth|lieu|naissance|wahi|wh[aāi]nau|sex|date|expir/i.test(cleaned)) {
          placeOfBirth = titleCase(cleaned)
          break
        }
      }
    }

    // ── Issuing Authority ──
    if (/authorit|autorit[eé]|beh[oö]rde|te\s*mana\s*tuku|issuing/i.test(line) && !issuingAuthority) {
      for (const candidate of [next, next2]) {
        let cleaned = cleanNameValue(candidate)
        if (cleaned.length >= 2 && cleaned.length <= 40
            && !/authorit|autorit|beh[oö]rde|mana\s*tuku|issuing/i.test(cleaned)
            && !/passport|date|expir|birth|sex|name/i.test(cleaned)) {
          issuingAuthority = cleaned.toUpperCase()
          break
        }
      }
    }

    // ── Nationality ──
    if (/nationalit|staatsang|ciudadan|iwi\s*(whenua|tdtury)/i.test(line) && !nationality) {
      const combined = (line + " " + next).toUpperCase()
      if (/NEW\s*ZEALAND|AOTEAROA/i.test(combined)) nationality = "NZ"
      else {
        for (const [word, code] of Object.entries(NATIONALITY_WORDS)) {
          if (combined.includes(word)) { nationality = code; break }
        }
      }
      if (!nationality) {
        const codeMatch = combined.match(/\b([A-Z]{2,3})\s*$/i)
        if (codeMatch) {
          const raw = codeMatch[1].toUpperCase()
          if (!NOISE.test(raw)) nationality = COUNTRY_MAP[raw] ?? raw
        }
      }
    }
  }

  // Scan full text for nationality
  if (!nationality) {
    if (/NEW\s*ZEALAND|AOTEAROA/i.test(upper)) nationality = "NZ"
    else if (/HONG\s*KONG/i.test(upper)) nationality = "HK"
    else {
      for (const [word, code] of Object.entries(NATIONALITY_WORDS)) {
        if (upper.includes(word)) { nationality = code; break }
      }
    }
  }

  // Last resort for passport number: scan for letter+digit patterns
  if (!passportNumber) {
    for (const line of lines) {
      if (/passport|surname|name|birth|expir|sex|nation|type|code|authority|place/i.test(line)) continue
      const match = line.match(/\b[A-Z]{1,3}\d{5,9}\b/i)
      if (match && !NOISE.test(match[0])) {
        passportNumber = match[0].toUpperCase()
        break
      }
    }
  }

  if (!surname && !givenNames && !passportNumber && !dob) return null

  let confidence = 0.3
  if (surname) confidence += 0.15
  if (givenNames) confidence += 0.15
  if (passportNumber) confidence += 0.15
  if (dob) confidence += 0.1
  if (expiry) confidence += 0.1
  if (sex) confidence += 0.05
  confidence = Math.min(confidence, 1)

  return {
    documentType: "P",
    issuingCountry: COUNTRY_MAP[nationality] ?? nationality,
    surname,
    givenNames,
    passportNumber,
    nationality: COUNTRY_MAP[nationality] ?? nationality,
    dateOfBirth: dob,
    sex,
    expiryDate: expiry,
    issueDate,
    placeOfBirth,
    issuingAuthority,
    rawLine1: "",
    rawLine2: "",
    confidence: Math.round(confidence * 100) / 100,
  }
}
