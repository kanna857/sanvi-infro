interface BrandMarkProps {
  light?: boolean
  compact?: boolean
}

export function BrandMark({ light = false, compact = false }: BrandMarkProps) {
  return (
    <div className="inline-flex items-center gap-3 select-none">
      <div
        className={`flex h-10 w-10 items-center justify-center rounded-sm border transition-colors ${
          light
            ? 'border-[#C8A97E]/50 bg-[#0B0B0C]/80'
            : 'border-[#C8A97E]/60 bg-[#0B0B0C]'
        }`}
      >
        <svg
          viewBox="0 0 40 40"
          className="h-6 w-6"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M8 31V15L20 7L32 15V31"
            stroke="#C8A97E"
            strokeWidth="1.75"
            strokeLinecap="square"
          />
          <path
            d="M15 31V20.5L20 17L25 20.5V31"
            stroke="#F8F5EF"
            strokeWidth="1.5"
            strokeLinecap="square"
          />
          <path d="M5 31H35" stroke="#C8A97E" strokeWidth="1.5" />
        </svg>
      </div>
      {!compact && (
        <div className="flex flex-col leading-none">
          <span
            className={`font-serif text-lg sm:text-xl font-semibold tracking-[0.14em] ${
              light ? 'text-[#F8F5EF]' : 'text-[#0B0B0C]'
            }`}
          >
            SANVI
          </span>
          <span
            className={`mt-1 text-[9px] sm:text-[10px] font-medium tracking-[0.28em] uppercase ${
              light ? 'text-[#C8A97E]' : 'text-[#9B7B52]'
            }`}
          >
            INFRA PROJECTS
          </span>
        </div>
      )}
    </div>
  )
}
