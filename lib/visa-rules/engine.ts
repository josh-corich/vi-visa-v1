import type { EligibilityResult, VisaOption } from "./types"
import {
  getVietnamRulesForNationality,
  getVietnamDocuments,
} from "./vietnam"

export interface EligibilityInput {
  nationality: string // ISO country code
  destination: string // country slug (e.g., "vietnam")
  purpose: string // "tourism", "business", "transit"
  stayDuration: number // days
  entryType: "single" | "multiple"
  portOfEntry?: string
}

export function checkEligibility(input: EligibilityInput): EligibilityResult {
  const { nationality, destination, purpose, stayDuration, entryType } = input

  if (destination !== "vietnam") {
    return {
      eligible: false,
      nationality,
      destination,
      purpose,
      stayDuration,
      recommendedVisa: null,
      allOptions: [],
      warnings: [`${destination} is not yet supported. Currently only Vietnam is available.`],
      notes: [],
      documentsRequired: [],
    }
  }

  if (purpose !== "tourism") {
    return {
      eligible: false,
      nationality,
      destination,
      purpose,
      stayDuration,
      recommendedVisa: null,
      allOptions: [],
      warnings: [
        "VisaPath currently only supports tourist visa guidance. For business, work, or study visas, please consult an immigration attorney or the Vietnamese embassy in your country.",
      ],
      notes: [],
      documentsRequired: [],
    }
  }

  const rules = getVietnamRulesForNationality(nationality)
  const warnings: string[] = []
  const applicableOptions: VisaOption[] = []

  // Filter options by stay duration and entry type
  for (const option of rules.visaOptions) {
    if (option.maxStayDays >= stayDuration) {
      if (entryType === "multiple" && option.entryType === "single") {
        continue // skip single-entry options when multiple is needed
      }
      applicableOptions.push(option)
    }
  }

  // If no options match, still show all options with warnings
  if (applicableOptions.length === 0) {
    warnings.push(
      `No standard visa option supports a ${stayDuration}-day stay with ${entryType} entry. The maximum single-stay duration for Vietnam tourist visas is typically 90 days. Consider splitting your trip or applying for a visa extension in-country.`
    )
    return {
      eligible: false,
      nationality,
      destination,
      purpose,
      stayDuration,
      recommendedVisa: null,
      allOptions: rules.visaOptions,
      warnings,
      notes: rules.notes,
      documentsRequired: [],
    }
  }

  // Sort by preference: exemption > e-visa > VOA > embassy
  const priorityOrder: Record<string, number> = {
    "visa-exemption": 0,
    "e-visa": 1,
    "visa-on-arrival": 2,
    "embassy-visa": 3,
  }

  applicableOptions.sort(
    (a, b) => priorityOrder[a.visaType] - priorityOrder[b.visaType]
  )

  const recommended = applicableOptions[0]

  // Generate warnings
  if (recommended.visaType === "visa-exemption" && stayDuration > (recommended.maxStayDays - 5)) {
    warnings.push(
      `Your stay of ${stayDuration} days is very close to the ${recommended.maxStayDays}-day visa exemption limit. Consider applying for an e-visa for flexibility in case of delays.`
    )
  }

  if (input.portOfEntry) {
    if (
      recommended.visaType === "visa-on-arrival" &&
      input.portOfEntry.includes("Border")
    ) {
      warnings.push(
        "Visa on arrival is NOT available at land border crossings. You must use an e-visa or visa exemption for land border entry."
      )
    }
  }

  if (stayDuration > 30) {
    warnings.push(
      "For stays over 30 days, we strongly recommend the e-visa (90-day validity) rather than visa on arrival (30-day limit)."
    )
  }

  const documents = getVietnamDocuments(recommended.visaType)

  return {
    eligible: true,
    nationality,
    destination,
    purpose,
    stayDuration,
    recommendedVisa: recommended,
    allOptions: applicableOptions,
    warnings,
    notes: rules.notes,
    documentsRequired: documents,
  }
}

// Country name lookup for common nationalities
export const COUNTRY_OPTIONS = [
  { code: "US", name: "United States" },
  { code: "GB", name: "United Kingdom" },
  { code: "CA", name: "Canada" },
  { code: "AU", name: "Australia" },
  { code: "DE", name: "Germany" },
  { code: "FR", name: "France" },
  { code: "IT", name: "Italy" },
  { code: "ES", name: "Spain" },
  { code: "JP", name: "Japan" },
  { code: "KR", name: "South Korea" },
  { code: "CN", name: "China" },
  { code: "IN", name: "India" },
  { code: "BR", name: "Brazil" },
  { code: "MX", name: "Mexico" },
  { code: "NZ", name: "New Zealand" },
  { code: "NL", name: "Netherlands" },
  { code: "BE", name: "Belgium" },
  { code: "CH", name: "Switzerland" },
  { code: "SE", name: "Sweden" },
  { code: "NO", name: "Norway" },
  { code: "DK", name: "Denmark" },
  { code: "FI", name: "Finland" },
  { code: "IE", name: "Ireland" },
  { code: "AT", name: "Austria" },
  { code: "PT", name: "Portugal" },
  { code: "PL", name: "Poland" },
  { code: "CZ", name: "Czech Republic" },
  { code: "HU", name: "Hungary" },
  { code: "RO", name: "Romania" },
  { code: "GR", name: "Greece" },
  { code: "TR", name: "Turkey" },
  { code: "IL", name: "Israel" },
  { code: "AE", name: "United Arab Emirates" },
  { code: "SA", name: "Saudi Arabia" },
  { code: "RU", name: "Russia" },
  { code: "UA", name: "Ukraine" },
  { code: "TH", name: "Thailand" },
  { code: "MY", name: "Malaysia" },
  { code: "SG", name: "Singapore" },
  { code: "PH", name: "Philippines" },
  { code: "ID", name: "Indonesia" },
  { code: "ZA", name: "South Africa" },
  { code: "NG", name: "Nigeria" },
  { code: "KE", name: "Kenya" },
  { code: "EG", name: "Egypt" },
  { code: "AR", name: "Argentina" },
  { code: "CO", name: "Colombia" },
  { code: "CL", name: "Chile" },
  { code: "PE", name: "Peru" },
]
