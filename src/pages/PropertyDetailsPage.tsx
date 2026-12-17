import {
  ArrowLeft,
  Box,
  CheckCircle2,
  Clock,
  Info,
  MapPin,
  Maximize2,
  MessageCircle,
  Phone,
  ShieldCheck,
  Tag,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { PageTransition } from '../components/common/PageTransition'
import { SEO } from '../components/common/SEO'
import { EnquiryForm } from '../components/enquiry/EnquiryForm'
import { BRAND_INFO, buildWhatsAppUrl } from '../data/brand'
import { fetchPropertyBySlug } from '../lib/supabase'
import type { Property } from '../types/property'

export function PropertyDetailsPage() {
  const { slug } = useParams<{ slug: string }>()
  const [property, setProperty] = useState<Property | null>(null)
  const [loadedSlug, setLoadedSlug] = useState<string | undefined>(undefined)
  const [activeImageState, setActiveImageState] = useState<{
    slug: string | undefined
    index: number
  }>({ slug: undefined, index: 0 })

  const loading = loadedSlug !== slug
  const activeImageIndex =
    activeImageState.slug === slug ? activeImageState.index : 0

  useEffect(() => {
    let active = true

    async function loadProperty() {
      if (!slug) {
        setProperty(null)
        setLoadedSlug(slug)
        return
      }
      const match = await fetchPropertyBySlug(slug)
      if (!active) return
      setProperty(match)
      setLoadedSlug(slug)
    }

    loadProperty()
    return () => {
      active = false
    }
  }, [slug])

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F8F5EF] pt-32 pb-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="h-10 w-48 animate-pulse rounded bg-black/10" />
          <div className="h-[460px] animate-pulse rounded bg-black/10" />
        </div>
      </div>
    )
  }

  if (!property) {
    return (
      <PageTransition>
        <SEO
          title="Property Not Found | SANVI INFRA PROJECTS"
          description="The requested property listing could not be located."
        />
        <section className="flex min-h-[75vh] items-center justify-center bg-[#F8F5EF] px-4 pt-24">
          <div className="max-w-md rounded-sm border border-[#0B0B0C]/15 bg-white p-10 text-center">
            <h1 className="font-serif text-3xl font-medium text-[#0B0B0C]">
              Property Not Found
            </h1>
            <p className="mt-3 text-sm text-[#5C5852]">
              The listing you requested may have been updated or moved. Explore
              our available verticals or contact us at {BRAND_INFO.phoneDisplay}.
            </p>
            <Link
              to="/properties"
              className="mt-6 inline-flex items-center gap-2 rounded-sm bg-[#0B0B0C] px-6 py-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#F8F5EF]"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Properties
            </Link>
          </div>
        </section>
      </PageTransition>
    )
  }

  const activeImage = property.images[activeImageIndex] ?? property.images[0]
  const hasVerifiedApprovals =
    property.approvalStatus === 'Verified Approved' &&
    property.verifiedApprovals.length > 0

  return (
    <PageTransition>
      <SEO
        title={`${property.name} | SANVI INFRA PROJECTS`}
        description={property.shortSummary}
      />

      {/* Dark Title Band */}
      <section className="bg-[#0B0B0C] pb-12 pt-32 text-[#F8F5EF]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Link
            to="/properties"
            className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#C8A97E] transition hover:text-[#DFC7A4]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Properties</span>
          </Link>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <span className="rounded-sm bg-[#C8A97E] px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#0B0B0C]">
              {property.category}
            </span>
            {property.isDemo && (
              <span className="rounded-sm border border-[#DFC7A4]/50 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#DFC7A4]">
                Demo Showcase Content
              </span>
            )}
          </div>

          <h1 className="mt-4 font-serif text-3xl font-medium text-[#F8F5EF] sm:text-5xl">
            {property.name}
          </h1>

          <div className="mt-4 flex flex-wrap items-center gap-6 text-sm text-[#A59E94]">
            <span className="inline-flex items-center gap-2">
              <MapPin className="h-4 w-4 text-[#C8A97E]" />
              {property.location}
            </span>
            <span className="inline-flex items-center gap-2 text-[#DFC7A4]">
              <Tag className="h-4 w-4 text-[#C8A97E]" />
              {property.priceLabel}
            </span>
          </div>

          {(property.slug === 'bypass-kalvakuthi' ||
            property.slug === 'manneguda') && (
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                to={`/projects-3d/${property.slug}?animate=land`}
                className="inline-flex items-center gap-2 rounded-full bg-[#C8A97E] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#0B0B0C] transition hover:bg-[#DFC7A4]"
              >
                <Box className="h-3.5 w-3.5" />
                <span>Open Interactive 3D Masterplan</span>
              </Link>
              <Link
                to={`/projects/${property.slug}`}
                className="inline-flex items-center gap-2 rounded-full border border-[#C8A97E]/45 px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#DFC7A4] transition hover:bg-[#C8A97E]/15"
              >
                <span>Project Presentation</span>
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* Main Content */}
      <section className="bg-[#F8F5EF] py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {property.isDemo && (
            <div className="mb-8 flex items-start gap-3 rounded-sm border border-[#C8A97E]/45 bg-[#EFEAE0] p-4 text-xs leading-relaxed text-[#151515] sm:text-sm">
              <Info className="mt-0.5 h-5 w-5 shrink-0 text-[#9B7B52]" />
              <p>
                <strong className="font-semibold">Demo Showcase Entry:</strong>{' '}
                Specifications shown below illustrate our property presentation
                format. No unverified HMDA, DTCP, or RERA badges are attached.
                Please enquire below or call{' '}
                <a
                  href={BRAND_INFO.telHref}
                  className="font-semibold underline"
                >
                  {BRAND_INFO.phoneDisplay}
                </a>{' '}
                for verified active project details.
              </p>
            </div>
          )}

          <div className="grid gap-10 lg:grid-cols-12">
            {/* Left Column: Gallery & Details */}
            <div className="space-y-10 lg:col-span-7">
              {/* Image Gallery */}
              <div>
                <div className="relative aspect-[16/10] overflow-hidden rounded-sm border border-[#0B0B0C]/10 bg-[#141416] shadow-md">
                  <img
                    src={activeImage.url}
                    alt={activeImage.alt}
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent px-5 py-4 text-xs text-[#F8F5EF]">
                    {activeImage.caption}
                  </div>
                </div>

                {property.images.length > 1 && (
                  <div className="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-4">
                    {property.images.map((img, idx) => (
                      <button
                        key={img.url + idx}
                        type="button"
                        onClick={() => setActiveImageState({ slug, index: idx })}
                        aria-label={`View gallery image ${idx + 1}: ${img.caption}`}
                        className={`overflow-hidden rounded-sm border-2 transition ${
                          idx === activeImageIndex
                            ? 'border-[#C8A97E]'
                            : 'border-transparent opacity-70 hover:opacity-100'
                        }`}
                      >
                        <img
                          src={img.url}
                          alt={img.alt}
                          className="aspect-[16/10] w-full object-cover"
                        />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Description */}
              <div className="rounded-sm border border-[#0B0B0C]/10 bg-white p-7 sm:p-8">
                <h2 className="font-serif text-2xl font-medium text-[#0B0B0C] sm:text-3xl">
                  Property Overview
                </h2>
                <p className="mt-4 text-sm leading-relaxed text-[#5C5852] sm:text-base">
                  {property.description}
                </p>

                <h3 className="mt-8 text-xs font-semibold uppercase tracking-[0.22em] text-[#9B7B52]">
                  Key Highlights
                </h3>
                <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                  {property.highlights.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2.5 text-sm text-[#151515]"
                    >
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#9B7B52]" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Available Plot Sizes & Approval Details */}
              <div className="grid gap-6 sm:grid-cols-2">
                <div className="rounded-sm border border-[#0B0B0C]/10 bg-white p-7">
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#9B7B52]">
                    <Maximize2 className="h-4 w-4" />
                    <span>Available Plot / Unit Sizes</span>
                  </div>
                  <p className="mt-3 text-sm font-medium text-[#0B0B0C]">
                    {property.sizeLabel}
                  </p>
                  <ul className="mt-4 space-y-2 text-xs text-[#5C5852]">
                    {property.availablePlotSizes.map((size) => (
                      <li key={size} className="flex items-start gap-2">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#C8A97E]" />
                        <span>{size}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-sm border border-[#0B0B0C]/10 bg-white p-7">
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#9B7B52]">
                    <ShieldCheck className="h-4 w-4" />
                    <span>Approval Details</span>
                  </div>

                  {hasVerifiedApprovals ? (
                    <div className="mt-4 flex flex-wrap gap-2">
                      {property.verifiedApprovals.map((badge) => (
                        <span
                          key={badge}
                          className="inline-flex items-center gap-1.5 rounded-sm bg-emerald-950/10 px-3 py-1.5 text-xs font-semibold text-emerald-900"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          {badge} Approved
                        </span>
                      ))}
                    </div>
                  ) : (
                    <div className="mt-4 inline-flex items-center gap-2 rounded-sm bg-[#EFEAE0] px-3 py-1.5 text-xs font-semibold text-[#5C5852]">
                      <Clock className="h-3.5 w-3.5 text-[#9B7B52]" />
                      {property.approvalStatus}
                    </div>
                  )}

                  <p className="mt-4 text-xs leading-relaxed text-[#5C5852]">
                    {property.approvalNote}
                  </p>
                </div>
              </div>
            </div>

            {/* Right Column: Sticky Enquiry Card */}
            <div className="lg:col-span-5">
              <div className="sticky top-28 space-y-6 rounded-sm border border-[#C8A97E]/35 bg-white p-7 shadow-lg shadow-black/5 sm:p-8">
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#9B7B52]">
                    Direct Advisory
                  </span>
                  <h2 className="mt-2 font-serif text-3xl font-medium text-[#0B0B0C]">
                    Enquire About This Property
                  </h2>
                  <p className="mt-2 text-xs leading-relaxed text-[#5C5852]">
                    Request verified layout plans, pricing schedules, or an
                    in-person site visit in Hyderabad.
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3 border-y border-[#0B0B0C]/10 py-4">
                  <a
                    href={BRAND_INFO.telHref}
                    className="inline-flex items-center justify-center gap-2 rounded-sm border border-[#0B0B0C]/20 px-3 py-2.5 text-xs font-semibold text-[#0B0B0C] transition hover:border-[#C8A97E]"
                  >
                    <Phone className="h-3.5 w-3.5 text-[#9B7B52]" />
                    <span>{BRAND_INFO.phoneDisplay}</span>
                  </a>
                  <a
                    href={buildWhatsAppUrl(
                      `Hello SANVI INFRA PROJECTS, I am interested in "${property.name}" (${property.category}). Please share verified details and pricing.`,
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 rounded-sm bg-[#0B0B0C] px-3 py-2.5 text-xs font-semibold text-[#DFC7A4] transition hover:bg-[#1E1E22]"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    <span>WhatsApp Enquiry</span>
                  </a>
                </div>

                <EnquiryForm
                  propertyId={property.id}
                  propertyName={property.name}
                />
              </div>
            </div>
          </div>
        </div>
      </section>
    </PageTransition>
  )
}
