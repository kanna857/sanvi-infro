import {
  Building,
  Compass,
  FileText,
  MapPin,
  MessageCircle,
  Phone,
  RotateCcw,
  Send,
  X,
} from 'lucide-react'
import { BRAND_INFO, buildWhatsAppUrl } from '../../../data/brand'
import type { MasterplanPlot, MasterplanProject } from '../types'

interface PlotInfoPanelProps {
  project: MasterplanProject
  selectedPlot: MasterplanPlot | null
  showBuildingPreview: boolean
  onToggleBuildingPreview: () => void
  onReturnToFullLayout: () => void
  onEnquirePlot: (plot: MasterplanPlot) => void
  onOpenOriginalPlan: () => void
}

const STATUS_BADGE: Record<
  MasterplanPlot['status'],
  { label: string; dotClass: string; classes: string; message: string }
> = {
  'Not Updated': {
    label: 'Not Updated',
    dotClass: 'bg-[#8B8E94]',
    classes: 'border-[#8B8E94]/45 bg-[#8B8E94]/15 text-[#D4D6DC]',
    message: 'Availability details will be updated soon.',
  },
  Available: {
    label: 'Available',
    dotClass: 'bg-[#3D8B5E]',
    classes: 'border-[#3D8B5E]/50 bg-[#3D8B5E]/20 text-emerald-300',
    message: 'This plot is currently available for enquiry.',
  },
  Reserved: {
    label: 'Reserved',
    dotClass: 'bg-[#D9843B]',
    classes: 'border-[#D9843B]/50 bg-[#D9843B]/20 text-amber-300',
    message: 'This plot is currently reserved.',
  },
  Sold: {
    label: 'Sold',
    dotClass: 'bg-[#B84A4A]',
    classes: 'border-[#B84A4A]/50 bg-[#B84A4A]/20 text-red-300',
    message: 'This plot has been sold.',
  },
}

