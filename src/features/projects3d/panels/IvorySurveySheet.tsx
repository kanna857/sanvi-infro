import { ArrowLeft, ExternalLink, MessageCircle, Phone, Send, X } from 'lucide-react'
import { useState } from 'react'
import { BRAND_INFO, buildWhatsAppUrl } from '../../../data/brand'
import type { MasterplanPlot, MasterplanProject } from '../types'

interface IvorySurveySheetProps {
  project: MasterplanProject
  selectedPlot: MasterplanPlot | null
  open: boolean
  onClose: () => void
  onEnquirePlot: (plot: MasterplanPlot) => void
}

/**
 * Clean warm-ivory editorial specification & 2D survey sheet
 * inspired by the final specification view in the reference video.
 */
export function IvorySurveySheet({
  project,
  selectedPlot,
  open,
  onClose,
  onEnquirePlot,
}: IvorySurveySheetProps) {
  const [zoomed, setZoomed] = useState(false)

  if (!open) return null

  const title = selectedPlot ? selectedPlot.plotNumber : `${project.name} Masterplan`
  const whatsAppMsg = selectedPlot
    ? `Hello SANVI INFRA PROJECTS, I am enquiring about ${project.name} (${project.surveyNumbers}) — ${selectedPlot.plotNumber}${selectedPlot.area ? ` (${selectedPlot.area})` : ''}. Please share verified details.`
    : `Hello SANVI INFRA PROJECTS, I would like verified layout details for ${project.name} (${project.surveyNumbers}).`

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`2D Survey Sheet — ${title}`}
      className="fixed inset-0 z-50 overflow-y-auto bg-[#F8F5EF] text-[#151515]"
    >
      <div className="mx-auto flex min-h-screen max-w-[1600px] flex-col px-4 py-6 sm:px-8 lg:py-10">
        {/* Top Return Bar */}
        <div className="flex items-center justify-between border-b border-[#0B0B0C]/10 pb-5">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-2 rounded-full border border-[#0B0B0C]/20 px-4 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#0B0B0C] transition hover:border-[#0B0B0C]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to 3D Explorer</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close survey sheet"
            className="rounded-full border border-[#0B0B0C]/15 p-2 text-[#5C5852] transition hover:border-[#0B0B0C] hover:text-[#0B0B0C]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Split Editorial Specification + 2D Source Plan */}
        <div className="grid flex-1 items-center gap-10 py-8 lg:grid-cols-12">
          {/* Left Specs */}
          <div className="space-y-8 lg:col-span-5">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#9B7B52]">
                {project.name} · {project.surveyNumbers}
              </p>
              <h2 className="mt-2 font-serif text-4xl font-medium text-[#0B0B0C] sm:text-5xl">
                {title}
              </h2>
              <p className="mt-2 text-sm text-[#5C5852]">
                {selectedPlot?.block
                  ? `${selectedPlot.block} · ${project.location}`
                  : project.location}
              </p>
            </div>

            {selectedPlot ? (
              <div className="space-y-6 border-y border-[#0B0B0C]/10 py-6">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#5C5852]">
                    Verified Plot Area
                  </p>
                  <p className="mt-1 font-serif text-4xl font-medium text-[#0B0B0C]">
                    {selectedPlot.area ?? 'Refer 2D Source Plan'}
                  </p>
                </div>

                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#5C5852]">
                    Verified Dimensions
                  </p>
                  <p className="mt-1 font-serif text-2xl text-[#0B0B0C]">
                    {selectedPlot.dimensions ??
                      'Not reliably legible in source image'}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-2 text-sm">
                  <span className="text-[#5C5852]">Availability Status</span>
                  <span className="rounded-full border border-[#0B0B0C]/20 bg-[#EFEAE0] px-3.5 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-[#0B0B0C]">
                    {selectedPlot.status} — Details updated soon
                  </span>
                </div>
              </div>
            ) : (
              <dl className="divide-y divide-[#0B0B0C]/10 border-y border-[#0B0B0C]/10">
                {project.areaStatement.map((row) => (
                  <div
                    key={row.label}
                    className="flex items-center justify-between py-3.5 text-sm"
                  >
                    <dt className="text-[#5C5852]">{row.label}</dt>
                    <dd className="font-semibold text-[#0B0B0C]">{row.value}</dd>
                  </div>
                ))}
              </dl>
            )}

            <p className="text-xs leading-relaxed text-[#5C5852]">
              {project.geometryNote}
            </p>

            {/* Actions */}
            <div className="space-y-3">
              {selectedPlot && (
                <button
                  type="button"
                  onClick={() => {
                    onClose()
                    onEnquirePlot(selectedPlot)
                  }}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#0B0B0C] px-6 py-4 text-xs font-semibold uppercase tracking-[0.2em] text-[#F8F5EF] transition hover:bg-[#1E1E22]"
                >
                  <Send className="h-3.5 w-3.5 text-[#C8A97E]" />
                  <span>Book a Visit / Enquire</span>
                </button>
              )}

              <div className="grid gap-3 sm:grid-cols-2">
                <a
                  href={buildWhatsAppUrl(whatsAppMsg)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-[#0B0B0C]/25 px-5 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-[#0B0B0C] transition hover:border-[#0B0B0C]"
                >
                  <MessageCircle className="h-3.5 w-3.5 text-[#9B7B52]" />
                  <span>WhatsApp</span>
                </a>
                <a
                  href={BRAND_INFO.telHref}
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-[#0B0B0C]/25 px-5 py-3 text-xs font-semibold text-[#0B0B0C] transition hover:border-[#0B0B0C]"
                >
                  <Phone className="h-3.5 w-3.5 text-[#9B7B52]" />
                  <span>{BRAND_INFO.phoneDisplay}</span>
                </a>
              </div>

              <a
                href={project.originalPlanUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-full items-center justify-center gap-2 pt-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#9B7B52] underline hover:text-[#0B0B0C]"
              >
                <span>
                  Download / Open Original{' '}
                  {project.originalPlanType === 'pdf' ? 'PDF' : 'Image'}
                </span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>

          {/* Right 2D Plan Canvas */}
          <div className="lg:col-span-7">
            <div className="overflow-hidden rounded-sm border border-[#0B0B0C]/15 bg-white p-4 shadow-lg">
              <div className="mb-3 flex items-center justify-between text-xs text-[#5C5852]">
                <span className="font-semibold uppercase tracking-[0.18em]">
                  Original 2D Reference Layout
                </span>
                <button
                  type="button"
                  onClick={() => setZoomed((z) => !z)}
                  className="rounded-full border border-[#0B0B0C]/20 px-3 py-1 text-[11px] font-semibold text-[#0B0B0C] hover:border-[#0B0B0C]"
                >
                  {zoomed ? 'Fit View' : 'Zoom 100%'}
                </button>
              </div>
              <div className="max-h-[70vh] overflow-auto bg-[#F8F5EF] p-2">
                <img
                  src={project.originalPlanPreviewUrl}
                  alt={`Original 2D layout for ${project.name}`}
                  className={
                    zoomed
                      ? 'max-w-none'
                      : 'mx-auto max-h-[65vh] w-auto max-w-full object-contain'
                  }
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
