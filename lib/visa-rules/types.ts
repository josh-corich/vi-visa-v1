export type VisaType = "e-visa" | "visa-on-arrival" | "visa-exemption" | "embassy-visa"

export type EntryType = "single" | "multiple"

export interface VisaOption {
  visaType: VisaType
  entryType: EntryType
  maxStayDays: number
  governmentFee: number
  processingDays: string
  description: string
  requirements: string[]
  officialPortalUrl: string
}

export interface CountryRule {
  countryCode: string
  countryName: string
  exemptionDays: number | null
  visaOptions: VisaOption[]
  notes: string[]
}

export interface EligibilityResult {
  eligible: boolean
  nationality: string
  destination: string
  purpose: string
  stayDuration: number
  recommendedVisa: VisaOption | null
  allOptions: VisaOption[]
  warnings: string[]
  notes: string[]
  documentsRequired: DocumentItem[]
}

export interface DocumentItem {
  name: string
  description: string
  required: boolean
  validationRules: ValidationRule[]
  commonMistakes: string[]
}

export interface ValidationRule {
  field: string
  rule: string
  message: string
}

export interface CountryConfig {
  code: string
  name: string
  flag: string
  available: boolean
  slug: string
  currency: string
  rules: CountryRule[]
  portsOfEntry: PortOfEntry[]
  faqs: { question: string; answer: string }[]
}

export interface PortOfEntry {
  name: string
  type: "airport" | "land" | "sea"
  city: string
  supportsVisaOnArrival: boolean
  supportsEVisa: boolean
}
