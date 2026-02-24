import type {
  CountryConfig,
  CountryRule,
  DocumentItem,
  PortOfEntry,
} from "./types"

// Countries exempt from Vietnam visa requirements (with days)
const VISA_EXEMPT_COUNTRIES: Record<string, number> = {
  // 45-day exemption
  DE: 45, GB: 45, FR: 45, IT: 45, ES: 45, JP: 45, KR: 45, DK: 45,
  SE: 45, NO: 45, FI: 45, RU: 45, BY: 45,
  // 30-day exemption
  TH: 30, MY: 30, ID: 30, SG: 30, PH: 30, LA: 30, KH: 30, MM: 30, BN: 30,
  // 21-day exemption
  CL: 21, PA: 21,
  // 14-day exemption
  BN: 14,
  // 90-day exemption
  // (None currently for tourist)
}

// E-visa eligible countries (most countries are eligible as of 2023 expansion)
const E_VISA_ELIGIBLE: string[] = [
  "US", "GB", "CA", "AU", "DE", "FR", "IT", "ES", "JP", "KR", "CN", "IN",
  "BR", "MX", "AR", "ZA", "NZ", "NL", "BE", "AT", "CH", "PT", "SE", "NO",
  "DK", "FI", "PL", "CZ", "HU", "RO", "BG", "HR", "IE", "GR", "TR", "IL",
  "AE", "SA", "QA", "KW", "OM", "BH", "EG", "NG", "KE", "GH", "TZ",
  "PH", "TH", "MY", "ID", "SG", "MM", "KH", "LA", "BD", "PK", "LK",
  "NP", "RU", "UA", "KZ", "UZ", "GE", "AM", "AZ", "CL", "CO", "PE",
  "EC", "VE", "BO", "PY", "UY", "DO", "CU", "JM", "TT", "PA", "CR",
  "GT", "HN", "SV", "NI"
]

const VIETNAM_PORTS: PortOfEntry[] = [
  { name: "Noi Bai International Airport", type: "airport", city: "Hanoi", supportsVisaOnArrival: true, supportsEVisa: true },
  { name: "Tan Son Nhat International Airport", type: "airport", city: "Ho Chi Minh City", supportsVisaOnArrival: true, supportsEVisa: true },
  { name: "Da Nang International Airport", type: "airport", city: "Da Nang", supportsVisaOnArrival: true, supportsEVisa: true },
  { name: "Cam Ranh International Airport", type: "airport", city: "Nha Trang", supportsVisaOnArrival: false, supportsEVisa: true },
  { name: "Phu Bai International Airport", type: "airport", city: "Hue", supportsVisaOnArrival: false, supportsEVisa: true },
  { name: "Cat Bi International Airport", type: "airport", city: "Hai Phong", supportsVisaOnArrival: false, supportsEVisa: true },
  { name: "Phu Quoc International Airport", type: "airport", city: "Phu Quoc", supportsVisaOnArrival: false, supportsEVisa: true },
  { name: "Mong Cai Border Gate", type: "land", city: "Quang Ninh", supportsVisaOnArrival: false, supportsEVisa: true },
  { name: "Lao Bao Border Gate", type: "land", city: "Quang Tri", supportsVisaOnArrival: false, supportsEVisa: true },
  { name: "Ha Tien Border Gate", type: "land", city: "Kien Giang", supportsVisaOnArrival: false, supportsEVisa: true },
]

