import { MessageCircle, Phone } from 'lucide-react'
import { BRAND_INFO, buildWhatsAppUrl } from '../../data/brand'

export function FloatingActions() {
  return (
    <div
      className="fixed bottom-5 right-5 z-40 flex flex-col gap-2.5"
      aria-label="Quick contact actions"
    >
      <a
        href={BRAND_INFO.telHref}
        aria-label={`Call ${BRAND_INFO.name} at ${BRAND_INFO.phoneDisplay}`}
        className="group flex h-12 w-12 items-center justify-center rounded-full border border-[#C8A97E]/50 bg-[#0B0B0C] text-[#C8A97E] shadow-xl shadow-black/30 transition hover:scale-105 hover:border-[#C8A97E] sm:h-auto sm:w-auto sm:gap-2 sm:rounded-sm sm:px-4 sm:py-2.5"
      >
        <Phone className="h-4 w-4" />
        <span className="hidden text-xs font-semibold tracking-wider text-[#F8F5EF] sm:inline">
          {BRAND_INFO.phoneDisplay}
        </span>
      </a>
      <a
        href={buildWhatsAppUrl()}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat on WhatsApp with SANVI INFRA PROJECTS"
        className="flex h-12 w-12 items-center justify-center rounded-full bg-[#C8A97E] text-[#0B0B0C] shadow-xl shadow-black/30 transition hover:scale-105 hover:bg-[#DFC7A4] sm:h-auto sm:w-auto sm:gap-2 sm:rounded-sm sm:px-4 sm:py-2.5"
      >
        <MessageCircle className="h-4 w-4" />
        <span className="hidden text-xs font-semibold uppercase tracking-wider sm:inline">
          WhatsApp
        </span>
      </a>
    </div>
  )
}
