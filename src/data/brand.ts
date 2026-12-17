export const BRAND_INFO = {
  name: 'SANVI INFRA PROJECTS',
  shortName: 'SANVI',
  tagline: 'Building Trust. Creating Landmarks. Securing Your Future.',
  phoneDisplay: '9440225321',
  phoneFormatted: '+91 94402 25321',
  telHref: 'tel:+919440225321',
  whatsappNumber: '919440225321',
  location: 'Hyderabad, Telangana, India',
  sectorSummary:
    'Residential and Commercial Properties, Open Plots, Land and Property Development.',
  mapQuery: 'Hyderabad, Telangana, India',
  mapEmbedUrl:
    'https://www.google.com/maps?q=Hyderabad,+Telangana,+India&output=embed',
  mapDirectionsUrl:
    'https://www.google.com/maps/search/?api=1&query=Hyderabad,+Telangana,+India',
} as const

export function buildWhatsAppUrl(customMessage?: string): string {
  const defaultMsg =
    'Hello SANVI INFRA PROJECTS, I would like to enquire about your real estate projects and available properties in Hyderabad.'
  const text = encodeURIComponent(customMessage || defaultMsg)
  return `https://wa.me/${BRAND_INFO.whatsappNumber}?text=${text}`
}

export const REGULATORY_STANDARDS = [
  {
    code: 'HMDA' as const,
    title: 'HMDA Approved Standards',
    subtitle: 'Hyderabad Metropolitan Development Authority',
    description:
      'Projects aligned with HMDA master-plan zoning, wide internal road networks, drainage, and statutory layout norms within the Hyderabad metropolitan region.',
  },
  {
    code: 'DTCP' as const,
    title: 'DTCP Approved Standards',
    subtitle: 'Directorate of Town and Country Planning',
    description:
      'Layouts structured under DTCP planning regulations for clear residential and open-plot development across emerging Telangana growth corridors.',
  },
  {
    code: 'RERA' as const,
    title: 'RERA Approved Compliance',
    subtitle: 'Real Estate Regulatory Authority',
    description:
      'Committed to transparent project disclosures, documented milestones, and buyer protection under Telangana RERA compliance frameworks.',
  },
] as const

export const WHY_CHOOSE_PILLARS = [
  {
    number: '01',
    title: 'Uncompromising Legal Clarity',
    description:
      'Every acquisition begins with clear title verification, documented chain-of-ownership checks, and regulatory due diligence before presentation.',
  },
  {
    number: '02',
    title: 'Strategic Hyderabad Corridors',
    description:
      'Focus on high-conviction residential, open-plot, and commercial land opportunities connected to Hyderabad’s infrastructure and growth spines.',
  },
  {
    number: '03',
    title: 'Architectural & Layout Discipline',
    description:
      'Thoughtful road hierarchies, underground utilities planning, avenue landscaping, and long-term asset livability rather than short-term land subdivision.',
  },
  {
    number: '04',
    title: 'Direct Promoter Accountability',
    description:
      'Personal consultation from site visit through registration, ensuring transparent pricing discussions and responsive after-sales support.',
  },
] as const

export const COMPANY_VALUES = [
  {
    title: 'Trust Above All',
    description:
      'We earn lifelong client relationships by sharing verified documentation openly and never overstating approvals or timelines.',
  },
  {
    title: 'Enduring Landmarks',
    description:
      'Whether an open-plot layout or a commercial asset, every square yard is planned to appreciate in utility, aesthetics, and dignity.',
  },
  {
    title: 'Stewardship of Capital',
    description:
      'Real estate is often a family’s most consequential asset. We treat every buyer’s investment with institutional rigor and personal care.',
  },
  {
    title: 'Transparent Governance',
    description:
      'Approval badges, layout specs, and pricing terms are communicated strictly per verified records without hidden clauses.',
  },
] as const
