import {
  motion,
  useMotionValueEvent,
  useScroll,
  useTransform,
} from 'framer-motion'
import {
  ArrowRight,
  Box,
  CalendarCheck,
  ExternalLink,
  Film,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
} from 'lucide-react'
import { lazy, Suspense, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { PageTransition } from '../components/common/PageTransition'
import { SectionHeader } from '../components/common/SectionHeader'
import { SEO } from '../components/common/SEO'
import { RealProjectsGallerySection } from '../components/gallery/RealProjectsGallerySection'
import {
  BRAND_INFO,
  buildWhatsAppUrl,
  REGULATORY_STANDARDS,
  WHY_CHOOSE_PILLARS,
} from '../data/brand'
import { MASTERPLAN_SUMMARIES } from '../features/projects3d/data/summaries'

const LazyAnimatedLandShowcase = lazy(() =>
  import('../features/projects3d/components/AnimatedLandShowcase').then(
    (m) => ({ default: m.AnimatedLandShowcase }),
  ),
)

export function HomePage() {
  const [heroLanded, setHeroLanded] = useState(false)

  const heroRef = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end end'],
  })

  useMotionValueEvent(scrollYProgress, 'change', (latest) => {
    const next = latest >= 0.42
    setHeroLanded((prev) => (prev === next ? prev : next))
  })

  // Cloud-dive scroll progression
  const cloudOpacity = useTransform(scrollYProgress, [0, 0.45, 0.62], [1, 0.35, 0])
  const cloudScale = useTransform(scrollYProgress, [0, 0.62], [1, 1.55])
  const aerialScale = useTransform(scrollYProgress, [0, 1], [1.28, 1])
  const aerialOpacity = useTransform(scrollYProgress, [0, 0.25, 0.6], [0.25, 0.75, 1])
  const openingOpacity = useTransform(scrollYProgress, [0, 0.28, 0.44], [1, 1, 0])
  const openingY = useTransform(scrollYProgress, [0, 0.44], ['0%', '-12%'])
  const landedOpacity = useTransform(scrollYProgress, [0.42, 0.62, 1], [0, 1, 1])
  const landedY = useTransform(scrollYProgress, [0.42, 0.62], ['18px', '0px'])

  return (
    <PageTransition>
      <SEO
        title="SANVI INFRA PROJECTS | Bypass Kalvakuthi & Manneguda Plotted Developments"
        description="SANVI INFRA PROJECTS — Building Trust. Creating Landmarks. Securing Your Future. Explore Bypass Kalvakuthi and Manneguda in interactive 3D and view original layout plans."
      />

      {/* CHAPTER 1: SCROLL-DRIVEN AERIAL CLOUD-DIVE HERO */}
      <section
        ref={heroRef}
        className="relative h-[200vh] bg-[#0B0B0C] text-[#F8F5EF]"
      >
        <div className="sticky top-0 flex h-screen items-center overflow-hidden">
          {/* Layer B: Aerial Land Perspective Revealed on Descent */}
          <motion.div
            style={{ scale: aerialScale, opacity: aerialOpacity }}
            className="pointer-events-none absolute inset-0 will-change-transform"
          >
            <motion.img
              src="/images/aerial-land-twilight.jpg"
              alt="Aerial golden-hour perspective over plotted residential development"
              animate={{ scale: [1, 1.035, 1] }}
              transition={{ duration: 16, repeat: Infinity, ease: 'easeInOut' }}
              className="h-full w-full object-cover object-center"
            />
            <motion.div
              aria-hidden="true"
              animate={{ opacity: [0.15, 0.35, 0.15] }}
              transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
              className="absolute inset-0 bg-[radial-gradient(circle_at_52%_58%,rgba(200,169,126,0.22),transparent_58%)]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0B0B0C]/90 via-[#0B0B0C]/25 to-[#0B0B0C]/65" />
          </motion.div>

          {/* Layer A: Above-Clouds Horizon */}
          <motion.div
            style={{ opacity: cloudOpacity, scale: cloudScale }}
            className="pointer-events-none absolute inset-0 will-change-transform"
          >
            <img
              src="/images/aerial-clouds.jpg"
              alt="High-altitude golden-hour cloud horizon"
              className="h-full w-full object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-[#0B0B0C]/55 via-[#0B0B0C]/20 to-[#0B0B0C]/75" />
          </motion.div>

          {/* Opening Title Sequence */}
          <motion.div
            style={{ opacity: openingOpacity, y: openingY }}
            aria-hidden={heroLanded}
            className={`relative mx-auto flex h-full w-full max-w-5xl flex-col items-center justify-center px-4 text-center will-change-transform ${
              heroLanded ? 'pointer-events-none z-0' : 'pointer-events-auto z-20'
            }`}
          >
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.1 }}
              className="inline-flex items-center gap-2.5 rounded-full border border-[#C8A97E]/45 bg-[#0B0B0C]/60 px-4 py-1.5 backdrop-blur-md"
            >
              <MapPin className="h-3.5 w-3.5 text-[#C8A97E]" />
              <span className="text-[10px] font-semibold uppercase tracking-[0.28em] text-[#DFC7A4]">
                {BRAND_INFO.location}
              </span>
            </motion.div>

            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.22 }}
              className="mt-7 font-serif text-3xl tracking-[0.26em] text-[#F8F5EF] sm:text-5xl"
            >
              {BRAND_INFO.name}
            </motion.p>

            <motion.h1
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.75, delay: 0.34 }}
              className="mt-5 max-w-3xl font-serif text-2xl font-normal italic leading-snug text-[#DFC7A4] sm:text-4xl"
            >
              “{BRAND_INFO.tagline}”
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.75, delay: 0.46 }}
              className="mt-5 max-w-xl text-xs leading-relaxed text-[#F8F5EF]/85 sm:text-sm"
            >
              Explore our active plotted developments — Bypass Kalvakuthi and
              Manneguda — with animated 3D masterplans and original 2D layouts.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.75, delay: 0.58 }}
              className="mt-8 flex flex-wrap items-center justify-center gap-3.5"
            >
              <Link
                to="/projects-3d?animate=land"
                className="inline-flex items-center gap-2.5 rounded-full bg-[#F8F5EF] px-7 py-3.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#0B0B0C] shadow-xl transition hover:bg-[#DFC7A4]"
              >
                <Box className="h-4 w-4" />
                <span>Enter 3D Experience</span>
              </Link>
              <a
                href="#our-projects"
                className="inline-flex items-center gap-2.5 rounded-full border border-white/35 bg-[#0B0B0C]/60 px-6 py-3.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#F8F5EF] backdrop-blur-md transition hover:border-[#C8A97E] hover:text-[#DFC7A4]"
              >
                <span>Our Projects</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </a>
              <Link
                to="/contact"
                className="inline-flex items-center gap-2 rounded-full border border-[#C8A97E]/50 bg-[#0B0B0C]/60 px-6 py-3.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#DFC7A4] backdrop-blur-md transition hover:bg-[#C8A97E] hover:text-[#0B0B0C]"
              >
                <span>Contact Us</span>
              </Link>
            </motion.div>

            <div className="pointer-events-none absolute bottom-7 left-6 right-6 flex items-center justify-between text-[10px] font-semibold uppercase tracking-[0.26em] text-[#F8F5EF]/75">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#0B0B0C]/55 px-3.5 py-1.5 backdrop-blur-sm">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#C8A97E]" />
                Scroll to Descend
              </span>
              <span className="hidden sm:inline">
                Direct: {BRAND_INFO.phoneDisplay}
              </span>
            </div>
          </motion.div>

          {/* Landed Aerial Presentation Overlay */}
          <motion.div
            style={{ opacity: landedOpacity, y: landedY }}
            aria-hidden={!heroLanded}
            className={`pointer-events-none absolute inset-x-0 bottom-0 mx-auto flex max-w-7xl flex-col justify-end px-4 pb-10 sm:px-6 lg:px-8 ${
              heroLanded ? 'z-20' : 'z-0'
            }`}
          >
            <div
              className={`max-w-2xl rounded-sm border border-[#C8A97E]/35 bg-[#0B0B0C]/80 p-6 backdrop-blur-xl sm:p-8 ${
                heroLanded ? 'pointer-events-auto' : 'pointer-events-none'
              }`}
            >
              <span className="text-[10px] font-semibold uppercase tracking-[0.28em] text-[#C8A97E]">
                Interactive Plotted Masterplans
              </span>
              <h2 className="mt-2 font-serif text-2xl font-medium text-[#F8F5EF] sm:text-4xl">
                Aerial Perspective Into Every Surveyed Parcel
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-[#D4D6DC] sm:text-sm">
                Watch the 3D land transformation below or jump directly to
                Bypass Kalvakuthi and Manneguda.
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <a
                  href="#our-projects"
                  className="inline-flex items-center gap-2 rounded-full bg-[#F8F5EF] px-5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#0B0B0C] transition hover:bg-[#DFC7A4]"
                >
                  <Film className="h-3.5 w-3.5" />
                  <span>Watch Land Animations</span>
                </a>
                <Link
                  to="/projects/bypass-kalvakuthi"
                  className="inline-flex items-center gap-2 rounded-full bg-[#C8A97E] px-5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#0B0B0C] transition hover:bg-[#DFC7A4]"
                >
                  <span>Bypass Kalvakuthi</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <Link
                  to="/projects/manneguda"
                  className="inline-flex items-center gap-2 rounded-full border border-[#C8A97E]/50 bg-[#0B0B0C]/70 px-5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#DFC7A4] transition hover:bg-[#C8A97E] hover:text-[#0B0B0C]"
                >
                  <span>Manneguda</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* CHAPTER 2: OUR ORIGINAL PROJECTS — ANIMATED 3D STAGE & MASTERPLANS */}
      <section
        id="our-projects"
        className="border-t border-white/10 bg-[#0B0B0C] py-24 text-[#F8F5EF]"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <SectionHeader
              dark
              eyebrow="SANVI Projects"
              title="Bypass Kalvakuthi & Manneguda"
              subtitle="Switch between our two plotted developments below to watch the animated 3D land reveal, explore individual plots, or inspect the original 2D survey plans."
            />
            <Link
              to="/projects-3d?animate=land"
              className="inline-flex shrink-0 items-center gap-2 rounded-full bg-[#C8A97E] px-6 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-[#0B0B0C] transition hover:bg-[#DFC7A4]"
            >
              <Box className="h-4 w-4" />
              <span>Full-Screen 3D Studio</span>
            </Link>
          </div>

          {/* Live 3D Animated Land Showcase */}
          <div className="mt-10">
            <Suspense
              fallback={
                <div className="flex h-[460px] items-center justify-center rounded-sm border border-[#C8A97E]/30 bg-[#141416] sm:h-[560px]">
                  <div className="h-9 w-9 animate-spin rounded-full border-2 border-[#C8A97E] border-t-transparent" />
                </div>
              }
            >
              <LazyAnimatedLandShowcase allowProjectSwitch />
            </Suspense>
          </div>

          {/* Side-by-Side Original Project Overview Cards */}
          <div className="mt-12 grid gap-8 lg:grid-cols-2">
            {MASTERPLAN_SUMMARIES.map((project, idx) => (
              <motion.article
                key={project.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.55, delay: idx * 0.1 }}
                className="flex flex-col justify-between overflow-hidden rounded-sm border border-[#C8A97E]/30 bg-[#141416] transition hover:border-[#C8A97E]/70"
              >
                <div>
                  <div className="relative aspect-[16/9] overflow-hidden border-b border-white/10 bg-[#0B0B0C]">
                    <motion.img
                      src={project.originalPlanPreviewUrl}
                      alt={`${project.name} original 2D layout`}
                      loading="lazy"
                      animate={{ scale: [1, 1.04, 1] }}
                      transition={{
                        duration: 14,
                        repeat: Infinity,
                        ease: 'easeInOut',
                      }}
                      className="h-full w-full object-cover object-top opacity-90"
                    />
                    <motion.div
                      aria-hidden="true"
                      animate={{ x: ['-100%', '200%'] }}
                      transition={{
                        duration: 4.5,
                        repeat: Infinity,
                        repeatDelay: 3,
                        ease: 'easeInOut',
                      }}
                      className="pointer-events-none absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-[#C8A97E]/20 to-transparent"
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#141416] via-[#141416]/25 to-transparent" />
                    <div className="absolute left-4 right-4 top-4 flex flex-wrap items-center justify-between gap-2">
                      <span className="rounded-sm bg-[#0B0B0C]/85 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#C8A97E] backdrop-blur-sm">
                        {project.layoutType}
                      </span>
                      <span className="rounded-sm border border-[#C8A97E]/45 bg-[#0B0B0C]/85 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#F8F5EF] backdrop-blur-sm">
                        {project.geometryMode === 'cad-exact'
                          ? 'CAD-Exact 3D'
                          : 'Approximate 3D'}
                      </span>
                    </div>
                  </div>

                  <div className="p-7">
                    <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#C8A97E]">
                      {project.surveyNumbers}
                    </p>
                    <h3 className="mt-2 font-serif text-3xl font-medium text-[#F8F5EF]">
                      {project.name}
                    </h3>
                    <p className="mt-1.5 inline-flex items-center gap-1.5 text-xs text-[#A59E94]">
                      <MapPin className="h-3.5 w-3.5 text-[#C8A97E]" />
                      <span>{project.location}</span>
                    </p>

                    <div className="mt-5 grid grid-cols-2 gap-3 rounded-sm border border-white/10 bg-[#0B0B0C] p-4 text-xs">
                      {project.areaStatement.map((stat) => (
                        <div key={stat.label}>
                          <p className="text-[10px] uppercase tracking-wider text-[#A59E94]">
                            {stat.label}
                          </p>
                          <p className="mt-0.5 font-semibold text-[#F8F5EF]">
                            {stat.value}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap gap-3 px-7 pb-7">
                  <Link
                    to={`/projects/${project.slug}`}
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-sm bg-[#C8A97E] px-5 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-[#0B0B0C] transition hover:bg-[#DFC7A4]"
                  >
                    <span>Project Overview</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                  <Link
                    to={`/projects-3d/${project.slug}?animate=land`}
                    className="inline-flex items-center justify-center gap-2 rounded-sm border border-[#C8A97E]/45 px-4 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-[#DFC7A4] transition hover:bg-[#C8A97E]/15"
                  >
                    <Film className="h-3.5 w-3.5" />
                    <span>3D Animation</span>
                  </Link>
                  <a
                    href={project.originalPlanUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 rounded-sm border border-white/20 px-4 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-[#F8F5EF] transition hover:border-[#C8A97E] hover:text-[#DFC7A4]"
                  >
                    <span>2D Plan</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      {/* CHAPTER 3: DEVELOPMENT PILLARS & STATUTORY GOVERNANCE */}
      <section className="bg-[#F8F5EF] py-24 text-[#151515]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-14 lg:grid-cols-12 lg:items-start">
            {/* Left: Why Choose SANVI */}
            <div className="lg:col-span-7">
              <SectionHeader
                eyebrow="Development Ethos"
                title="Precision in Planning. Clarity in Every Title."
                subtitle="Every layout presented by SANVI INFRA PROJECTS is backed by transparent survey references, clear road demarcation, and direct advisory."
              />

              <div className="mt-10 grid gap-5 sm:grid-cols-2">
                {WHY_CHOOSE_PILLARS.map((pillar, idx) => (
                  <motion.div
                    key={pillar.number}
                    initial={{ opacity: 0, y: 14 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 0.5, delay: idx * 0.06 }}
                    className="rounded-sm border border-[#0B0B0C]/10 bg-white p-6 shadow-xs"
                  >
                    <span className="font-serif text-2xl font-semibold text-[#9B7B52]">
                      {pillar.number}
                    </span>
                    <h3 className="mt-2 font-serif text-xl font-semibold text-[#0B0B0C]">
                      {pillar.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#5C5852]">
                      {pillar.description}
                    </p>
                  </motion.div>
                ))}
              </div>
            </div>

            {/* Right: Regulatory Governance */}
            <div className="lg:col-span-5">
              <div className="rounded-sm border border-[#C8A97E]/35 bg-[#0B0B0C] p-7 text-[#F8F5EF] sm:p-8">
                <span className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#C8A97E]">
                  Regulatory Alignment
                </span>
                <h2 className="mt-2 font-serif text-3xl font-medium">
                  Statutory Approval Framework
                </h2>
                <p className="mt-2 text-xs leading-relaxed text-[#A59E94]">
                  Approval tags are assigned strictly per verified project
                  documentation.
                </p>

                <div className="mt-6 space-y-4">
                  {REGULATORY_STANDARDS.map((item) => (
                    <div
                      key={item.code}
                      className="rounded-sm border border-white/10 bg-[#141416] p-4"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.2em] text-[#DFC7A4]">
                          <ShieldCheck className="h-4 w-4 text-[#C8A97E]" />
                          {item.code}
                        </span>
                        <span className="text-[10px] uppercase tracking-wider text-[#A59E94]">
                          {item.subtitle}
                        </span>
                      </div>
                      <p className="mt-2 font-serif text-lg font-medium text-[#F8F5EF]">
                        {item.title}
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-[#A59E94]">
                        {item.description}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CHAPTER 4: REAL PROJECTS & HANDED-OVER HOMES GALLERY */}
      <RealProjectsGallerySection />

      {/* CHAPTER 5: PRIVATE CONSULTATION & SITE VISIT STRIP */}
      <section className="border-t border-[#C8A97E]/25 bg-[#141416] py-16 text-[#F8F5EF]">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-8 px-4 sm:px-6 lg:flex-row lg:items-center lg:px-8">
          <div className="max-w-2xl">
            <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#C8A97E]">
              {BRAND_INFO.name} · {BRAND_INFO.location}
            </p>
            <h2 className="mt-2 font-serif text-3xl font-medium sm:text-4xl">
              Schedule a Private Site Visit or Plot Consultation
            </h2>
            <p className="mt-2 text-sm text-[#A59E94]">
              Speak directly with our advisory desk regarding Bypass Kalvakuthi
              or Manneguda survey plans, plot dimensions, and site inspections.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <a
              href={BRAND_INFO.telHref}
              className="inline-flex items-center gap-2 rounded-full bg-[#C8A97E] px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#0B0B0C] transition hover:bg-[#DFC7A4]"
            >
              <Phone className="h-3.5 w-3.5" />
              <span>Call {BRAND_INFO.phoneDisplay}</span>
            </a>
            <a
              href={buildWhatsAppUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-[#C8A97E]/50 px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#DFC7A4] transition hover:bg-[#C8A97E]/15"
            >
              <MessageCircle className="h-3.5 w-3.5" />
              <span>WhatsApp</span>
            </a>
            <Link
              to="/contact"
              className="inline-flex items-center gap-2 rounded-full border border-white/25 px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#F8F5EF] transition hover:border-[#C8A97E]"
            >
              <CalendarCheck className="h-3.5 w-3.5 text-[#C8A97E]" />
              <span>Book Visit</span>
            </Link>
          </div>
        </div>
      </section>
    </PageTransition>
  )
}
