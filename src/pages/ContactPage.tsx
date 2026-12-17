import { ArrowUpRight, Building2, Clock, MapPin, MessageCircle, Phone } from 'lucide-react'
import { PageTransition } from '../components/common/PageTransition'
import { SectionHeader } from '../components/common/SectionHeader'
import { SEO } from '../components/common/SEO'
import { EnquiryForm } from '../components/enquiry/EnquiryForm'
import { BRAND_INFO, buildWhatsAppUrl } from '../data/brand'

export function ContactPage() {
  return (
    <PageTransition>
      <SEO
        title="Contact Us | SANVI INFRA PROJECTS — Hyderabad Real Estate"
        description="Contact SANVI INFRA PROJECTS in Hyderabad, Telangana. Call 9440225321, message on WhatsApp, or submit an enquiry for residential, commercial, and open plot properties."
      />

      {/* Dark Hero Header */}
      <section className="bg-[#0B0B0C] pb-16 pt-36 text-[#F8F5EF]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeader
            dark
            eyebrow="Contact & Site Visits"
            title="Connect With SANVI INFRA PROJECTS"
            subtitle="Speak directly with our Hyderabad property advisory desk for verified project information, site visits, and land development enquiries."
          />
        </div>
      </section>

      {/* Contact Cards + Form */}
      <section className="bg-[#F8F5EF] py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-12">
            {/* Business Details */}
            <div className="space-y-6 lg:col-span-5">
              <div className="rounded-sm border border-[#C8A97E]/35 bg-[#0B0B0C] p-8 text-[#F8F5EF]">
                <span className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#C8A97E]">
                  Business Details
                </span>
                <h2 className="mt-3 font-serif text-3xl font-medium">
                  {BRAND_INFO.name}
                </h2>
                <p className="mt-2 font-serif text-base italic text-[#DFC7A4]">
                  “{BRAND_INFO.tagline}”
                </p>

                <div className="mt-8 space-y-5 text-sm">
                  <div className="flex items-start gap-3.5">
                    <Phone className="mt-0.5 h-5 w-5 shrink-0 text-[#C8A97E]" />
                    <div>
                      <p className="text-xs uppercase tracking-[0.18em] text-[#A59E94]">
                        Direct Phone
                      </p>
                      <a
                        href={BRAND_INFO.telHref}
                        className="mt-1 inline-block text-lg font-semibold tracking-wide text-[#F8F5EF] transition hover:text-[#C8A97E]"
                      >
                        {BRAND_INFO.phoneDisplay} ({BRAND_INFO.phoneFormatted})
                      </a>
                    </div>
                  </div>

                  <div className="flex items-start gap-3.5">
                    <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#C8A97E]" />
                    <div>
                      <p className="text-xs uppercase tracking-[0.18em] text-[#A59E94]">
                        Primary Location
                      </p>
                      <p className="mt-1 text-[#F8F5EF]">
                        {BRAND_INFO.location}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3.5">
                    <Building2 className="mt-0.5 h-5 w-5 shrink-0 text-[#C8A97E]" />
                    <div>
                      <p className="text-xs uppercase tracking-[0.18em] text-[#A59E94]">
                        Core Focus
                      </p>
                      <p className="mt-1 leading-relaxed text-[#A59E94]">
                        {BRAND_INFO.sectorSummary}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3.5">
                    <Clock className="mt-0.5 h-5 w-5 shrink-0 text-[#C8A97E]" />
                    <div>
                      <p className="text-xs uppercase tracking-[0.18em] text-[#A59E94]">
                        Site Visits
                      </p>
                      <p className="mt-1 text-[#A59E94]">
                        Scheduled by prior appointment across Hyderabad &amp;
                        Telangana corridors.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                  <a
                    href={BRAND_INFO.telHref}
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-sm bg-[#C8A97E] px-5 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-[#0B0B0C] transition hover:bg-[#DFC7A4]"
                  >
                    <Phone className="h-3.5 w-3.5" />
                    <span>Call Now</span>
                  </a>
                  <a
                    href={buildWhatsAppUrl()}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-sm border border-[#C8A97E]/45 px-5 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-[#DFC7A4] transition hover:bg-[#C8A97E]/15"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    <span>WhatsApp</span>
                  </a>
                </div>
              </div>
            </div>

            {/* Enquiry Form */}
            <div className="lg:col-span-7">
              <div className="rounded-sm border border-[#0B0B0C]/10 bg-white p-7 shadow-sm sm:p-10">
                <span className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#9B7B52]">
                  Send an Enquiry
                </span>
                <h2 className="mt-2 font-serif text-3xl font-medium text-[#0B0B0C]">
                  Request a Callback or Site Visit
                </h2>
                <p className="mt-2 mb-7 text-sm text-[#5C5852]">
                  Share your property preferences below. Our team will contact
                  you promptly on your preferred phone or WhatsApp number.
                </p>
                <EnquiryForm />
              </div>
            </div>
          </div>

          {/* Google Maps Section */}
          <div className="mt-14 overflow-hidden rounded-sm border border-[#0B0B0C]/10 bg-white shadow-sm">
            <div className="flex flex-col justify-between gap-4 border-b border-[#0B0B0C]/10 px-6 py-5 sm:flex-row sm:items-center">
              <div>
                <h3 className="font-serif text-2xl font-medium text-[#0B0B0C]">
                  Hyderabad Region Location Map
                </h3>
                <p className="text-xs text-[#5C5852]">
                  Serving Hyderabad, Telangana and emerging growth corridors across India’s premier tech &amp; residential hub.
                </p>
              </div>
              <a
                href={BRAND_INFO.mapDirectionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#9B7B52] transition hover:text-[#0B0B0C]"
              >
                <span>Open in Google Maps</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </div>
            <div className="aspect-[16/7] min-h-[320px] w-full bg-[#EFEAE0]">
              <iframe
                title="SANVI INFRA PROJECTS — Hyderabad, Telangana Map"
                src={BRAND_INFO.mapEmbedUrl}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="h-full w-full border-0"
                allowFullScreen
              />
            </div>
          </div>
        </div>
      </section>
    </PageTransition>
  )
}
