import { AnimatePresence, motion } from 'framer-motion'
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Box,
  Building,
  CheckCircle2,
  DraftingCompass,
  Eye,
  FileText,
  Film,
  Layers,
  Maximize2,
  MessageCircle,
  Minimize2,
  Moon,
  Phone,
  Plane,
  RotateCcw,
  Search,
  Send,
  Sun,
  Sunset,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react'
import { lazy, Suspense } from 'react'
import { Link, useParams } from 'react-router-dom'
import { PageTransition } from '../components/common/PageTransition'
import { SEO } from '../components/common/SEO'
import { EnquiryForm } from '../components/enquiry/EnquiryForm'
import { BRAND_INFO, buildWhatsAppUrl } from '../data/brand'
import { MASTERPLAN_PROJECTS } from '../features/projects3d/data'
import { useMasterplanExplorer } from '../features/projects3d/hooks/useMasterplanExplorer'
import { CinematicIntroOverlay } from '../features/projects3d/panels/CinematicIntroOverlay'
import { IvorySurveySheet } from '../features/projects3d/panels/IvorySurveySheet'
import { OriginalPlanModal } from '../features/projects3d/panels/OriginalPlanModal'
import type {
  PlotAvailabilityStatus,
  VisualizationMode,
} from '../features/projects3d/types'

const STATUS_STYLE: Record<
  PlotAvailabilityStatus,
  { dot: string; badge: string }
> = {
  Available: {
    dot: 'bg-[#4C9B6B]',
    badge: 'border-[#4C9B6B]/45 bg-[#4C9B6B]/15 text-emerald-200',
  },
  Sold: {
    dot: 'bg-[#C45252]',
    badge: 'border-[#C45252]/45 bg-[#C45252]/15 text-red-200',
  },
  Reserved: {
    dot: 'bg-[#DF8B3F]',
    badge: 'border-[#DF8B3F]/45 bg-[#DF8B3F]/15 text-amber-200',
  },
  'Not Updated': {
    dot: 'bg-[#8D9199]',
    badge: 'border-[#8D9199]/45 bg-[#8D9199]/15 text-[#D4D6DC]',
  },
}

const LazyMasterplanCanvas = lazy(() =>
  import('../features/projects3d/components/MasterplanCanvas').then((m) => ({
    default: m.MasterplanCanvas,
  })),
)

function formatSunClock(t: number): string {
  // Map 0 -> 10:00 AM, 0.52 -> 5:28 PM, 0.65 -> 5:58 PM, 1.0 -> 8:30 PM
  const totalMinutes = Math.round(10 * 60 + t * (10.5 * 60))
  const hours24 = Math.floor(totalMinutes / 60)
  const mins = totalMinutes % 60
  const period = hours24 >= 12 ? 'pm' : 'am'
  const hours12 = hours24 % 12 || 12
  return `${hours12}:${String(mins).padStart(2, '0')} ${period}`
}

const VIZ_MODES: {
  id: VisualizationMode
  label: string
  icon: typeof Sun
}[] = [
  { id: 'daylight', label: 'Daylight', icon: Sun },
  { id: 'golden-hour', label: 'Golden Hour', icon: Sunset },
  { id: 'night', label: 'Night', icon: Moon },
  { id: 'technical', label: 'Technical Survey', icon: DraftingCompass },
]

