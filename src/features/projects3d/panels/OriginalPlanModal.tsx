import { ExternalLink, X, ZoomIn, ZoomOut } from 'lucide-react'
import { useState } from 'react'
import type { MasterplanProject } from '../types'

interface OriginalPlanModalProps {
  project: MasterplanProject
  open: boolean
  onClose: () => void
}

export function OriginalPlanModal({
  project,
  open,
  onClose,
}: OriginalPlanModalProps) {
  const [zoomed, setZoomed] = useState(false)

  if (!open) return null

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Original 2D Layout — ${project.name}`}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
    >
      <div className="flex max-h-[92vh] w-full max-w-6xl flex-col overflow-hidden rounded-sm border border-[#C8A97E]/40 bg-[#0B0B0C] text-[#F8F5EF] shadow-2xl">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-5 py-4">
          <div>
            <span className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#C8A97E]">
              Original 2D Reference Source
            </span>
            <h3 className="font-serif text-2xl font-medium text-[#F8F5EF]">
              {project.name} — {project.surveyNumbers}
            </h3>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setZoomed((prev) => !prev)}
              className="inline-flex items-center gap-1.5 rounded-sm border border-white/20 px-3 py-2 text-xs font-medium text-[#F8F5EF] transition hover:border-[#C8A97E]"
            >
              {zoomed ? (
                <>
                  <ZoomOut className="h-3.5 w-3.5 text-[#C8A97E]" />
                  <span>Fit Screen</span>
                </>
              ) : (
                <>
                  <ZoomIn className="h-3.5 w-3.5 text-[#C8A97E]" />
                  <span>Zoom 100%</span>
                </>
              )}
            </button>
            <a
              href={project.originalPlanUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-sm bg-[#C8A97E] px-3.5 py-2 text-xs font-semibold uppercase tracking-wider text-[#0B0B0C] transition hover:bg-[#DFC7A4]"
            >
              <span>
                Open {project.originalPlanType === 'pdf' ? 'PDF' : 'Image'}
              </span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close 2D layout modal"
              className="rounded-sm border border-white/20 p-2 text-[#A59E94] transition hover:border-[#C8A97E] hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-auto bg-[#141416] p-4 sm:p-6">
          <div className="flex min-h-full items-center justify-center">
            <img
              src={project.originalPlanPreviewUrl}
              alt={`Original 2D layout plan for ${project.name}`}
              className={
                zoomed
                  ? 'max-w-none rounded-sm border border-white/10 bg-white'
                  : 'max-h-[72vh] w-auto max-w-full rounded-sm border border-white/10 bg-white object-contain'
              }
            />
          </div>
        </div>
      </div>
    </div>
  )
}
