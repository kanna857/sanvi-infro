import { Camera, MapPin, Shield, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { fetchProjectGallery } from '../../lib/supabase'
import type {
  GalleryItemCategory,
  ProjectGalleryItem,
} from '../../features/projects3d/types'

interface RealProjectsGallerySectionProps {
  projectSlug?: string
  dark?: boolean
}

const FILTER_LABELS: { id: 'all' | GalleryItemCategory; label: string }[] = [
  { id: 'all', label: 'All Photographs' },
  { id: 'completed', label: 'Completed Homes' },
  { id: 'before_after', label: 'Before & After' },
  { id: 'progress', label: 'Construction Progress' },
]

export function RealProjectsGallerySection({
  projectSlug,
  dark = false,
}: RealProjectsGallerySectionProps) {
  const [items, setItems] = useState<ProjectGalleryItem[]>([])
  const [filter, setFilter] = useState<'all' | GalleryItemCategory>('all')
  const [showBeforeId, setShowBeforeId] = useState<string | null>(null)
  const [lightbox, setLightbox] = useState<ProjectGalleryItem | null>(null)

  useEffect(() => {
    let active = true
    fetchProjectGallery(projectSlug).then((data) => {
      if (active) setItems(data)
    })
    return () => {
      active = false
    }
  }, [projectSlug])

  const filtered =
    filter === 'all'
      ? items
      : items.filter((item) => item.category === filter)

  return (
    <section
      className={
        dark
          ? 'border-t border-white/10 bg-[#141416] py-20 text-[#F8F5EF]'
          : 'border-t border-[#0B0B0C]/10 bg-[#EFEAE0] py-20 text-[#151515]'
      }
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <span className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#C8A97E]">
              Verified Handover &amp; Site Record
            </span>
            <h2
              className={`mt-2 font-serif text-3xl font-medium sm:text-4xl ${
                dark ? 'text-[#F8F5EF]' : 'text-[#0B0B0C]'
              }`}
            >
              Real Projects &amp; Handed-Over Homes Gallery
            </h2>
            <p
              className={`mt-2 text-sm leading-relaxed ${
                dark ? 'text-[#A59E94]' : 'text-[#5C5852]'
              }`}
            >
              Exclusively authentic site photographs, before-and-after ground
              documentation, and completed handovers uploaded by SANVI INFRA
              PROJECTS.
            </p>
          </div>

          {items.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {FILTER_LABELS.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilter(tab.id)}
                  className={`rounded-full px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] transition ${
                    filter === tab.id
                      ? 'bg-[#C8A97E] text-[#0B0B0C]'
                      : dark
                        ? 'border border-white/15 text-[#D4D6DC] hover:border-[#C8A97E]'
                        : 'border border-[#0B0B0C]/20 text-[#0B0B0C] hover:border-[#C8A97E]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          )}
        </div>

        {filtered.length > 0 ? (
          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((item) => {
              const viewingBefore =
                item.beforeImageUrl && showBeforeId === item.id
              const activeSrc = viewingBefore
                ? item.beforeImageUrl!
                : item.imageUrl
              return (
                <article
                  key={item.id}
                  className={`overflow-hidden rounded-sm border ${
                    dark
                      ? 'border-white/10 bg-[#0B0B0C]'
                      : 'border-[#0B0B0C]/10 bg-white shadow-xs'
                  }`}
                >
                  <div className="relative aspect-[16/10] bg-black">
                    <button
                      type="button"
                      onClick={() => setLightbox(item)}
                      className="h-full w-full"
                    >
                      <img
                        src={activeSrc}
                        alt={item.title}
                        loading="lazy"
                        className="h-full w-full object-cover transition duration-500 hover:scale-[1.03]"
                      />
                    </button>
                    {item.beforeImageUrl && (
                      <button
                        type="button"
                        onClick={() =>
                          setShowBeforeId(viewingBefore ? null : item.id)
                        }
                        className="absolute bottom-3 right-3 rounded-full bg-[#0B0B0C]/85 px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#DFC7A4] backdrop-blur-sm"
                      >
                        {viewingBefore ? 'Showing Before · Switch After' : 'View Before Photo'}
                      </button>
                    )}
                  </div>
                  <div className="p-5">
                    <div className="flex items-center justify-between gap-2 text-[10px] uppercase tracking-wider text-[#9B7B52]">
                      <span>{item.category.replace('_', ' ')}</span>
                      {item.capturedDate && <span>{item.capturedDate}</span>}
                    </div>
                    <h3 className="mt-1.5 font-serif text-xl font-medium">
                      {item.title}
                    </h3>
                    <p
                      className={`mt-1 inline-flex items-center gap-1 text-xs ${
                        dark ? 'text-[#A59E94]' : 'text-[#5C5852]'
                      }`}
                    >
                      <MapPin className="h-3 w-3 text-[#C8A97E]" />
                      <span>{item.location}</span>
                    </p>
                    <p
                      className={`mt-2.5 text-xs leading-relaxed ${
                        dark ? 'text-[#D4D6DC]' : 'text-[#5C5852]'
                      }`}
                    >
                      {item.description}
                    </p>
                  </div>
                </article>
              )
            })}
          </div>
        ) : (
          <div
            className={`mt-10 rounded-sm border p-8 sm:p-10 ${
              dark
                ? 'border-[#C8A97E]/30 bg-[#0B0B0C]'
                : 'border-[#0B0B0C]/12 bg-white'
            }`}
          >
            <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
              <div className="max-w-2xl">
                <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#C8A97E]">
                  <Camera className="h-4 w-4" />
                  <span>Genuine Photographs Policy</span>
                </div>
                <h3 className="mt-2 font-serif text-2xl font-medium">
                  Completed Projects &amp; Before/After Site Photos Ready for Upload
                </h3>
                <p
                  className={`mt-2 text-sm leading-relaxed ${
                    dark ? 'text-[#A59E94]' : 'text-[#5C5852]'
                  }`}
                >
                  To maintain complete authenticity, SANVI INFRA PROJECTS never
                  displays stock or fabricated handover photographs. Actual site
                  progress, before-and-after ground transformations, and
                  completed home photos added through the Admin Dashboard appear
                  here automatically.
                </p>
              </div>
              <Link
                to="/admin"
                className="inline-flex shrink-0 items-center gap-2 rounded-full border border-[#C8A97E]/50 px-5 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-[#9B7B52] transition hover:bg-[#C8A97E] hover:text-[#0B0B0C]"
              >
                <Shield className="h-3.5 w-3.5" />
                <span>Admin Photo Upload</span>
              </Link>
            </div>
          </div>
        )}
      </div>

      {lightbox && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setLightbox(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-4xl overflow-hidden rounded-sm border border-[#C8A97E]/40 bg-[#0B0B0C] text-[#F8F5EF]"
          >
            <button
              type="button"
              onClick={() => setLightbox(null)}
              aria-label="Close photo"
              className="absolute right-3 top-3 z-10 rounded-full bg-black/75 p-2 text-white"
            >
              <X className="h-4 w-4" />
            </button>
            <img
              src={lightbox.imageUrl}
              alt={lightbox.title}
              className="max-h-[75vh] w-full object-contain"
            />
            <div className="p-5">
              <p className="font-serif text-2xl">{lightbox.title}</p>
              <p className="mt-1 text-xs text-[#A59E94]">{lightbox.location}</p>
              <p className="mt-2 text-sm text-[#D4D6DC]">
                {lightbox.description}
              </p>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
