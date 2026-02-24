export interface SubmissionPayload {
  nationality?: string
  passportCountry?: string
  travelDateFrom?: string
  travelDateTo?: string
  stayDays?: number
  entryType?: "single" | "multiple"
  portOfEntry?: string
  fullName?: string
  sex?: "male" | "female"
  dateOfBirth?: string
  placeOfBirth?: string
  passportNumber?: string
  passportExpiry?: string
  passportIssueDate?: string
  issuingAuthority?: string
  permanentAddress?: string
  email?: string
  phone?: string
  purposeOfEntry?: string
  intendedAddressVietnam?: string
  hostingName?: string
  hostingAddress?: string
}

export interface MappedFormOutput {
  formType: string
  formVersion: string
  fields: Record<string, string | number | undefined>
  metadata: { countrySlug: string; visaTypeSlug: string | null; generatedAt: string }
}

export function mapToVietnamForm(
  payload: SubmissionPayload,
  visaTypeSlug: string | null = null
): MappedFormOutput {
  return {
    formType: "vietnam_na1",
    formVersion: "1.0",
    fields: {
      full_name: payload.fullName?.toUpperCase(),
      sex: payload.sex,
      date_of_birth: payload.dateOfBirth,
      place_of_birth: payload.placeOfBirth,
      nationality: payload.nationality ?? payload.passportCountry,
      passport_number: payload.passportNumber,
      passport_expiry: payload.passportExpiry,
      passport_issue_date: payload.passportIssueDate,
      issuing_authority: payload.issuingAuthority ?? payload.passportCountry,
      permanent_address: payload.permanentAddress,
      email: payload.email,
      phone: payload.phone,
      intended_date_of_entry: payload.travelDateFrom,
      intended_date_of_exit: payload.travelDateTo,
      length_of_stay_days: payload.stayDays,
      purpose_of_entry: payload.purposeOfEntry ?? "tourism",
      intended_address_in_vietnam: payload.intendedAddressVietnam,
      hosting_name: payload.hostingName,
      hosting_address: payload.hostingAddress,
      entry_type: payload.entryType,
      port_of_entry: payload.portOfEntry,
    },
    metadata: {
      countrySlug: "vietnam",
      visaTypeSlug,
      generatedAt: new Date().toISOString(),
    },
  }
}