export function getVietnamDocuments(visaType: string): DocumentItem[] {
  const baseDocuments: DocumentItem[] = [
    {
      name: "Valid Passport",
      description: "Original passport with at least 6 months validity from entry date and at least 2 blank pages.",
      required: true,
      validationRules: [
        { field: "passportExpiry", rule: "min_months:6", message: "Passport must be valid for at least 6 months from your intended entry date." },
        { field: "passportPages", rule: "min:2", message: "Passport must have at least 2 blank visa pages." },
      ],
      commonMistakes: [
        "Passport expires within 6 months of travel date",
        "No blank pages available for visa stamp",
        "Passport is damaged or has water stains",
      ],
    },
    {
      name: "Passport Photo",
      description: "One passport-sized photo (4x6cm) with white background, taken within the last 6 months.",
      required: true,
      validationRules: [
        { field: "photoSize", rule: "dimensions:4x6cm", message: "Photo must be 4x6cm (approximately 2x2.5 inches)." },
        { field: "photoBackground", rule: "color:white", message: "Photo background must be plain white." },
      ],
      commonMistakes: [
        "Photo is too old (more than 6 months)",
        "Background is not white or has shadows",
        "Wearing glasses or hat in photo",
        "Photo is blurry or low resolution",
      ],
    },
  ]

  if (visaType === "e-visa") {
    return [
      ...baseDocuments,
      {
        name: "E-Visa Application",
        description: "Completed online at the official Vietnam e-visa portal. Requires digital upload of passport photo and portrait photo.",
        required: true,
        validationRules: [
          { field: "email", rule: "valid_email", message: "A valid email address is required for e-visa confirmation." },
        ],
        commonMistakes: [
          "Entering wrong passport number",
          "Name not matching passport exactly (including middle names)",
          "Wrong entry/exit port selected",
          "Uploading incorrect photo format (must be JPG, max 2MB)",
        ],
      },
      {
        name: "Travel Itinerary",
        description: "Planned entry/exit dates and accommodation address in Vietnam.",
        required: true,
        validationRules: [],
        commonMistakes: [
          "Dates extending beyond the 90-day e-visa validity",
          "Missing accommodation address for first night",
        ],
      },
    ]
  }

  if (visaType === "visa-on-arrival") {
    return [
      ...baseDocuments,
      {
        name: "Visa Approval Letter",
        description: "Pre-approved letter from Vietnam Immigration Department. Must be obtained before travel through an authorized agency.",
        required: true,
        validationRules: [],
        commonMistakes: [
          "Not obtaining approval letter before departure",
          "Name on approval letter not matching passport",
          "Approval letter expired before arrival date",
        ],
      },
      {
        name: "Entry/Exit Form (NA1)",
        description: "Vietnam immigration arrival/departure form. Available at the airport or can be filled out in advance.",
        required: true,
        validationRules: [],
        commonMistakes: [
          "Not filling out form before reaching immigration counter",
          "Missing information on the form",
        ],
      },
      {
        name: "Stamping Fee (Cash USD)",
        description: "USD $25 for single entry or $50 for multiple entry. Must be paid in clean, undamaged US dollar bills at the VOA counter.",
        required: true,
        validationRules: [],
        commonMistakes: [
          "Not having exact USD cash (ATMs not available before immigration)",
          "Bringing damaged or old USD bills",
        ],
      },
    ]
  }

  return baseDocuments
}

