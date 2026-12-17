import {
  ArrowLeft,
  Box,
  Compass,
  Film,
  Layers,
  MapPin,
  MessageCircle,
  Moon,
  Phone,
  Plane,
  Sun,
  Sunset,
  Trees,
} from 'lucide-react'
import { lazy, Suspense, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { PageTransition } from '../components/common/PageTransition'
import { SEO } from '../components/common/SEO'
import { BRAND_INFO, buildWhatsAppUrl } from '../data/brand'
import {
  getMasterplanProjectBySlug,
  MASTERPLAN_PROJECTS,
} from '../features/projects3d/data'
import { CinematicIntroOverlay } from '../features/projects3d/panels/CinematicIntroOverlay'
import type {
  CameraViewMode,
  PlaybackMode,
  VisualizationMode,
} from '../features/projects3d/types'

const LazyMasterplanCanvas = lazy(() =>
  import('../features/projects3d/components/MasterplanCanvas').then((m) => ({
    default: m.MasterplanCanvas,
  })),
)

export function AerialProjectViewPage() {
  const { projectSlug } = useParams<{ projectSlug: string }>()
  const project = getMasterplanProjectBySlug(projectSlug)

  const [playbackMode, setPlaybackMode] = useState<PlaybackMode>('drone-orbit')
  const [playbackSeq, setPlaybackSeq] = useState(1)
  const [stageIndex, setStageIndex] = useState(7)
  const [vizMode, setVizMode] = useState<VisualizationMode>('golden-hour')
  const [viewMode, setViewMode] = useState<CameraViewMode>('perspective')
  const [resetSeq, setResetSeq] = useState(0)

  const sunTime =
    vizMode === 'night' ? 0.94 : vizMode === 'golden-hour' ? 0.5 : 0.12

  const replayDrone = () => {
    setViewMode('perspective')
    setStageIndex(7)
    setPlaybackMode('drone-orbit')
    setPlaybackSeq((s) => s + 1)
  }

  const replayReveal = () => {
    setViewMode('perspective')
    setStageIndex(0)
    setPlaybackMode('transformation')
    setPlaybackSeq((s) => s + 1)
  }

  const internalRoads = project.roads.filter((r) => r.kind !== 'external').length
  const externalRoads = project.roads.filter((r) => r.kind === 'external').length

  return (
    <PageTransition>
      <SEO
        title={`${project.name} Aerial View | SANVI INFRA PROJECTS`}
        description={`Elevated aerial drone perspective of ${project.name} (${project.surveyNumbers}) showing project boundaries, internal roads, external connectivity, and landscaped green spaces.`}
      />

      <section className="relative h-[100svh] min-h-[680px] w-full overflow-hidden bg-[#0B0B0C] pt-18 text-[#F8F5EF]">
        <Suspense
          fallback={
            <div className="flex h-full flex-col items-center justify-center bg-[#0B0B0C] text-[#F8F5EF]">
              <div className="h-10 w-10 animate-spin rounded-full border-2 border-[#C8A97E] border-t-transparent" />
              <p className="mt-4 text-xs uppercase tracking-[0.24em] text-[#DFC7A4]">
                Launching Aerial Drone Perspective...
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
            selectedPlot={null}
            showBuildingPreview={false}
            onSelectPlot={() => {}}
            viewMode={viewMode}
            resetSignal={resetSeq}
            zoomStepSignal={null}
            focusSelectedSignal={0}
          />
        </Suspense>

        <CinematicIntroOverlay
          project={project}
          playbackMode={playbackMode}
          stageIndex={stageIndex}
          onSkip={() => setPlaybackMode('interactive')}
        />

        {/* Top Navigation & Project Switcher */}
        <div className="pointer-events-none absolute left-4 right-4 top-22 z-20 flex flex-wrap items-center justify-between gap-2 sm:left-6 sm:right-6">
          <div className="pointer-events-auto flex flex-wrap items-center gap-2">
            <Link
              to={`/projects/${project.slug}`}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-[#0B0B0C]/75 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#F8F5EF] backdrop-blur-md transition hover:border-[#C8A97E]"
            >
              <ArrowLeft className="h-3.5 w-3.5 text-[#C8A97E]" />
              <span>Project Overview</span>
            </Link>
            <div className="inline-flex rounded-full border border-white/15 bg-[#0B0B0C]/75 p-1 backdrop-blur-md">
              {MASTERPLAN_PROJECTS.map((item) => (
                <Link
                  key={item.id}
                  to={`/projects/${item.slug}/aerial`}
                  className={`rounded-full px-3.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] transition ${
                    item.id === project.id
                      ? 'bg-[#C8A97E] text-[#0B0B0C]'
                      : 'text-[#F8F5EF]/80 hover:text-[#DFC7A4]'
                  }`}
                >
                  {item.name}
                </Link>
              ))}
            </div>
          </div>

          <Link
            to={`/projects-3d/${project.slug}`}
            className="pointer-events-auto inline-flex items-center gap-2 rounded-full bg-[#C8A97E] px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#0B0B0C] shadow-lg transition hover:bg-[#DFC7A4]"
          >
            <Box className="h-3.5 w-3.5" />
            <span>Open Live Plot Selector</span>
          </Link>
        </div>

        {/* Bottom-Left Aerial Site Readout */}
        {playbackMode === 'interactive' && (
          <div className="pointer-events-none absolute bottom-16 left-4 z-20 max-w-sm sm:bottom-6 sm:left-6">
            <div className="pointer-events-auto rounded-xl border border-white/15 bg-[#0B0B0C]/82 p-5 shadow-2xl backdrop-blur-xl">
              <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#C8A97E]">
                Aerial Site Context · {project.surveyNumbers}
              </p>
              <h1 className="mt-1 font-serif text-3xl font-medium text-[#F8F5EF]">
                {project.name}
              </h1>
              <p className="mt-1 inline-flex items-center gap-1.5 text-xs text-[#A59E94]">
                <MapPin className="h-3.5 w-3.5 text-[#C8A97E]" />
                <span>{project.location}</span>
              </p>

              <div className="mt-4 grid grid-cols-2 gap-2.5 border-y border-white/10 py-3 text-xs">
                <div className="flex items-start gap-2">
                  <Compass className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#C8A97E]" />
                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-[#A59E94]">
                      Parcels &amp; Roads
                    </p>
                    <p className="font-semibold text-[#F8F5EF]">
                      {project.plots.length} Plots · {internalRoads} Internal Roads
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <Trees className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#C8A97E]" />
                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-[#A59E94]">
                      Parks &amp; Access
                    </p>
                    <p className="font-semibold text-[#F8F5EF]">
                      {project.zones.length} Green Zones · {externalRoads} External Links
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-3 flex flex-wrap gap-2">
                <a
                  href={BRAND_INFO.telHref}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#C8A97E] px-3.5 py-2 text-[10px] font-semibold uppercase tracking-wider text-[#0B0B0C]"
                >
                  <Phone className="h-3 w-3" />
                  <span>{BRAND_INFO.phoneDisplay}</span>
                </a>
                <a
                  href={buildWhatsAppUrl(
                    `Hello SANVI INFRA PROJECTS, I viewed the aerial masterplan for ${project.name} (${project.surveyNumbers}). Please share availability.`,
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/20 px-3.5 py-2 text-[10px] font-semibold uppercase tracking-wider text-[#F8F5EF] hover:border-[#C8A97E]"
                >
                  <MessageCircle className="h-3 w-3 text-[#C8A97E]" />
                  <span>WhatsApp</span>
                </a>
              </div>
            </div>
          </div>
        )}

        {/* Bottom-Right Aerial Flight & Atmosphere Dock */}
        <div className="pointer-events-none absolute bottom-4 left-4 right-4 z-20 flex justify-end sm:left-auto sm:right-6">
          <div className="pointer-events-auto flex flex-wrap items-center gap-1 rounded-full border border-white/15 bg-[#0B0B0C]/80 p-1 shadow-xl backdrop-blur-xl">
            <button
              type="button"
              onClick={replayDrone}
              className="inline-flex items-center gap-1 rounded-full bg-[#C8A97E] px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-[#0B0B0C]"
            >
              <Plane className="h-3.5 w-3.5" />
              <span>Drone Flyover</span>
            </button>
            <button
              type="button"
              onClick={replayReveal}
              className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-[#DFC7A4] hover:bg-white/10"
            >
              <Film className="h-3.5 w-3.5" />
              <span>Boundary Reveal</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setViewMode((m) => (m === 'top' ? 'perspective' : 'top'))
                setResetSeq((s) => s + 1)
              }}
              className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-[#F8F5EF] hover:bg-white/10"
            >
              <Layers className="h-3.5 w-3.5 text-[#C8A97E]" />
              <span>{viewMode === 'top' ? 'Aerial 3D' : 'Top Plan'}</span>
            </button>

            <span className="mx-0.5 h-4 w-px bg-white/15" />

            {[
              { id: 'daylight' as const, icon: Sun, label: 'Daylight' },
              { id: 'golden-hour' as const, icon: Sunset, label: 'Golden Hour' },
              { id: 'night' as const, icon: Moon, label: 'Night' },
            ].map((m) => {
              const Icon = m.icon
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setVizMode(m.id)}
                  aria-label={m.label}
                  title={m.label}
                  className={`rounded-full p-1.5 transition ${
                    vizMode === m.id
                      ? 'bg-[#C8A97E] text-[#0B0B0C]'
                      : 'text-[#F8F5EF]/80 hover:text-white'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                </button>
              )
            })}
          </div>
        </div>
      </section>
    </PageTransition>
  )
}
