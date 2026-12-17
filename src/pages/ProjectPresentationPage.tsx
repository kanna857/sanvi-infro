import { motion } from 'framer-motion'
import {
  AlertTriangle,
  ArrowRight,
  Box,
  CheckCircle2,
  Compass,
  ExternalLink,
  FileText,
  MapPin,
  Maximize2,
  MessageCircle,
  Phone,
  Plane,
} from 'lucide-react'
import { lazy, Suspense, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { PageTransition } from '../components/common/PageTransition'
import { SectionHeader } from '../components/common/SectionHeader'
import { SEO } from '../components/common/SEO'
import { EnquiryForm } from '../components/enquiry/EnquiryForm'
import { RealProjectsGallerySection } from '../components/gallery/RealProjectsGallerySection'
import { BRAND_INFO, buildWhatsAppUrl } from '../data/brand'
import { assetUrl } from '../lib/assets'
import {
  getMasterplanProjectBySlug,
  MASTERPLAN_PROJECTS,
} from '../features/projects3d/data'
import { ApprovalDocumentsSection } from '../features/projects3d/panels/ApprovalDocumentsSection'
import { OriginalPlanModal } from '../features/projects3d/panels/OriginalPlanModal'

const LazyAnimatedLandShowcase = lazy(() =>
  import('../features/projects3d/components/AnimatedLandShowcase').then(
    (m) => ({ default: m.AnimatedLandShowcase }),
  ),
)

export function ProjectPresentationPage() {
  const { projectSlug } = useParams<{ projectSlug: string }>()
  const project = getMasterplanProjectBySlug(projectSlug)
  const [planModalOpen, setPlanModalOpen] = useState(false)

  const gallery =
    project.id === 'bypass-kalvakuthi'
      ? [
          {
            src: project.originalPlanPreviewUrl,
            title: 'Original DTCP Layout Drawing',
            caption: `${project.surveyNumbers} · ${project.layoutType}`,
            action: '2d' as const,
          },
          {
            src: assetUrl('/images/aerial-land-twilight.jpg'),
            title: 'Aerial Plotted Land Perspective',
            caption: 'Open interactive 3D masterplan for plot-by-plot view',
            action: '3d' as const,
          },
        ]
      : [
          {
            src: project.originalPlanPreviewUrl,
            title: 'Original 2GTS CAD Survey Plan',
            caption: `${project.surveyNumbers} · 62 Surveyed Parcels`,
            action: '2d' as const,
          },
          {
            src: assetUrl('/images/aerial-land-twilight.jpg'),
            title: 'Aerial Land Masterplan Perspective',
            caption: 'Open interactive 3D masterplan for plot-by-plot view',
            action: '3d' as const,
          },
        ]

  return (
    <PageTransition>
      <SEO
        title={`${project.name} | SANVI INFRA PROJECTS — Plotted Development`}
        description={`Explore ${project.name} (${project.surveyNumbers}, ${project.location}) — aerial perspective, layout overview, original 2D plan, and interactive 3D masterplan by SANVI INFRA PROJECTS.`}
      />

      {/* Full-Screen Aerial Perspective Hero */}
      <section className="relative flex min-h-[86vh] items-end overflow-hidden bg-[#0B0B0C] pb-16 pt-28 text-[#F8F5EF]">
        <motion.div
          initial={{ scale: 1.1, opacity: 0.7 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 1.8, ease: [0.16, 1, 0.3, 1] }}
          className="absolute inset-0"
        >
          <img
            src={assetUrl('/images/aerial-land-twilight.jpg')}
            alt={`${project.name} aerial perspective`}
            className="h-full w-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B0B0C] via-[#0B0B0C]/55 to-[#0B0B0C]/65" />
        </motion.div>

        <div className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Project Switcher */}
          <div className="mb-8 inline-flex rounded-full border border-white/20 bg-[#0B0B0C]/70 p-1 backdrop-blur-md">
            {MASTERPLAN_PROJECTS.map((item) => {
              const active = item.id === project.id
              return (
                <Link
                  key={item.id}
                  to={`/projects/${item.slug}`}
                  className={`rounded-full px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] transition ${
                    active
                      ? 'bg-[#C8A97E] text-[#0B0B0C]'
                      : 'text-[#F8F5EF]/80 hover:text-[#DFC7A4]'
                  }`}
                >
                  {item.name}
                </Link>
              )
            })}
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#C8A97E]/45 bg-[#0B0B0C]/70 px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#DFC7A4] backdrop-blur-md">
              <MapPin className="h-3.5 w-3.5 text-[#C8A97E]" />
              {project.location}
            </span>
            {project.geometryMode === 'cad-exact' ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 px-3.5 py-1 text-[11px] font-medium text-emerald-300 backdrop-blur-md">
                <CheckCircle2 className="h-3.5 w-3.5" />
                CAD Vector Source
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/20 px-3.5 py-1 text-[11px] font-medium text-amber-200 backdrop-blur-md">
                <AlertTriangle className="h-3.5 w-3.5" />
                Approximate 3D Visualization
              </span>
            )}
          </div>

          <h1 className="mt-5 font-serif text-4xl font-medium text-[#F8F5EF] sm:text-6xl lg:text-7xl">
            {project.name}
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#D4D6DC] sm:text-base">
            {project.subtitle} · {project.surveyNumbers}. {project.approvalSummary}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3.5">
            <Link
              to={`/projects-3d/${project.slug}?animate=land`}
              className="inline-flex items-center gap-2.5 rounded-full bg-[#F8F5EF] px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.2em] text-[#0B0B0C] shadow-xl transition hover:bg-[#DFC7A4]"
            >
              <Box className="h-4 w-4" />
              <span>Launch Full-Screen 3D Explorer</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to={`/projects/${project.slug}/aerial`}
              className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-[#0B0B0C]/65 px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#DFC7A4] backdrop-blur-md transition hover:border-[#C8A97E]"
            >
              <Plane className="h-4 w-4" />
              <span>Aerial View</span>
            </Link>
            <button
              type="button"
              onClick={() => setPlanModalOpen(true)}
              className="inline-flex items-center gap-2 rounded-full border border-[#C8A97E]/60 bg-[#0B0B0C]/65 px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#DFC7A4] backdrop-blur-md transition hover:bg-[#C8A97E] hover:text-[#0B0B0C]"
            >
              <FileText className="h-4 w-4" />
              <span>Original 2D Plan</span>
            </button>
            <a
              href={buildWhatsAppUrl(
                `Hello SANVI INFRA PROJECTS, I would like details for ${project.name} (${project.surveyNumbers}).`,
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-[#0B0B0C]/65 px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#F8F5EF] backdrop-blur-md transition hover:border-[#C8A97E]"
            >
              <MessageCircle className="h-4 w-4 text-[#C8A97E]" />
              <span>WhatsApp</span>
            </a>
          </div>
        </div>
      </section>

      {/* Project Overview & Verified Source Area Statement */}
      <section className="bg-[#F8F5EF] py-20 text-[#151515]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <SectionHeader
                eyebrow="Project Overview"
                title={`Verified Survey Profile — ${project.name}`}
                subtitle={project.geometryNote}
              />
              <div className="mt-8 grid grid-cols-2 gap-4 rounded-sm border border-[#0B0B0C]/10 bg-white p-6">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#9B7B52]">
                    Survey Numbers
                  </p>
                  <p className="mt-1 text-sm font-semibold text-[#0B0B0C]">
                    {project.surveyNumbers}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#9B7B52]">
                    Layout Type
                  </p>
                  <p className="mt-1 text-sm font-semibold text-[#0B0B0C]">
                    {project.layoutType}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#9B7B52]">
                    Location
                  </p>
                  <p className="mt-1 text-sm font-semibold text-[#0B0B0C]">
                    {project.location}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#9B7B52]">
                    Plot Availability
                  </p>
                  <p className="mt-1 text-sm font-semibold text-[#0B0B0C]">
                    Not Updated (Enquire for status)
                  </p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="rounded-sm border border-[#C8A97E]/35 bg-[#0B0B0C] p-8 text-[#F8F5EF]">
                <span className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.24em] text-[#C8A97E]">
                  <Compass className="h-4 w-4" />
                  Source Area Statement
                </span>
                <dl className="mt-6 divide-y divide-white/10">
                  {project.areaStatement.map((row) => (
                    <div
                      key={row.label}
                      className="flex items-center justify-between gap-4 py-3.5 text-sm"
                    >
                      <dt className="text-[#A59E94]">{row.label}</dt>
                      <dd className="font-semibold text-[#DFC7A4]">
                        {row.value}
                      </dd>
                    </div>
                  ))}
                </dl>
                <div className="mt-6 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => setPlanModalOpen(true)}
                    className="inline-flex items-center gap-2 rounded-sm bg-[#C8A97E] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#0B0B0C] transition hover:bg-[#DFC7A4]"
                  >
                    <FileText className="h-3.5 w-3.5" />
                    <span>Inspect Original 2D Plan</span>
                  </button>
                  <a
                    href={project.originalPlanUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-sm border border-white/20 px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#F8F5EF] transition hover:border-[#C8A97E]"
                  >
                    <span>Open Source File</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Project Visual References */}
          <div className="mt-16 grid gap-6 md:grid-cols-2">
            {gallery.map((item) => (
              <div
                key={item.title}
                className="overflow-hidden rounded-sm border border-[#0B0B0C]/10 bg-white shadow-sm"
              >
                <div className="aspect-[16/9] bg-[#141416]">
                  <img
                    src={item.src}
                    alt={item.title}
                    loading="lazy"
                    className="h-full w-full object-cover object-top"
                  />
                </div>
                <div className="flex items-center justify-between gap-4 p-5">
                  <div>
                    <h3 className="font-serif text-xl font-medium text-[#0B0B0C]">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-xs text-[#5C5852]">{item.caption}</p>
                  </div>
                  {item.action === '2d' ? (
                    <button
                      type="button"
                      onClick={() => setPlanModalOpen(true)}
                      className="shrink-0 rounded-full border border-[#0B0B0C]/20 px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#0B0B0C] transition hover:border-[#C8A97E]"
                    >
                      Inspect 2D
                    </button>
                  ) : (
                    <Link
                      to={`/projects-3d/${project.slug}?animate=land`}
                      className="shrink-0 rounded-full bg-[#0B0B0C] px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#DFC7A4] transition hover:bg-[#C8A97E] hover:text-[#0B0B0C]"
                    >
                      Launch 3D
                    </Link>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Embedded Animated & Interactive 3D Masterplan Section */}
      <section className="bg-[#0B0B0C] py-20 text-[#F8F5EF]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <SectionHeader
              dark
              eyebrow="Animated 3D Land Presentation"
              title={`Explore ${project.name} in 3D`}
              subtitle="Watch the progressive 8-stage land development reveal—boundary, site grading, asphalt roads, individual plots, and greenery—or switch to interactive exploration."
            />
            <Link
              to={`/projects-3d/${project.slug}?animate=land`}
              className="inline-flex shrink-0 items-center gap-2 rounded-full bg-[#C8A97E] px-6 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-[#0B0B0C] transition hover:bg-[#DFC7A4]"
            >
              <Maximize2 className="h-3.5 w-3.5" />
              <span>Full-Screen 3D Explorer</span>
            </Link>
          </div>

          <div className="mt-10">
            <Suspense
              fallback={
                <div className="flex h-[460px] items-center justify-center rounded-sm border border-[#C8A97E]/30 bg-[#141416] sm:h-[560px]">
                  <div className="h-9 w-9 animate-spin rounded-full border-2 border-[#C8A97E] border-t-transparent" />
                </div>
              }
            >
              <LazyAnimatedLandShowcase
                key={project.id}
                initialProject={project}
                allowProjectSwitch={false}
                onInspectOriginalPlan={() => setPlanModalOpen(true)}
              />
            </Suspense>
          </div>
        </div>
      </section>

      {/* Project-Specific Approval Documents (Preview & Download) */}
      <ApprovalDocumentsSection
        projectId={project.id}
        projectName={project.name}
      />

      {/* Genuine Site & Handover Gallery */}
      <RealProjectsGallerySection projectSlug={project.slug} />

      {/* Enquiry & WhatsApp Section */}
      <section className="bg-[#F8F5EF] py-20">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-sm border border-[#0B0B0C]/10 bg-white p-7 shadow-sm sm:p-10">
            <div className="flex flex-col justify-between gap-4 border-b border-[#0B0B0C]/10 pb-6 sm:flex-row sm:items-center">
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#9B7B52]">
                  Direct Project Enquiry
                </span>
                <h2 className="mt-1 font-serif text-3xl font-medium text-[#0B0B0C]">
                  Enquire About {project.name}
                </h2>
              </div>
              <a
                href={BRAND_INFO.telHref}
                className="inline-flex items-center gap-2 rounded-full bg-[#0B0B0C] px-5 py-2.5 text-xs font-semibold text-[#DFC7A4]"
              >
                <Phone className="h-3.5 w-3.5" />
                <span>{BRAND_INFO.phoneDisplay}</span>
              </a>
            </div>
            <div className="mt-7">
              <EnquiryForm
                propertyId={project.id}
                propertyName={`${project.name} (${project.surveyNumbers})`}
              />
            </div>
          </div>
        </div>
      </section>

      <OriginalPlanModal
        project={project}
        open={planModalOpen}
        onClose={() => setPlanModalOpen(false)}
      />
    </PageTransition>
  )
}