export function getVietnamRulesForNationality(countryCode: string): CountryRule {
  const exemptionDays = VISA_EXEMPT_COUNTRIES[countryCode] || null
  const eVisaEligible = E_VISA_ELIGIBLE.includes(countryCode)

  const visaOptions = []

  // Add visa exemption if applicable
  if (exemptionDays) {
    visaOptions.push({
      visaType: "visa-exemption" as const,
      entryType: "single" as const,
      maxStayDays: exemptionDays,
      governmentFee: 0,
      processingDays: "N/A",
      description: `${exemptionDays}-day visa exemption for your nationality. No visa required for stays up to ${exemptionDays} days.`,
      requirements: ["Valid passport (6+ months)", "Proof of onward travel"],
      officialPortalUrl: "https://evisa.gov.vn",
    })
  }

  // Add e-visa option
  if (eVisaEligible) {
    visaOptions.push({
      visaType: "e-visa" as const,
      entryType: "single" as const,
      maxStayDays: 90,
      governmentFee: 25,
      processingDays: "3 business days",
      description: "Electronic visa applied online through the official Vietnam Immigration portal. Valid for 90 days, single entry.",
      requirements: [
        "Valid passport (6+ months)",
        "Digital passport photo",
        "Digital portrait photo (4x6cm, white background)",
        "Email address",
        "Payment card (Visa/Mastercard)",
      ],
      officialPortalUrl: "https://evisa.gov.vn",
    })

    visaOptions.push({
      visaType: "e-visa" as const,
      entryType: "multiple" as const,
      maxStayDays: 90,
      governmentFee: 50,
      processingDays: "3 business days",
      description: "Multiple entry e-visa for 90 days. Allows multiple entries within the validity period.",
      requirements: [
        "Valid passport (6+ months)",
        "Digital passport photo",
        "Digital portrait photo (4x6cm, white background)",
        "Email address",
        "Payment card (Visa/Mastercard)",
      ],
      officialPortalUrl: "https://evisa.gov.vn",
    })
  }

  // Add VOA option (available at major airports)
  visaOptions.push({
    visaType: "visa-on-arrival" as const,
    entryType: "single" as const,
    maxStayDays: 30,
    governmentFee: 25,
    processingDays: "Instant (at airport)",
    description: "Visa stamped on arrival at major international airports. Requires pre-approved invitation letter.",
    requirements: [
      "Valid passport (6+ months)",
      "Pre-approval letter",
      "2 passport photos (4x6cm)",
      "Entry/Exit form (NA1)",
      "Stamping fee in USD cash",
    ],
    officialPortalUrl: "https://evisa.gov.vn",
  })

  return {
    countryCode,
    countryName: "",
    exemptionDays,
    visaOptions,
    notes: [
      "All visa regulations are subject to change. Always verify with official government sources before applying.",
      "Visa exemption requires proof of onward travel (return or onward ticket).",
      "E-visa processing typically takes 3 business days but can take longer during peak periods.",
      "Visa on arrival is only available at select international airports, not at land borders.",
    ],
  }
}

export const vietnamConfig: CountryConfig = {
  code: "VN",
  name: "Vietnam",
  flag: "VN",
  available: true,
  slug: "vietnam",
  currency: "VND",
  rules: [],
  portsOfEntry: VIETNAM_PORTS,
  faqs: [
    {
      question: "Do I need a visa to visit Vietnam?",
      answer: "It depends on your nationality. Citizens from 25 countries enjoy visa exemption for 14-45 days. Most other nationalities can apply for an e-visa online. Our AI assistant can check your specific eligibility in seconds.",
    },
    {
      question: "How much does a Vietnam visa cost?",
      answer: "The government e-visa fee is $25 USD for single entry and $50 USD for multiple entry. Visa on arrival stamping fee is $25 USD (single) or $50 USD (multiple). Visa exemption is free. VisaPath charges a flat $14 guidance fee on top of government fees.",
    },
    {
      question: "How long can I stay in Vietnam?",
      answer: "With a visa exemption, you can stay 14-45 days depending on nationality. The e-visa allows up to 90 days. Visa on arrival typically allows 30 days. Extensions may be possible through local immigration offices.",
    },
    {
      question: "Can I extend my Vietnam visa?",
      answer: "Yes, visa extensions are generally possible through local immigration offices in major cities. However, they are not guaranteed and typically require a processing fee. It's recommended to apply for the correct duration from the start.",
    },
    {
      question: "What if I arrive at a land border?",
      answer: "Visa on arrival is NOT available at land borders — only at select international airports. If entering by land, you must have either a visa exemption or an e-visa arranged in advance.",
    },
    {
      question: "Is the Vietnam e-visa reliable?",
      answer: "Yes. The e-visa system was expanded in August 2023 to cover citizens from all countries. As of November 2024, the official portal operates at evisa.gov.vn (and thithucdientu.gov.vn). Processing typically takes 3 business days.",
    },
  ],
}
