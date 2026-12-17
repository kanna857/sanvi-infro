import { motion } from 'framer-motion'
import { ArrowRight, Compass, Eye, ShieldCheck, Target } from 'lucide-react'
import { Link } from 'react-router-dom'
import { PageTransition } from '../components/common/PageTransition'
import { SectionHeader } from '../components/common/SectionHeader'
import { SEO } from '../components/common/SEO'
import {
  BRAND_INFO,
  COMPANY_VALUES,
  REGULATORY_STANDARDS,
  WHY_CHOOSE_PILLARS,
} from '../data/brand'
import { assetUrl } from '../lib/assets'

export function AboutPage() {
  return (
    <PageTransition>
      <SEO
        title="About Us | SANVI INFRA PROJECTS — Hyderabad Real Estate"
        description="Learn about SANVI INFRA PROJECTS in Hyderabad, Telangana — our vision, mission, core values, regulatory commitment (HMDA, DTCP, RERA), and why discerning buyers trust us."
      />

      {/* Page Hero */}
      <section className="relative overflow-hidden bg-[#0B0B0C] pb-20 pt-36 text-[#F8F5EF]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeader
            dark
            eyebrow="About SANVI INFRA PROJECTS"
            title="Crafting Landmarks Rooted in Trust & Architectural Purpose"
            subtitle={`Headquartered in ${BRAND_INFO.location}, SANVI INFRA PROJECTS specializes in ${BRAND_INFO.sectorSummary.toLowerCase()}`}
          />
        </div>
      </section>

      {/* Company Introduction */}
      <section className="bg-[#F8F5EF] py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.65 }}
              className="lg:col-span-6"
            >
              <span className="text-xs font-semibold uppercase tracking-[0.26em] text-[#9B7B52]">
                Company Introduction
              </span>
              <h2 className="mt-3 font-serif text-3xl font-medium text-[#0B0B0C] sm:text-4xl">
                A Modern Real Estate &amp; Infrastructure Partner in Telangana
              </h2>
              <div className="mt-6 space-y-4 text-sm leading-relaxed text-[#5C5852] sm:text-base">
                <p>
                  <strong className="font-semibold text-[#0B0B0C]">
                    SANVI INFRA PROJECTS
                  </strong>{' '}
                  was established with a singular conviction: land and property
                  ownership should be transparent, legally sound, and enduringly
                  valuable. Operating across Hyderabad and Telangana’s high-growth
                  corridors, we develop and curate residential properties,
                  commercial assets, open plots, and strategic land parcels.
                </p>
                <p>
                  Guided by our core ethos —{' '}
                  <em className="font-serif text-lg text-[#0B0B0C]">
                    “{BRAND_INFO.tagline}”
                  </em>{' '}
                  — every layout and development we undertake balances spatial
                  planning, accessible infrastructure, and strict statutory
                  diligence.
                </p>
              </div>
              <div className="mt-8 flex flex-wrap gap-4">
                <Link
                  to="/properties"
                  className="inline-flex items-center gap-2 rounded-sm bg-[#0B0B0C] px-6 py-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#F8F5EF] transition hover:bg-[#1E1E22]"
                >
                  <span>Explore Portfolio</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <Link
                  to="/contact"
                  className="inline-flex items-center gap-2 rounded-sm border border-[#0B0B0C]/25 px-6 py-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#0B0B0C] transition hover:border-[#C8A97E]"
                >
                  <span>Speak With Us</span>
                </Link>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.65, delay: 0.1 }}
              className="lg:col-span-6"
            >
              <div className="overflow-hidden rounded-sm border border-[#C8A97E]/30 bg-[#0B0B0C] shadow-xl">
                <img
                  src={assetUrl('/images/aerial-land-twilight.jpg')}
                  alt="Aerial golden-hour perspective of SANVI INFRA PROJECTS land development"
                  className="aspect-[16/11] w-full object-cover"
                />
                <div className="flex items-center justify-between border-t border-[#C8A97E]/25 px-6 py-4 text-xs text-[#DFC7A4]">
                  <span className="inline-flex items-center gap-2 uppercase tracking-[0.2em]">
                    <Compass className="h-4 w-4 text-[#C8A97E]" />
                    Hyderabad, Telangana
                  </span>
                  <span className="text-[#A59E94]">Direct: {BRAND_INFO.phoneDisplay}</span>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Vision & Mission */}
      <section className="border-y border-[#0B0B0C]/10 bg-[#EFEAE0] py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-8 md:grid-cols-2">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.6 }}
              className="rounded-sm border border-[#0B0B0C]/10 bg-white p-8 sm:p-10"
            >
              <div className="inline-flex h-11 w-11 items-center justify-center rounded-sm bg-[#0B0B0C] text-[#C8A97E]">
                <Eye className="h-5 w-5" />
              </div>
              <h3 className="mt-6 font-serif text-3xl font-medium text-[#0B0B0C]">
                Our Vision
              </h3>
              <p className="mt-4 text-sm leading-relaxed text-[#5C5852] sm:text-base">
                To stand as one of Hyderabad’s most respected real-estate and
                land development brands—recognized for clear-title integrity,
                elevated community planning, and landmark developments that
                appreciate across generations.
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="rounded-sm border border-[#0B0B0C]/10 bg-[#0B0B0C] p-8 text-[#F8F5EF] sm:p-10"
            >
              <div className="inline-flex h-11 w-11 items-center justify-center rounded-sm border border-[#C8A97E]/40 bg-[#141416] text-[#C8A97E]">
                <Target className="h-5 w-5" />
              </div>
              <h3 className="mt-6 font-serif text-3xl font-medium text-[#F8F5EF]">
                Our Mission
              </h3>
              <p className="mt-4 text-sm leading-relaxed text-[#A59E94] sm:text-base">
                To deliver residential plots, open land, and commercial
                properties backed by transparent documentation, alignment with
                HMDA, DTCP, and RERA norms, and responsive personal guidance at
                every stage of ownership.
              </p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Our Values */}
      <section className="bg-[#F8F5EF] py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeader
            eyebrow="Our Values"
            title="Principles That Govern Every Square Yard"
            subtitle="Every site evaluation, layout plan, and client handover is anchored in four non-negotiable values."
          />

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {COMPANY_VALUES.map((val, idx) => (
              <motion.div
                key={val.title}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.5, delay: idx * 0.08 }}
                className="rounded-sm border border-[#0B0B0C]/10 bg-white p-6"
              >
                <span className="text-xs font-semibold tracking-[0.22em] text-[#9B7B52]">
                  0{idx + 1}
                </span>
                <h3 className="mt-3 font-serif text-2xl font-medium text-[#0B0B0C]">
                  {val.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[#5C5852]">
                  {val.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Why Customers Should Choose SANVI */}
      <section className="bg-[#141416] py-20 text-[#F8F5EF]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeader
            dark
            eyebrow="The SANVI Advantage"
            title="Why Families & Investors Choose SANVI INFRA PROJECTS"
          />

          <div className="mt-12 grid gap-6 md:grid-cols-2">
            {WHY_CHOOSE_PILLARS.map((pillar, idx) => (
              <motion.div
                key={pillar.number}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.5, delay: idx * 0.08 }}
                className="rounded-sm border border-white/10 bg-[#0B0B0C] p-7"
              >
                <span className="text-xs font-semibold tracking-[0.24em] text-[#C8A97E]">
                  {pillar.number}
                </span>
                <h3 className="mt-3 font-serif text-2xl font-medium text-[#F8F5EF]">
                  {pillar.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[#A59E94]">
                  {pillar.description}
                </p>
              </motion.div>
            ))}
          </div>

          <div className="mt-12 grid gap-4 rounded-sm border border-[#C8A97E]/30 bg-[#0B0B0C] p-7 md:grid-cols-3">
            {REGULATORY_STANDARDS.map((std) => (
              <div key={std.code} className="flex items-start gap-3">
                <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#C8A97E]" />
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#DFC7A4]">
                    {std.title}
                  </p>
                  <p className="mt-1 text-xs text-[#A59E94]">{std.subtitle}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </PageTransition>
  )
}
