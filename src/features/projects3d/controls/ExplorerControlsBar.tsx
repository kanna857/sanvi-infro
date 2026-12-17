import {
  Box,
  DraftingCompass,
  Film,
  Layers,
  Maximize2,
  Minimize2,
  Moon,
  Plane,
  RotateCcw,
  Search,
  Sun,
  Sunset,
  ZoomIn,
  ZoomOut,
} from 'lucide-react'
import type {
  CameraViewMode,
  MasterplanPlot,
  PlaybackMode,
  VisualizationMode,
} from '../types'

interface ExplorerControlsBarProps {
  vizMode: VisualizationMode
  onChangeVizMode: (mode: VisualizationMode) => void
  viewMode: CameraViewMode
  onChangeViewMode: (mode: CameraViewMode) => void
  playbackMode: PlaybackMode
  onPlayTransformation: () => void
  onPlayDroneOrbit: () => void
  plotSearch: string
  onChangePlotSearch: (q: string) => void
  matchingPlots: MasterplanPlot[]
  onSelectPlot: (plot: MasterplanPlot) => void
  onZoom: (dir: 'in' | 'out') => void
  onReset: () => void
  isFullscreen: boolean
  onToggleFullscreen: () => void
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

export function ExplorerControlsBar({
  vizMode,
  onChangeVizMode,
  viewMode,
  onChangeViewMode,
  playbackMode,
  onPlayTransformation,
  onPlayDroneOrbit,
  plotSearch,
  onChangePlotSearch,
  matchingPlots,
  onSelectPlot,
  onZoom,
  onReset,
  isFullscreen,
  onToggleFullscreen,
}: ExplorerControlsBarProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-white/10 bg-[#141416] px-3.5 py-2.5">
      {/* Lighting Modes + Cinematic Tours */}
      <div className="flex flex-wrap items-center gap-1.5">
        <div
          role="group"
          aria-label="Visualization modes"
          className="flex flex-wrap items-center gap-1"
        >
          {VIZ_MODES.map((mode) => {
            const Icon = mode.icon
            const active = vizMode === mode.id
            return (
              <button
                key={mode.id}
                type="button"
                onClick={() => onChangeVizMode(mode.id)}
                aria-pressed={active}
                className={`inline-flex items-center gap-1.5 rounded-sm px-2.5 py-1.5 text-[11px] font-semibold uppercase tracking-wider transition ${
                  active
                    ? 'bg-[#C8A97E] text-[#0B0B0C]'
                    : 'border border-white/15 text-[#F8F5EF]/85 hover:border-[#C8A97E] hover:text-[#DFC7A4]'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{mode.label}</span>
              </button>
            )
          })}
        </div>

        <span className="mx-1 hidden h-4 w-px bg-white/15 xl:inline-block" />

        <button
          type="button"
          onClick={onPlayDroneOrbit}
          aria-pressed={playbackMode === 'drone-orbit'}
          className={`inline-flex items-center gap-1.5 rounded-sm px-2.5 py-1.5 text-[11px] font-semibold uppercase tracking-wider transition ${
            playbackMode === 'drone-orbit'
              ? 'bg-[#C8A97E] text-[#0B0B0C]'
              : 'border border-[#C8A97E]/35 text-[#DFC7A4] hover:bg-[#C8A97E]/15'
          }`}
        >
          <Plane className="h-3.5 w-3.5" />
          <span>Drone Flyover</span>
        </button>

        <button
          type="button"
          onClick={onPlayTransformation}
          aria-pressed={playbackMode === 'transformation'}
          className={`inline-flex items-center gap-1.5 rounded-sm px-2.5 py-1.5 text-[11px] font-semibold uppercase tracking-wider transition ${
            playbackMode === 'transformation'
              ? 'bg-[#C8A97E] text-[#0B0B0C]'
              : 'border border-[#C8A97E]/35 text-[#DFC7A4] hover:bg-[#C8A97E]/15'
          }`}
        >
          <Film className="h-3.5 w-3.5" />
          <span>Transformation</span>
        </button>
      </div>

      {/* Plot Search & Camera Controls */}
      <div className="flex flex-wrap items-center gap-1.5">
        <div className="relative">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#C8A97E]" />
          <input
            type="search"
            value={plotSearch}
            onChange={(e) => onChangePlotSearch(e.target.value)}
            placeholder="Search plot..."
            aria-label="Search plot number"
            className="w-32 rounded-sm border border-white/15 bg-[#0B0B0C] py-1.5 pl-8 pr-2 text-xs text-[#F8F5EF] placeholder:text-[#A59E94]/70 focus:border-[#C8A97E] focus:outline-none sm:w-40"
          />
          {plotSearch.trim().length > 0 && (
            <div className="absolute left-0 right-0 top-full z-30 mt-1 max-h-52 overflow-y-auto rounded-sm border border-[#C8A97E]/40 bg-[#0B0B0C] shadow-xl">
              {matchingPlots.length > 0 ? (
                matchingPlots.slice(0, 12).map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      onSelectPlot(p)
                      onChangePlotSearch('')
                    }}
                    className="flex w-full items-center justify-between px-3 py-2 text-left text-xs text-[#F8F5EF] hover:bg-[#C8A97E]/20"
                  >
                    <span className="truncate font-medium">{p.plotNumber}</span>
                    <span className="ml-2 shrink-0 text-[10px] text-[#C8A97E]">
                      {p.area ?? 'View'}
                    </span>
                  </button>
                ))
              ) : (
                <p className="px-3 py-2 text-[11px] text-[#A59E94]">
                  No plot matches
                </p>
              )}
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={() => onChangeViewMode('perspective')}
          className={`inline-flex items-center gap-1 rounded-sm px-2.5 py-1.5 text-[11px] font-semibold uppercase tracking-wider transition ${
            viewMode === 'perspective'
              ? 'bg-[#C8A97E] text-[#0B0B0C]'
              : 'border border-white/15 text-[#F8F5EF] hover:border-[#C8A97E]'
          }`}
        >
          <Box className="h-3.5 w-3.5" />
          <span>Isometric</span>
        </button>
        <button
          type="button"
          onClick={() => onChangeViewMode('top')}
          className={`inline-flex items-center gap-1 rounded-sm px-2.5 py-1.5 text-[11px] font-semibold uppercase tracking-wider transition ${
            viewMode === 'top'
              ? 'bg-[#C8A97E] text-[#0B0B0C]'
              : 'border border-white/15 text-[#F8F5EF] hover:border-[#C8A97E]'
          }`}
        >
          <Layers className="h-3.5 w-3.5" />
          <span>Top</span>
        </button>

        <button
          type="button"
          onClick={() => onZoom('in')}
          aria-label="Zoom in"
          className="rounded-sm border border-white/15 p-1.5 text-[#F8F5EF] transition hover:border-[#C8A97E] hover:text-[#DFC7A4]"
        >
          <ZoomIn className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={() => onZoom('out')}
          aria-label="Zoom out"
          className="rounded-sm border border-white/15 p-1.5 text-[#F8F5EF] transition hover:border-[#C8A97E] hover:text-[#DFC7A4]"
        >
          <ZoomOut className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={onReset}
          aria-label="Reset camera"
          className="inline-flex items-center gap-1 rounded-sm border border-white/15 px-2.5 py-1.5 text-[11px] font-medium text-[#F8F5EF] transition hover:border-[#C8A97E] hover:text-[#DFC7A4]"
        >
          <RotateCcw className="h-3.5 w-3.5 text-[#C8A97E]" />
          <span className="hidden sm:inline">Reset</span>
        </button>
        <button
          type="button"
          onClick={onToggleFullscreen}
          aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
          className="rounded-sm border border-white/15 p-1.5 text-[#F8F5EF] transition hover:border-[#C8A97E] hover:text-[#DFC7A4]"
        >
          {isFullscreen ? (
            <Minimize2 className="h-3.5 w-3.5" />
          ) : (
            <Maximize2 className="h-3.5 w-3.5" />
          )}
        </button>
      </div>
    </div>
  )
}
