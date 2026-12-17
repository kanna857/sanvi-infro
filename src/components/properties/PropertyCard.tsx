import { motion } from 'framer-motion'
import { ArrowRight, CheckCircle2, Clock, MapPin, Maximize2, Tag } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { Property } from '../../types/property'

interface PropertyCardProps {
  property: Property
  index?: number
}

export function PropertyCard({ property, index = 0 }: PropertyCardProps) {
  const coverImage = property.images[0]
  const hasVerifiedApprovals =
    property.approvalStatus === 'Verified Approved' &&
    property.verifiedApprovals.length > 0

  return (
    <motion.article
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{
        duration: 0.55,
        delay: Math.min(index * 0.08, 0.32),
        ease: [0.22, 1, 0.36, 1],
      }}
      className="group flex flex-col overflow-hidden rounded-sm border border-[#0B0B0C]/10 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#C8A97E]/60 hover:shadow-xl hover:shadow-black/5"
    >
      {/* Property Image */}
      <div className="relative aspect-[16/10] overflow-hidden bg-[#141416]">
        <img
          src={coverImage.url}
          alt={coverImage.alt}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B0B0C]/75 via-[#0B0B0C]/15 to-transparent" />

        {/* Top Badges */}
        <div className="absolute left-3.5 right-3.5 top-3.5 flex flex-wrap items-center justify-between gap-2">
          <span className="rounded-sm bg-[#0B0B0C]/85 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#C8A97E] backdrop-blur-sm">
            {property.category}
          </span>
          {property.isDemo && (
            <span className="rounded-sm border border-[#DFC7A4]/60 bg-[#0B0B0C]/85 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#F8F5EF] backdrop-blur-sm">
              Demo Sample
            </span>
          )}
        </div>

        {/* Bottom Overlay Price */}
        <div className="absolute bottom-3.5 left-3.5 right-3.5 flex items-center justify-between text-xs text-[#F8F5EF]">
          <span className="inline-flex items-center gap-1.5 font-medium">
            <Tag className="h-3.5 w-3.5 text-[#C8A97E]" />
            {property.priceLabel}
          </span>
        </div>
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col p-6">
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-serif text-2xl font-semibold leading-snug text-[#0B0B0C] transition-colors group-hover:text-[#9B7B52]">
            {property.name}
          </h3>
        </div>

        <p className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-[#5C5852]">
          <MapPin className="h-3.5 w-3.5 shrink-0 text-[#9B7B52]" />
          <span>{property.location}</span>
        </p>

        <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-[#5C5852]">
          {property.shortSummary}
        </p>

        {/* Specs & Approval Status */}
        <div className="mt-5 space-y-2.5 border-t border-[#0B0B0C]/10 pt-4 text-xs">
          <div className="flex items-center justify-between gap-2 text-[#151515]">
            <span className="inline-flex items-center gap-1.5 text-[#5C5852]">
              <Maximize2 className="h-3.5 w-3.5 text-[#9B7B52]" />
              Size / Area
            </span>
            <span className="font-medium text-right">{property.sizeLabel}</span>
          </div>

          <div className="flex items-center justify-between gap-2">
            <span className="text-[#5C5852]">Approval Status</span>
            {hasVerifiedApprovals ? (
              <div className="flex flex-wrap justify-end gap-1.5">
                {property.verifiedApprovals.map((badge) => (
                  <span
                    key={badge}
                    className="inline-flex items-center gap-1 rounded-sm bg-emerald-950/10 px-2 py-0.5 text-[11px] font-semibold text-emerald-900"
                  >
                    <CheckCircle2 className="h-3 w-3" />
                    {badge} Approved
                  </span>
                ))}
              </div>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-sm bg-[#F1ECE2] px-2.5 py-0.5 text-[11px] font-medium text-[#5C5852]">
                <Clock className="h-3 w-3 text-[#9B7B52]" />
                {property.approvalStatus}
              </span>
            )}
          </div>
        </div>

        <div className="mt-6 pt-2">
          <Link
            to={`/properties/${property.slug}`}
            className="inline-flex w-full items-center justify-center gap-2 rounded-sm bg-[#0B0B0C] px-5 py-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#F8F5EF] transition-all hover:bg-[#1E1E22] hover:text-[#DFC7A4]"
          >
            <span>View Details</span>
            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
      </div>
    </motion.article>
  )
}
