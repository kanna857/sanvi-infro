import { motion } from 'framer-motion'
import {
  AlertTriangle,
  ArrowRight,
  Box,
  CheckCircle2,
  Film,
  Maximize2,
  MessageCircle,
  Moon,
  Plane,
  Sun,
  Sunset,
} from 'lucide-react'
import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { buildWhatsAppUrl } from '../../../data/brand'
import { assetUrl } from '../../../lib/assets'
import { MASTERPLAN_PROJECTS } from '../data'
import { CinematicIntroOverlay } from '../panels/CinematicIntroOverlay'
import type {
  MasterplanPlot,
  MasterplanProject,
  PlaybackMode,
  VisualizationMode,
} from '../types'

const LazyMasterplanCanvas = lazy(() =>
  import('./MasterplanCanvas').then((m) => ({
    default: m.MasterplanCanvas,
  })),
)

interface AnimatedLandShowcaseProps {
  initialProject?: MasterplanProject
  allowProjectSwitch?: boolean
  onInspectOriginalPlan?: (project: MasterplanProject) => void
}

export function AnimatedLandShowcase({
  initialProject = MASTERPLAN_PROJECTS[0],
  allowProjectSwitch = true,
  onInspectOriginalPlan,
}: AnimatedLandShowcaseProps) {
  const [project, setProject] = useState<MasterplanProject>(initialProject)
  const [hasEnteredView, setHasEnteredView] = useState(
    () => typeof IntersectionObserver === 'undefined',
  )
  const [playbackMode, setPlaybackMode] = useState<PlaybackMode>('transformation')
  const [playbackSeq, setPlaybackSeq] = useState(1)
  const [stageIndex, setStageIndex] = useState(0)
  const [vizMode, setVizMode] = useState<VisualizationMode>('daylight')
  const [selectedPlot, setSelectedPlot] = useState<MasterplanPlot | null>(null)
  const [focusSeq, setFocusSeq] = useState(0)
  const [resetSeq, setResetSeq] = useState(0)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = containerRef.current
    if (!el || hasEnteredView) return
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setHasEnteredView(true)
          observer.disconnect()
        }
      },
      { rootMargin: '140px' },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [hasEnteredView])

  const triggerTransformation = () => {
    setSelectedPlot(null)
    setStageIndex(0)
    setPlaybackMode('transformation')
    setPlaybackSeq((s) => s + 1)
  }

  const triggerDroneOrbit = () => {
    setSelectedPlot(null)
    setStageIndex(7)
    setPlaybackMode('drone-orbit')
    setPlaybackSeq((s) => s + 1)
  }

  const handleSwitch = (nextProject: MasterplanProject) => {
    if (nextProject.id === project.id) return
    setProject(nextProject)
    setSelectedPlot(null)
    setStageIndex(0)
    setPlaybackMode('transformation')
    setPlaybackSeq((s) => s + 1)
  }

  const sunTime = vizMode === 'night' ? 0.94 : vizMode === 'golden-hour' ? 0.52 : 0.12

  return (
    <div
      ref={containerRef}
      className="overflow-hidden rounded-sm border border-[#C8A97E]/30 bg-[#0B0B0C] shadow-2xl"
    >
      {/* Top Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-[#141416] px-4 py-3.5 sm:px-6">
        <div className="flex flex-wrap items-center gap-2">
          {allowProjectSwitch ? (
            <div
              role="tablist"
              aria-label="Select animated 3D land project"
              className="inline-flex rounded-full border border-white/15 bg-[#0B0B0C] p-1"
            >
              {MASTERPLAN_PROJECTS.map((item) => {
                const active = item.id === project.id
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => handleSwitch(item)}
                    className={`rounded-full px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.15em] transition ${
                      active
                        ? 'bg-[#C8A97E] text-[#0B0B0C]'
                        : 'text-[#F8F5EF]/80 hover:text-[#DFC7A4]'
                    }`}
                  >
                    {item.name}
                  </button>
                )
              })}
            </div>
          ) : (
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C8A97E]">
              {project.name} · {project.surveyNumbers}
            </span>
          )}

          {project.geometryMode === 'cad-exact' ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-3 py-1 text-[10px] font-medium text-emerald-300">
              <CheckCircle2 className="h-3 w-3" />
              CAD-Exact Geometry
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-3 py-1 text-[10px] font-medium text-amber-200">
              <AlertTriangle className="h-3 w-3" />
              Approximate 3D Visualization
            </span>
          )}
        </div>

        {/* Land Animation & Atmosphere Actions */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={triggerTransformation}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] transition ${
              playbackMode === 'transformation'
                ? 'border-[#C8A97E] bg-[#C8A97E] text-[#0B0B0C]'
                : 'border-[#C8A97E]/45 bg-[#0B0B0C] text-[#DFC7A4] hover:border-[#C8A97E]'
            }`}
          >
            <Film className="h-3 w-3" />
            <span>Animate Land</span>
          </button>

          <button
            type="button"
            onClick={triggerDroneOrbit}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] transition ${
              playbackMode === 'drone-orbit'
                ? 'border-[#C8A97E] bg-[#C8A97E] text-[#0B0B0C]'
                : 'border-white/20 bg-[#0B0B0C] text-[#F8F5EF] hover:border-[#C8A97E]'
            }`}
          >
            <Plane className="h-3 w-3" />
            <span>Drone Flyover</span>
          </button>

          <div className="hidden items-center gap-1 rounded-full border border-white/15 bg-[#0B0B0C] p-1 sm:inline-flex">
            {[
              { id: 'daylight' as const, icon: Sun, label: 'Daylight' },
              { id: 'golden-hour' as const, icon: Sunset, label: 'Sunset' },
              { id: 'night' as const, icon: Moon, label: 'Night' },
            ].map((m) => {
              const Icon = m.icon
              const active = vizMode === m.id
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setVizMode(m.id)}
                  aria-label={m.label}
                  title={m.label}
                  className={`rounded-full p-1.5 transition ${
                    active
                      ? 'bg-[#C8A97E] text-[#0B0B0C]'
                      : 'text-[#A59E94] hover:text-[#F8F5EF]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                </button>
              )
            })}
          </div>

          <Link
            to={`/projects-3d/${project.slug}?animate=land`}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#F8F5EF] px-4 py-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#0B0B0C] transition hover:bg-[#DFC7A4]"
          >
            <Maximize2 className="h-3 w-3" />
            <span>Full Explorer</span>
          </Link>
        </div>
      </div>

      {/* Interactive Animated 3D Stage */}
      <div className="relative h-[460px] w-full bg-[#0B0B0C] sm:h-[560px]">
        {hasEnteredView ? (
          <Suspense
            fallback={
              <div className="flex h-full flex-col items-center justify-center bg-[#0B0B0C] text-[#F8F5EF]">
                <div className="h-9 w-9 animate-spin rounded-full border-2 border-[#C8A97E] border-t-transparent" />
                <p className="mt-4 text-[11px] uppercase tracking-[0.24em] text-[#DFC7A4]">
                  Loading 3D Land Animation...
                </p>
              </div>
            }
          >
            <LazyMasterplanCanvas
              project={project}
              vizMode={vizMode}
              sunTime={sunTime}
              playbackMode={playbackMode}
              playbackSeq={playbackSeq}
              onStageChange={setStageIndex}
              onPlaybackComplete={() => setPlaybackMode('interactive')}
              selectedPlot={selectedPlot}
              showBuildingPreview={false}
              onSelectPlot={(p) => {
                setPlaybackMode('interactive')
                setSelectedPlot(p)
                if (p) setFocusSeq((s) => s + 1)
              }}
              viewMode="perspective"
              resetSignal={resetSeq}
              zoomStepSignal={null}
              focusSelectedSignal={focusSeq}
            />
          </Suspense>
        ) : (
          <div className="relative flex h-full items-center justify-center overflow-hidden bg-[#0B0B0C]">
            <motion.img
              src={assetUrl('/images/aerial-land-twilight.jpg')}
              alt={`${project.name} aerial land preview`}
              initial={{ scale: 1.08 }}
              animate={{ scale: 1 }}
              transition={{ duration: 6, repeat: Infinity, repeatType: 'reverse' }}
              className="h-full w-full object-cover opacity-50"
            />
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#0B0B0C]/55 p-6 text-center">
              <Box className="h-8 w-8 animate-pulse text-[#C8A97E]" />
              <p className="mt-3 font-serif text-2xl text-[#F8F5EF]">
                {project.name} — 3D Land Animation
              </p>
              <button
                type="button"
                onClick={() => setHasEnteredView(true)}
                className="mt-4 rounded-full bg-[#C8A97E] px-5 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#0B0B0C]"
              >
                Load 3D Land Preview
              </button>
            </div>
          </div>
        )}

        <CinematicIntroOverlay
          project={project}
          playbackMode={playbackMode}
          stageIndex={stageIndex}
          onSkip={() => setPlaybackMode('interactive')}
        />

        {/* Compact Plot Info Card on Selection */}
        {selectedPlot && playbackMode === 'interactive' && (
          <div className="absolute bottom-4 left-4 right-4 z-20 flex flex-wrap items-center justify-between gap-4 rounded-sm border border-[#C8A97E]/45 bg-[#0B0B0C]/88 p-4 backdrop-blur-xl sm:right-auto sm:max-w-md">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#C8A97E]">
                {project.name} · {project.surveyNumbers}
              </p>
              <p className="font-serif text-2xl font-medium text-[#F8F5EF]">
                {selectedPlot.plotNumber}
              </p>
              <p className="mt-0.5 text-xs text-[#A59E94]">
                {selectedPlot.area ?? 'Area: Refer 2D Plan'} · Status: Not Updated
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <a
                href={buildWhatsAppUrl(
                  `Hello SANVI INFRA PROJECTS, I am interested in ${project.name} — ${selectedPlot.plotNumber}.`,
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#C8A97E] px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#0B0B0C]"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                <span>WhatsApp</span>
              </a>
              <button
                type="button"
                onClick={() => {
                  setSelectedPlot(null)
                  setResetSeq((s) => s + 1)
                }}
                className="rounded-full border border-white/25 px-3 py-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#F8F5EF]"
              >
                Reset
              </button>
            </div>
          </div>
        )}

        {onInspectOriginalPlan && playbackMode === 'interactive' && !selectedPlot && (
          <div className="pointer-events-none absolute bottom-4 right-4 z-10 hidden sm:block">
            <button
              type="button"
              onClick={() => onInspectOriginalPlan(project)}
              className="pointer-events-auto inline-flex items-center gap-2 rounded-full border border-[#C8A97E]/45 bg-[#0B0B0C]/80 px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#DFC7A4] backdrop-blur-md transition hover:bg-[#C8A97E] hover:text-[#0B0B0C]"
            >
              <span>Inspect Original 2D Plan</span>
              <ArrowRight className="h-3 w-3" />
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