function StatusLegend() {
  return (
    <div className="rounded-sm border border-white/10 bg-[#0B0B0C] p-3.5">
      <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#C8A97E]">
        Plot Status Legend
      </p>
      <div className="mt-2.5 grid grid-cols-2 gap-2 text-[11px] text-[#D4D6DC]">
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-[#3D8B5E]" />
          <span>Available</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-[#D9843B]" />
          <span>Reserved</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-[#B84A4A]" />
          <span>Sold</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-[#8B8E94]" />
          <span>Not Updated</span>
        </div>
      </div>
    </div>
  )
}

export function PlotInfoPanel({
  project,
  selectedPlot,
  showBuildingPreview,
  onToggleBuildingPreview,
  onReturnToFullLayout,
  onEnquirePlot,
  onOpenOriginalPlan,
}: PlotInfoPanelProps) {
  if (!selectedPlot) {
    return (
      <div className="flex h-full flex-col justify-between rounded-sm border border-[#C8A97E]/30 bg-[#141416] p-5 text-[#F8F5EF]">
        <div className="space-y-4">
          <div>
            <span className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#C8A97E]">
              Plot Information
            </span>
            <h2 className="mt-1.5 font-serif text-2xl font-medium text-[#F8F5EF]">
              Select Any Plot
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-[#A59E94]">
              Hover to preview plot numbers or click any parcel to zoom in,
              inspect verified dimensions/area, and preview an optional
              illustrative structure.
            </p>
          </div>

          <div className="space-y-2.5 border-t border-white/10 pt-4 text-xs">
            <div className="flex items-start gap-2.5">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#C8A97E]" />
              <div>
                <p className="font-semibold text-[#F8F5EF]">{project.name}</p>
                <p className="text-[#A59E94]">{project.location}</p>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <Compass className="mt-0.5 h-4 w-4 shrink-0 text-[#C8A97E]" />
              <div>
                <p className="font-semibold text-[#F8F5EF]">
                  {project.surveyNumbers}
                </p>
                <p className="text-[#A59E94]">{project.layoutType}</p>
              </div>
            </div>
          </div>

          <StatusLegend />

          <div className="rounded-sm border border-white/10 bg-[#0B0B0C] p-3.5">
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#C8A97E]">
              Source Area Statement
            </p>
            <dl className="mt-2.5 space-y-1.5 text-xs">
              {project.areaStatement.map((row) => (
                <div
                  key={row.label}
                  className="flex items-center justify-between gap-2"
                >
                  <dt className="text-[#A59E94]">{row.label}</dt>
                  <dd className="text-right font-medium text-[#F8F5EF]">
                    {row.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>

        <div className="mt-5 space-y-2 border-t border-white/10 pt-4">
          <button
            type="button"
            onClick={onOpenOriginalPlan}
            className="inline-flex w-full items-center justify-center gap-2 rounded-sm border border-[#C8A97E]/45 px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#DFC7A4] transition hover:bg-[#C8A97E]/15"
          >
            <FileText className="h-3.5 w-3.5" />
            <span>Open Original 2D Plan</span>
          </button>
          <a
            href={buildWhatsAppUrl(
              `Hello SANVI INFRA PROJECTS, I would like information about the ${project.name} layout (${project.surveyNumbers}).`,
            )}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex w-full items-center justify-center gap-2 rounded-sm bg-[#C8A97E] px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#0B0B0C] transition hover:bg-[#DFC7A4]"
          >
            <MessageCircle className="h-3.5 w-3.5" />
            <span>WhatsApp Project Desk</span>
          </a>
        </div>
      </div>
    )
  }

  const statusMeta = STATUS_BADGE[selectedPlot.status]
  const whatsAppMsg = `Hello SANVI INFRA PROJECTS, I am enquiring about ${project.name} (${project.surveyNumbers}) — ${selectedPlot.plotNumber}${selectedPlot.area ? ` (${selectedPlot.area})` : ''}. Please share verified availability and details.`

  return (
    <div className="flex h-full flex-col justify-between rounded-sm border border-[#C8A97E]/55 bg-[#141416] p-5 text-[#F8F5EF] shadow-xl">
      <div className="space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#C8A97E]">
              {project.name}
            </span>
            <h2 className="mt-1 font-serif text-2xl font-medium text-[#F8F5EF] sm:text-3xl">
              {selectedPlot.plotNumber}
            </h2>
            {selectedPlot.block && (
              <p className="mt-0.5 text-xs text-[#A59E94]">
                {selectedPlot.block}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onReturnToFullLayout}
            aria-label="Return to full layout"
            className="rounded-sm border border-white/15 p-1.5 text-[#A59E94] transition hover:border-[#C8A97E] hover:text-[#F8F5EF]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div>
          <span
            className={`inline-flex items-center gap-2 rounded-sm border px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] ${statusMeta.classes}`}
          >
            <span className={`h-2 w-2 rounded-full ${statusMeta.dotClass}`} />
            {statusMeta.label}
          </span>
          <p className="mt-2 text-xs leading-relaxed text-[#DFC7A4]">
            {statusMeta.message}
          </p>
        </div>

        <dl className="space-y-2.5 rounded-sm border border-white/10 bg-[#0B0B0C] p-3.5 text-xs">
          <div className="flex items-start justify-between gap-2">
            <dt className="text-[#A59E94]">Project</dt>
            <dd className="text-right font-medium text-[#F8F5EF]">
              {project.name}
            </dd>
          </div>
          <div className="flex items-start justify-between gap-2">
            <dt className="text-[#A59E94]">Plot Number</dt>
            <dd className="text-right font-medium text-[#F8F5EF]">
              {selectedPlot.plotNumber}
            </dd>
          </div>
          <div className="flex items-start justify-between gap-2">
            <dt className="text-[#A59E94]">Verified Area</dt>
            <dd className="text-right font-medium text-[#F8F5EF]">
              {selectedPlot.area ?? 'Not verified in source'}
            </dd>
          </div>
          <div className="flex items-start justify-between gap-2">
            <dt className="text-[#A59E94]">Verified Dimensions</dt>
            <dd className="text-right font-medium text-[#F8F5EF]">
              {selectedPlot.dimensions ?? 'Not verified in source'}
            </dd>
          </div>
          {selectedPlot.price && (
            <div className="flex items-start justify-between gap-2">
              <dt className="text-[#A59E94]">Price</dt>
              <dd className="text-right font-semibold text-[#C8A97E]">
                {selectedPlot.price}
              </dd>
            </div>
          )}
        </dl>

        {/* Optional Illustrative Building Concept */}
        <div className="rounded-sm border border-white/10 bg-[#0B0B0C] p-3">
          <button
            type="button"
            onClick={onToggleBuildingPreview}
            aria-pressed={showBuildingPreview}
            className={`inline-flex w-full items-center justify-center gap-2 rounded-sm px-3 py-2 text-xs font-semibold uppercase tracking-[0.14em] transition ${
              showBuildingPreview
                ? 'bg-[#C8A97E] text-[#0B0B0C]'
                : 'border border-white/15 text-[#F8F5EF] hover:border-[#C8A97E] hover:text-[#DFC7A4]'
            }`}
          >
            <Building className="h-3.5 w-3.5" />
            <span>
              {showBuildingPreview
                ? 'Hide Illustrative Concept'
                : 'Illustrative Building Concept'}
            </span>
          </button>
          <p className="mt-1.5 text-[10px] leading-snug text-[#A59E94]">
            Illustrative building concept only — not an approved construction or
            included with the plot. Rotate to inspect.
          </p>
        </div>

        <button
          type="button"
          onClick={onReturnToFullLayout}
          className="inline-flex w-full items-center justify-center gap-2 rounded-sm border border-white/15 bg-[#0B0B0C] px-3 py-2 text-xs font-medium uppercase tracking-[0.15em] text-[#DFC7A4] transition hover:border-[#C8A97E]"
        >
          <RotateCcw className="h-3.5 w-3.5 text-[#C8A97E]" />
          <span>Return to Full Layout</span>
        </button>

        <StatusLegend />
      </div>

      <div className="mt-4 space-y-2 border-t border-white/10 pt-4">
        <button
          type="button"
          onClick={() => onEnquirePlot(selectedPlot)}
          className="inline-flex w-full items-center justify-center gap-2 rounded-sm bg-[#C8A97E] px-4 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-[#0B0B0C] transition hover:bg-[#DFC7A4]"
        >
          <Send className="h-3.5 w-3.5" />
          <span>Enquire Now</span>
        </button>

        <div className="grid grid-cols-2 gap-2">
          <a
            href={buildWhatsAppUrl(whatsAppMsg)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-1.5 rounded-sm border border-[#C8A97E]/45 px-2.5 py-2.5 text-[11px] font-semibold uppercase tracking-wider text-[#DFC7A4] transition hover:bg-[#C8A97E]/15"
          >
            <MessageCircle className="h-3.5 w-3.5" />
            <span>WhatsApp</span>
          </a>
          <a
            href={BRAND_INFO.telHref}
            className="inline-flex items-center justify-center gap-1.5 rounded-sm border border-white/15 px-2.5 py-2.5 text-[11px] font-semibold text-[#F8F5EF] transition hover:border-[#C8A97E]"
          >
            <Phone className="h-3.5 w-3.5 text-[#C8A97E]" />
            <span>{BRAND_INFO.phoneDisplay}</span>
          </a>
        </div>
      </div>
    </div>
  )
}