export function Projects3DPage() {
  const { projectSlug } = useParams<{ projectSlug?: string }>()
  const {
    project,
    playbackMode,
    playbackSeq,
    stageIndex,
    setStageIndex,
    completePlayback,
    playTransformation,
    playDroneOrbit,
    selectedPlot,
    selectedPlotId,
    selectedBlock,
    availableBlocks,
    handleSelectBlock,
    hoveredPlot,
    setHoveredPlot,
    showBuildingPreview,
    setShowBuildingPreview,
    vizMode,
    sunTime,
    handleChangeSunTime,
    handleChangeVizMode,
    viewMode,
    setViewMode,
    resetSignal,
    zoomStepSignal,
    focusSelectedSignal,
    planModalOpen,
    setPlanModalOpen,
    ivorySheetOpen,
    setIvorySheetOpen,
    enquiryPlot,
    setEnquiryPlot,
    plotSearch,
    setPlotSearch,
    matchingPlots,
    isFullscreen,
    transitionInfo,
    explorerRef,
    handleSwitchProject,
    handleReturnToFullLayout,
    handleSelectPlot,
    handleZoom,
    toggleFullscreen,
  } = useMasterplanExplorer(projectSlug)

  const isInteractive = playbackMode === 'interactive'
  const activeInspectPlot = hoveredPlot ?? selectedPlot

  return (
    <PageTransition>
      <SEO
        title={`${project.name} 3D Explorer | SANVI INFRA PROJECTS`}
        description={`Full-screen interactive 3D masterplan explorer for ${project.name} (${project.surveyNumbers}).`}
      />

      {/* Full-Bleed ATARA-Style 3D Stage */}
      <section
        ref={explorerRef}
        className={`relative w-full overflow-hidden bg-[#0B0B0C] pt-18 text-[#F8F5EF] ${
          isFullscreen ? 'h-screen pt-0' : 'h-[100svh] min-h-[680px]'
        }`}
      >
        <div className="relative h-full w-full">
          <Suspense
            fallback={
              <div className="flex h-full flex-col items-center justify-center bg-[#0B0B0C] text-[#F8F5EF]">
                <div className="h-10 w-10 animate-spin rounded-full border-2 border-[#C8A97E] border-t-transparent" />
                <p className="mt-4 text-xs uppercase tracking-[0.24em] text-[#DFC7A4]">
                  Loading Interactive 3D Masterplan...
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
              onPlaybackComplete={completePlayback}
              selectedPlot={selectedPlot}
              selectedBlock={selectedBlock}
              showBuildingPreview={showBuildingPreview}
              onSelectPlot={handleSelectPlot}
              onHoverPlotChange={setHoveredPlot}
              viewMode={viewMode}
              resetSignal={resetSignal}
              zoomStepSignal={zoomStepSignal}
              focusSelectedSignal={focusSelectedSignal}
            />
          </Suspense>

          {/* Unobstructed Drone & 8-Stage Transformation HUD */}
          <CinematicIntroOverlay
            project={project}
            playbackMode={playbackMode}
            stageIndex={stageIndex}
            onSkip={completePlayback}
          />

          {/* Top-Right Floating Project Selector & 2D Reference Actions */}
          {isInteractive && (
            <div className="pointer-events-none absolute left-4 right-4 top-4 z-20 flex flex-wrap items-center justify-between gap-2 sm:left-6 sm:right-6">
              <div className="pointer-events-auto flex flex-wrap items-center gap-2">
                <div
                  role="tablist"
                  aria-label="Select 3D project"
                  className="inline-flex rounded-full border border-white/15 bg-[#0B0B0C]/75 p-1 backdrop-blur-md"
                >
                  {MASTERPLAN_PROJECTS.map((item) => {
                    const active = item.id === project.id
                    return (
                      <button
                        key={item.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => handleSwitchProject(item.slug)}
                        className={`rounded-full px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] transition ${
                          active
                            ? 'bg-[#C8A97E] text-[#0B0B0C]'
                            : 'text-[#F8F5EF]/85 hover:text-[#DFC7A4]'
                        }`}
                      >
                        {item.name}
                      </button>
                    )
                  })}
                </div>

                {project.geometryMode === 'cad-exact' ? (
                  <span className="hidden items-center gap-1 rounded-full bg-emerald-950/75 px-3 py-1.5 text-[10px] font-medium text-emerald-300 backdrop-blur-md sm:inline-flex">
                    <CheckCircle2 className="h-3 w-3" />
                    CAD Vector Geometry
                  </span>
                ) : (
                  <span className="hidden items-center gap-1 rounded-full bg-amber-950/75 px-3 py-1.5 text-[10px] font-medium text-amber-200 backdrop-blur-md sm:inline-flex">
                    <AlertTriangle className="h-3 w-3" />
                    Approximate 3D Visualization
                  </span>
                )}
              </div>

              <div className="pointer-events-auto flex flex-wrap items-center gap-2">
                <Link
                  to={`/projects/${project.slug}/aerial`}
                  className="hidden items-center gap-1.5 rounded-full border border-white/20 bg-[#0B0B0C]/75 px-3.5 py-1.5 text-[11px] font-medium uppercase tracking-[0.14em] text-[#DFC7A4] backdrop-blur-md transition hover:border-[#C8A97E] sm:inline-flex"
                >
                  <Plane className="h-3 w-3" />
                  <span>Aerial View</span>
                </Link>
                <Link
                  to={`/projects/${project.slug}`}
                  className="hidden rounded-full border border-white/20 bg-[#0B0B0C]/75 px-3.5 py-1.5 text-[11px] font-medium uppercase tracking-[0.14em] text-[#F8F5EF] backdrop-blur-md transition hover:border-[#C8A97E] md:inline-flex"
                >
                  Overview &amp; Docs
                </Link>
                <button
                  type="button"
                  onClick={() => setIvorySheetOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#C8A97E]/50 bg-[#0B0B0C]/75 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#DFC7A4] backdrop-blur-md transition hover:bg-[#C8A97E] hover:text-[#0B0B0C]"
                >
                  <FileText className="h-3.5 w-3.5" />
                  <span>2D Survey Sheet</span>
                </button>
              </div>
            </div>
          )}

          {/* ATARA-Style Floating Left Overlay */}
          {isInteractive && (
            <div className="pointer-events-none absolute bottom-16 left-4 top-20 z-20 flex w-[calc(100%-2rem)] max-w-[340px] flex-col justify-center sm:bottom-6 sm:left-6">
              <AnimatePresence mode="wait">
                {selectedPlot ? (
                  /* STATE B: Selected Plot Dark Glass Card (ATARA Floor-Card Style) */
                  <motion.div
                    key={`selected-${selectedPlot.id}`}
                    initial={{ opacity: 0, x: -16 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -12 }}
                    transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                    className="pointer-events-auto max-h-full space-y-3 overflow-y-auto pr-1"
                  >
                    <button
                      type="button"
                      onClick={handleReturnToFullLayout}
                      className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-[#0B0B0C]/75 px-3.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#F8F5EF] backdrop-blur-md transition hover:border-[#C8A97E]"
                    >
                      <ArrowLeft className="h-3 w-3 text-[#C8A97E]" />
                      <span>Back to Masterplan</span>
                    </button>

                    <div className="rounded-xl border border-white/15 bg-[#0B0B0C]/80 p-5 shadow-2xl backdrop-blur-xl">
                      <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#C8A97E]">
                        {project.name} · {project.surveyNumbers}
                      </p>
                      <h2 className="mt-1 font-serif text-3xl font-medium text-[#F8F5EF]">
                        {selectedPlot.plotNumber}
                      </h2>
                      {selectedPlot.block && (
                        <p className="mt-0.5 text-xs text-[#A59E94]">
                          {selectedPlot.block}
                        </p>
                      )}

                      {/* Verified Specs, Facing & Price */}
                      <div className="mt-4 grid grid-cols-2 gap-3 border-y border-white/10 py-3 text-xs">
                        <div>
                          <p className="text-[10px] uppercase tracking-wider text-[#A59E94]">
                            Plot Area
                          </p>
                          <p className="mt-0.5 font-semibold text-[#F8F5EF]">
                            {selectedPlot.area ?? 'Refer 2D Plan'}
                          </p>
                        </div>
                        <div>
                          <p className="text-[10px] uppercase tracking-wider text-[#A59E94]">
                            Dimensions
                          </p>
                          <p className="mt-0.5 font-semibold text-[#F8F5EF]">
                            {selectedPlot.dimensions ?? 'Not verified'}
                          </p>
                        </div>
                        <div>
                          <p className="text-[10px] uppercase tracking-wider text-[#A59E94]">
                            Facing Direction
                          </p>
                          <p className="mt-0.5 font-semibold text-[#F8F5EF]">
                            {selectedPlot.facing ?? 'Not Updated'}
                          </p>
                        </div>
                        <div>
                          <p className="text-[10px] uppercase tracking-wider text-[#A59E94]">
                            Price
                          </p>
                          <p className="mt-0.5 font-semibold text-[#DFC7A4]">
                            {selectedPlot.price ?? 'On Enquiry'}
                          </p>
                        </div>
                      </div>

                      {/* Availability */}
                      <div className="mt-3 flex items-center justify-between text-xs">
                        <span className="text-[#A59E94]">Current Status</span>
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${STATUS_STYLE[selectedPlot.status].badge}`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${STATUS_STYLE[selectedPlot.status].dot}`}
                          />
                          {selectedPlot.status}
                        </span>
                      </div>

                      {/* Live Sun / Sunset Scrubber */}
                      {vizMode !== 'technical' && (
                        <div className="mt-4 rounded-lg border border-white/10 bg-black/35 p-3">
                          <div className="flex items-center justify-between text-[11px]">
                            <span className="uppercase tracking-[0.16em] text-[#A59E94]">
                              Sunlight / Golden Hour
                            </span>
                            <span className="font-serif text-base text-[#DFC7A4]">
                              {formatSunClock(sunTime)}
                            </span>
                          </div>
                          <input
                            type="range"
                            min={0}
                            max={1}
                            step={0.01}
                            value={sunTime}
                            onChange={(e) =>
                              handleChangeSunTime(parseFloat(e.target.value))
                            }
                            aria-label="Adjust sunlight and time of day"
                            className="mt-2 h-1 w-full cursor-pointer accent-[#C8A97E]"
                          />
                        </div>
                      )}

                      {/* Optional Illustrative Structure */}
                      <button
                        type="button"
                        onClick={() => setShowBuildingPreview((p) => !p)}
                        aria-pressed={showBuildingPreview}
                        className={`mt-3 inline-flex w-full items-center justify-center gap-2 rounded-lg border px-3 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] transition ${
                          showBuildingPreview
                            ? 'border-[#C8A97E] bg-[#C8A97E] text-[#0B0B0C]'
                            : 'border-white/15 bg-black/30 text-[#F8F5EF] hover:border-[#C8A97E]'
                        }`}
                      >
                        <Building className="h-3.5 w-3.5" />
                        <span>
                          {showBuildingPreview
                            ? 'Hide Building Concept'
                            : 'Illustrative Building Concept'}
                        </span>
                      </button>

                      {/* Primary Ivory Pill CTA */}
                      <button
                        type="button"
                        onClick={() => setIvorySheetOpen(true)}
                        className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#F8F5EF] px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#0B0B0C] transition hover:bg-[#DFC7A4]"
                      >
                        <span>View 2D Survey &amp; Plan</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>

                      {/* Enquire, WhatsApp & Direct Call */}
                      <div className="mt-2.5 grid grid-cols-3 gap-1.5">
                        <button
                          type="button"
                          onClick={() => setEnquiryPlot(selectedPlot)}
                          className="inline-flex items-center justify-center gap-1 rounded-full bg-[#C8A97E] px-2.5 py-2 text-[10px] font-semibold uppercase tracking-wider text-[#0B0B0C] transition hover:bg-[#DFC7A4]"
                        >
                          <Send className="h-3 w-3" />
                          <span>Enquire</span>
                        </button>
                        <a
                          href={buildWhatsAppUrl(
                            `Hello SANVI INFRA PROJECTS, I am enquiring about ${project.name} (${project.surveyNumbers}) — ${selectedPlot.plotNumber}${selectedPlot.area ? ` (${selectedPlot.area})` : ''}.`,
                          )}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center justify-center gap-1 rounded-full border border-white/20 px-2.5 py-2 text-[10px] font-semibold uppercase tracking-wider text-[#F8F5EF] transition hover:border-[#C8A97E]"
                        >
                          <MessageCircle className="h-3 w-3 text-[#C8A97E]" />
                          <span>WhatsApp</span>
                        </a>
                        <a
                          href={BRAND_INFO.telHref}
                          className="inline-flex items-center justify-center gap-1 rounded-full border border-white/20 px-2.5 py-2 text-[10px] font-semibold uppercase tracking-wider text-[#DFC7A4] transition hover:border-[#C8A97E]"
                        >
                          <Phone className="h-3 w-3 text-[#C8A97E]" />
                          <span>Call</span>
                        </a>
                      </div>
                    </div>
                  </motion.div>
                ) : (
                  /* STATE A: "Pick your plot" Editorial Floating Overlay */
                  <motion.div
                    key="overview-overlay"
                    initial={{ opacity: 0, x: -14 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -12 }}
                    transition={{ duration: 0.3 }}
                    className="space-y-4"
                  >
                    <div className="rounded-xl border border-white/10 bg-[#0B0B0C]/60 p-5 backdrop-blur-md">
                      <p className="font-serif text-3xl italic font-normal text-[#F8F5EF] sm:text-4xl">
                        Pick your plot
                      </p>
                      <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.24em] text-[#C8A97E]">
                        Click any parcel in 3D to inspect
                      </p>

                      {/* Live Hovered Parcel Readout */}
                      <div className="mt-4 border-t border-white/10 pt-3">
                        <p className="text-[10px] uppercase tracking-[0.2em] text-[#A59E94]">
                          {activeInspectPlot ? 'Highlighted Plot' : project.name}
                        </p>
                        <p className="mt-0.5 font-serif text-2xl font-medium text-[#DFC7A4]">
                          {activeInspectPlot
                            ? activeInspectPlot.plotNumber
                            : `${project.plots.length} Plots`}
                        </p>
                        <p className="text-xs text-[#D4D6DC]">
                          {activeInspectPlot
                            ? (activeInspectPlot.area ??
                              'Click to view verified layout details')
                            : project.surveyNumbers}
                        </p>
                      </div>

                      {/* Plot Search */}
                      <div className="pointer-events-auto relative mt-4">
                        <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#C8A97E]" />
                        <input
                          type="search"
                          value={plotSearch}
                          onChange={(e) => setPlotSearch(e.target.value)}
                          placeholder="Search plot number..."
                          aria-label="Search plot number"
                          className="w-full rounded-full border border-white/20 bg-[#0B0B0C]/75 py-2 pl-9 pr-3 text-xs text-[#F8F5EF] placeholder:text-[#A59E94] focus:border-[#C8A97E] focus:outline-none"
                        />
                        {plotSearch.trim().length > 0 && (
                          <div className="mt-1.5 max-h-44 overflow-y-auto rounded-lg border border-[#C8A97E]/40 bg-[#0B0B0C]/95 shadow-xl">
                            {matchingPlots.length > 0 ? (
                              matchingPlots.slice(0, 10).map((p) => (
                                <button
                                  key={p.id}
                                  type="button"
                                  onClick={() => {
                                    handleSelectPlot(p)
                                    setPlotSearch('')
                                  }}
                                  className="flex w-full items-center justify-between px-3 py-2 text-left text-xs text-[#F8F5EF] hover:bg-[#C8A97E]/20"
                                >
                                  <span className="truncate font-medium">
                                    {p.plotNumber}
                                  </span>
                                  <span className="ml-2 shrink-0 text-[10px] text-[#C8A97E]">
                                    {p.area ?? 'Inspect'}
                                  </span>
                                </button>
                              ))
                            ) : (
                              <p className="px-3 py-2 text-[11px] text-[#A59E94]">
                                No matching plot
                              </p>
                            )}
                          </div>
                        )}
                      </div>

                      {/* Block Selector Pills */}
                      {availableBlocks.length > 0 && (
                        <div className="pointer-events-auto mt-3 flex flex-wrap gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleSelectBlock(null)}
                            className={`rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider transition ${
                              selectedBlock === null
                                ? 'bg-[#C8A97E] text-[#0B0B0C]'
                                : 'border border-white/15 text-[#A59E94] hover:border-[#C8A97E] hover:text-white'
                            }`}
                          >
                            All Blocks
                          </button>
                          {availableBlocks.map((block) => (
                            <button
                              key={block}
                              type="button"
                              onClick={() => handleSelectBlock(block)}
                              className={`rounded-full px-2.5 py-1 text-[10px] font-semibold transition ${
                                selectedBlock === block
                                  ? 'bg-[#C8A97E] text-[#0B0B0C]'
                                  : 'border border-white/15 text-[#D4D6DC] hover:border-[#C8A97E]'
                              }`}
                            >
                              {block.replace(/\s*\(.*?\)/, '')}
                            </button>
                          ))}
                        </div>
                      )}

                      {/* Status Color Legend */}
                      <div className="mt-4 grid grid-cols-2 gap-1.5 border-t border-white/10 pt-3 text-[10px] text-[#D4D6DC]">
                        <span className="flex items-center gap-1.5">
                          <span className="h-2 w-2 rounded-full bg-[#4C9B6B]" />
                          Available
                        </span>
                        <span className="flex items-center gap-1.5">
                          <span className="h-2 w-2 rounded-full bg-[#C45252]" />
                          Sold
                        </span>
                        <span className="flex items-center gap-1.5">
                          <span className="h-2 w-2 rounded-full bg-[#DF8B3F]" />
                          Reserved
                        </span>
                        <span className="flex items-center gap-1.5">
                          <span className="h-2 w-2 rounded-full bg-[#8D9199]" />
                          Not Updated
                        </span>
                      </div>
                    </div>

                    {/* In Technical Survey Mode: Clean CAD Parcel Matrix List */}
                    {vizMode === 'technical' && (
                      <div className="pointer-events-auto max-h-52 overflow-y-auto rounded-xl border border-white/15 bg-[#090E15]/85 p-3 backdrop-blur-xl">
                        <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#5CC8FF]">
                          Survey Plot Index ({matchingPlots.length})
                        </p>
                        <div className="space-y-1">
                          {matchingPlots.map((p) => (
                            <button
                              key={p.id}
                              type="button"
                              onClick={() => handleSelectPlot(p)}
                              className={`flex w-full items-center justify-between rounded px-2.5 py-1.5 text-left text-[11px] transition ${
                                selectedPlotId === p.id
                                  ? 'bg-[#C8A97E] font-semibold text-[#0B0B0C]'
                                  : 'text-[#D4D6DC] hover:bg-white/10'
                              }`}
                            >
                              <span className="truncate">{p.plotNumber}</span>
                              <span className="ml-2 shrink-0 opacity-80">
                                {p.area ?? '—'}
                              </span>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}

          {/* Floating Bottom-Right Glass Camera & Lighting Controls */}
          {isInteractive && (
            <div className="pointer-events-none absolute bottom-4 left-4 right-4 z-20 flex flex-wrap items-center justify-end gap-1.5 sm:left-auto sm:right-6">
              <div className="pointer-events-auto flex flex-wrap items-center gap-1 rounded-full border border-white/15 bg-[#0B0B0C]/78 p-1 shadow-xl backdrop-blur-xl">
                {VIZ_MODES.map((mode) => {
                  const Icon = mode.icon
                  const active = vizMode === mode.id
                  return (
                    <button
                      key={mode.id}
                      type="button"
                      onClick={() => handleChangeVizMode(mode.id)}
                      title={mode.label}
                      aria-label={mode.label}
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-wider transition ${
                        active
                          ? 'bg-[#C8A97E] text-[#0B0B0C]'
                          : 'text-[#F8F5EF]/80 hover:text-[#DFC7A4]'
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      <span className="hidden md:inline">{mode.label}</span>
                    </button>
                  )
                })}

                <span className="mx-0.5 h-4 w-px bg-white/15" />

                <button
                  type="button"
                  onClick={playDroneOrbit}
                  title="Drone Flyover"
                  aria-label="Drone Flyover"
                  className="inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-[#DFC7A4] transition hover:bg-white/10"
                >
                  <Plane className="h-3.5 w-3.5" />
                  <span className="hidden lg:inline">Drone</span>
                </button>
                <button
                  type="button"
                  onClick={playTransformation}
                  title="Land Development Transformation"
                  aria-label="Land Development Transformation"
                  className="inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-[#DFC7A4] transition hover:bg-white/10"
                >
                  <Film className="h-3.5 w-3.5" />
                  <span className="hidden lg:inline">Reveal</span>
                </button>

                <span className="mx-0.5 h-4 w-px bg-white/15" />

                <button
                  type="button"
                  onClick={() => setViewMode('perspective')}
                  title="Isometric 3D View"
                  aria-label="Isometric 3D View"
                  className={`rounded-full p-1.5 transition ${
                    viewMode === 'perspective'
                      ? 'bg-[#C8A97E] text-[#0B0B0C]'
                      : 'text-[#F8F5EF]/80 hover:text-white'
                  }`}
                >
                  <Box className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('top')}
                  title="Top-Down View"
                  aria-label="Top-Down View"
                  className={`rounded-full p-1.5 transition ${
                    viewMode === 'top'
                      ? 'bg-[#C8A97E] text-[#0B0B0C]'
                      : 'text-[#F8F5EF]/80 hover:text-white'
                  }`}
                >
                  <Layers className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleZoom('in')}
                  aria-label="Zoom in"
                  className="rounded-full p-1.5 text-[#F8F5EF]/80 hover:text-white"
                >
                  <ZoomIn className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleZoom('out')}
                  aria-label="Zoom out"
                  className="rounded-full p-1.5 text-[#F8F5EF]/80 hover:text-white"
                >
                  <ZoomOut className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={handleReturnToFullLayout}
                  aria-label="Reset camera"
                  title="Reset Camera"
                  className="rounded-full p-1.5 text-[#DFC7A4] hover:text-white"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={toggleFullscreen}
                  aria-label={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
                  title="Fullscreen"
                  className="rounded-full p-1.5 text-[#F8F5EF]/80 hover:text-white"
                >
                  {isFullscreen ? (
                    <Minimize2 className="h-3.5 w-3.5" />
                  ) : (
                    <Maximize2 className="h-3.5 w-3.5" />
                  )}
                </button>
              </div>
            </div>
          )}

          {/* Project Switch Transition Wipe */}
          <AnimatePresence>
            {transitionInfo && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-[#0B0B0C]/95 px-6 text-center backdrop-blur-md"
              >
                <span className="text-[10px] font-semibold uppercase tracking-[0.28em] text-[#C8A97E]">
                  Loading Masterplan
                </span>
                <h3 className="mt-2 font-serif text-3xl font-medium text-[#F8F5EF] sm:text-5xl">
                  {transitionInfo.name}
                </h3>
                <p className="mt-1.5 text-xs text-[#A59E94]">
                  {transitionInfo.surveyNumbers}
                </p>
                <motion.div
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: 0.45, ease: 'easeOut' }}
                  className="mt-5 h-px w-44 origin-left bg-[#C8A97E]"
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>

      {/* Accessible Parcel Directory Below the Fold */}
      <section className="border-t border-white/10 bg-[#0B0B0C] py-12 text-[#F8F5EF]">
        <div className="mx-auto max-w-[1640px] px-4 sm:px-6">
          <div className="flex flex-col justify-between gap-3 border-b border-white/10 pb-4 sm:flex-row sm:items-center">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#C8A97E]">
                {project.name} · Parcel Index &amp; Source Accuracy
              </span>
              <p className="mt-1 text-xs text-[#A59E94]">
                {project.geometryNote}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setPlanModalOpen(true)}
              className="inline-flex shrink-0 items-center gap-2 rounded-full border border-[#C8A97E]/45 px-4 py-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#DFC7A4] hover:bg-[#C8A97E]/15"
            >
              <FileText className="h-3.5 w-3.5" />
              <span>Open Full 2D Source</span>
            </button>
          </div>

          <div className="mt-5 grid max-h-[280px] gap-2.5 overflow-y-auto pr-1 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-5">
            {matchingPlots.map((plot) => {
              const isSelected = selectedPlotId === plot.id
              return (
                <button
                  key={plot.id}
                  type="button"
                  onClick={() => handleSelectPlot(plot)}
                  className={`flex items-center justify-between rounded-sm border px-3 py-2 text-left text-xs transition ${
                    isSelected
                      ? 'border-[#C8A97E] bg-[#C8A97E]/15 text-[#F8F5EF]'
                      : 'border-white/10 bg-[#141416] text-[#A59E94] hover:border-[#C8A97E]/50 hover:text-[#F8F5EF]'
                  }`}
                >
                  <div className="min-w-0 pr-2">
                    <p className="truncate font-semibold text-[#F8F5EF]">
                      {plot.plotNumber}
                    </p>
                    <p className="truncate text-[11px] text-[#A59E94]">
                      {plot.area ?? 'Refer 2D Plan'}
                    </p>
                  </div>
                  <Eye className="h-3.5 w-3.5 shrink-0 text-[#C8A97E]" />
                </button>
              )
            })}
          </div>
        </div>
      </section>

      {/* Clean Ivory Specification & 2D Survey Sheet */}
      <IvorySurveySheet
        project={project}
        selectedPlot={selectedPlot}
        open={ivorySheetOpen}
        onClose={() => setIvorySheetOpen(false)}
        onEnquirePlot={(p) => setEnquiryPlot(p)}
      />

      {/* Full Original 2D Modal */}
      <OriginalPlanModal
        project={project}
        open={planModalOpen}
        onClose={() => setPlanModalOpen(false)}
      />

      {/* Plot Enquiry Modal */}
      {enquiryPlot && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Enquire about ${enquiryPlot.plotNumber}`}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
        >
          <div className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-sm border border-[#C8A97E]/45 bg-[#141416] p-6 text-[#F8F5EF] shadow-2xl sm:p-8">
            <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-4">
              <div>
                <span className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#C8A97E]">
                  {project.name} · {project.surveyNumbers}
                </span>
                <h3 className="mt-1 font-serif text-2xl font-medium">
                  Enquire: {enquiryPlot.plotNumber}
                </h3>
                {enquiryPlot.area && (
                  <p className="mt-1 text-xs text-[#A59E94]">
                    Verified Area: {enquiryPlot.area}
                    {enquiryPlot.dimensions
                      ? ` · ${enquiryPlot.dimensions}`
                      : ''}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => setEnquiryPlot(null)}
                aria-label="Close enquiry modal"
                className="rounded-sm border border-white/15 p-1.5 text-[#A59E94] transition hover:border-[#C8A97E] hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-6">
              <EnquiryForm
                dark
                propertyId={`${project.id}:${enquiryPlot.id}`}
                propertyName={`${project.name} — ${enquiryPlot.plotNumber}`}
              />
            </div>
          </div>
        </div>
      )}
    </PageTransition>
  )
}
