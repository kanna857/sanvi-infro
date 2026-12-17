import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, Compass } from 'lucide-react'
import { BRAND_INFO } from '../../../data/brand'
import { TRANSFORMATION_STAGES } from '../controls/dronePaths'
import type { MasterplanProject, PlaybackMode } from '../types'

interface CinematicIntroOverlayProps {
  project: MasterplanProject
  playbackMode: PlaybackMode
  stageIndex: number
  onSkip: () => void
}

/**
 * Unobstructed floating cinematic HUD displayed during the Drone Flyover
 * and 8-Stage Land Development Transformation. Never dims or blocks the 3D scene.
 */
export function CinematicIntroOverlay({
  project,
  playbackMode,
  stageIndex,
  onSkip,
}: CinematicIntroOverlayProps) {
  const active = playbackMode !== 'interactive'
  const stage =
    TRANSFORMATION_STAGES[stageIndex] ?? TRANSFORMATION_STAGES[0]

  return (
    <AnimatePresence>
      {active && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35 }}
          className="pointer-events-none absolute inset-0 z-20 flex flex-col justify-between p-4 sm:p-6"
        >
          {/* Top Floating Pill + Skip Action */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="pointer-events-auto inline-flex items-center gap-2.5 rounded-sm border border-[#C8A97E]/45 bg-[#0B0B0C]/80 px-3.5 py-2 backdrop-blur-md">
              <Compass className="h-3.5 w-3.5 text-[#C8A97E]" />
              <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#DFC7A4]">
                {playbackMode === 'transformation'
                  ? 'Proposed Layout Transformation · Visualization'
                  : 'Aerial Drone Flyover'}
              </span>
            </div>

            <button
              type="button"
              onClick={onSkip}
              className="pointer-events-auto inline-flex items-center gap-2 rounded-sm bg-[#C8A97E] px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#0B0B0C] shadow-lg transition hover:bg-[#DFC7A4]"
            >
              <span>
                {playbackMode === 'transformation'
                  ? 'Skip & Explore 3D'
                  : 'Enter Explorer'}
              </span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Bottom-Left Compact Cinematic Caption & Stage Progress */}
          <div className="max-w-lg rounded-sm border border-[#C8A97E]/40 bg-[#0B0B0C]/82 p-4 text-[#F8F5EF] shadow-2xl backdrop-blur-md sm:p-5">
            <div className="flex items-center justify-between gap-3">
              <p className="text-[10px] font-semibold uppercase tracking-[0.26em] text-[#C8A97E]">
                {BRAND_INFO.name} · {project.name}
              </p>
              <span className="text-[10px] font-medium text-[#A59E94]">
                {project.surveyNumbers}
              </span>
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={stage.code}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.25 }}
                className="mt-2"
              >
                <p className="font-serif text-xl font-medium text-[#F8F5EF] sm:text-2xl">
                  {playbackMode === 'transformation'
                    ? `${stage.code} · ${stage.title}`
                    : `${project.name} — Aerial Overview`}
                </p>
                <p className="mt-0.5 text-xs text-[#DFC7A4]">
                  {playbackMode === 'transformation'
                    ? stage.subtitle
                    : BRAND_INFO.tagline}
                </p>
              </motion.div>
            </AnimatePresence>

            {playbackMode === 'transformation' && (
              <div className="mt-3.5 grid grid-cols-8 gap-1">
                {TRANSFORMATION_STAGES.map((item) => (
                  <div
                    key={item.code}
                    className={`h-1 rounded-full transition-colors duration-300 ${
                      item.index <= stageIndex
                        ? 'bg-[#C8A97E]'
                        : 'bg-white/15'
                    }`}
                  />
                ))}
              </div>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
