export type PropertyCategory =
  | 'Residential Plots'
  | 'Commercial Properties'
  | 'Open Plots'
  | 'Residential Projects'

export type ApprovalAuthority = 'HMDA' | 'DTCP' | 'RERA'

export type ApprovalVerificationStatus =
  | 'Verified Approved'
  | 'Verification Pending'

export interface Property {
  id: string
  slug: string
  name: string
  category: PropertyCategory
  location: string
  corridor: string
  priceLabel: string
  sizeLabel: string
  availablePlotSizes: string[]
  approvalStatus: ApprovalVerificationStatus
  verifiedApprovals: ApprovalAuthority[]
  approvalNote: string
  isDemo: boolean
  shortSummary: string
  description: string
  highlights: string[]
  images: {
    url: string
    alt: string
    caption: string
  }[]
}

export interface EnquiryPayload {
  name: string
  phone: string
  email?: string
  propertyId?: string
  propertyName?: string
  interestType: string
  message: string
}

export interface Testimonial {
  id: string
  clientName: string
  location: string
  projectName: string
  quote: string
  verified: boolean
}
