import { AlertCircle, RefreshCw, Search, SlidersHorizontal } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { PageTransition } from '../components/common/PageTransition'
import { SectionHeader } from '../components/common/SectionHeader'
import { SEO } from '../components/common/SEO'
import { PropertyCard } from '../components/properties/PropertyCard'
import { PROPERTY_CATEGORIES } from '../data/properties'
import { fetchProperties } from '../lib/supabase'
import type { Property, PropertyCategory } from '../types/property'

type FilterCategory = 'All' | PropertyCategory

export function PropertiesPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const initialCategory = searchParams.get('category') as FilterCategory | null

  const [selectedCategory, setSelectedCategory] = useState<FilterCategory>(
    initialCategory &&
      (['All', ...PROPERTY_CATEGORIES] as string[]).includes(initialCategory)
      ? initialCategory
      : 'All',
  )
  const [searchQuery, setSearchQuery] = useState('')
  const [properties, setProperties] = useState<Property[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  async function retryLoad() {
    setLoading(true)
    setError(null)
    try {
      const result = await fetchProperties()
      setProperties(result.properties)
    } catch {
      setError('Unable to load property portfolio right now. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    let active = true
    fetchProperties()
      .then((result) => {
        if (!active) return
        setProperties(result.properties)
        setError(null)
      })
      .catch(() => {
        if (!active) return
        setError(
          'Unable to load property portfolio right now. Please try again.',
        )
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  function handleCategoryChange(category: FilterCategory) {
    setSelectedCategory(category)
    if (category === 'All') {
      searchParams.delete('category')
      setSearchParams(searchParams, { replace: true })
    } else {
      setSearchParams({ category }, { replace: true })
    }
  }

  const filteredProperties = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return properties.filter((item) => {
      const matchesCategory =
        selectedCategory === 'All' || item.category === selectedCategory
      const matchesSearch =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.location.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.shortSummary.toLowerCase().includes(q)
      return matchesCategory && matchesSearch
    })
  }, [properties, selectedCategory, searchQuery])

  const availableCategories = useMemo<FilterCategory[]>(() => {
    const present = new Set(properties.map((p) => p.category))
    return ['All', ...Array.from(present)]
  }, [properties])

  return (
    <PageTransition>
      <SEO
        title="Properties | SANVI INFRA PROJECTS — Hyderabad Plots & Real Estate"
        description="Explore Residential Plots, Commercial Properties, Open Plots, and Residential Projects by SANVI INFRA PROJECTS in Hyderabad, Telangana."
      />

      {/* Header */}
      <section className="bg-[#0B0B0C] pb-16 pt-36 text-[#F8F5EF]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeader
            dark
            eyebrow="Original Developments"
            title="Bypass Kalvakuthi & Manneguda"
            subtitle="Explore SANVI INFRA PROJECTS’ developments sourced directly from our layout drawings."
          />

          {/* Search + Category Filter Bar */}
          <div className="mt-10 space-y-5 rounded-sm border border-[#C8A97E]/25 bg-[#141416] p-5 sm:p-6">
            <div className="relative">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#C8A97E]" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by property name, corridor, or category..."
                aria-label="Search properties"
                className="w-full rounded-sm border border-white/15 bg-[#0B0B0C] py-3 pl-11 pr-4 text-sm text-[#F8F5EF] placeholder:text-[#A59E94]/70 focus:border-[#C8A97E] focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="mr-1 inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#A59E94]">
                <SlidersHorizontal className="h-3.5 w-3.5 text-[#C8A97E]" />
                Filter:
              </span>
              {availableCategories.map(
                (category) => {
                  const active = selectedCategory === category
                  return (
                    <button
                      key={category}
                      type="button"
                      onClick={() => handleCategoryChange(category)}
                      className={`rounded-sm px-4 py-2 text-xs font-semibold uppercase tracking-[0.16em] transition ${
                        active
                          ? 'bg-[#C8A97E] text-[#0B0B0C]'
                          : 'border border-white/15 bg-[#0B0B0C] text-[#F8F5EF]/80 hover:border-[#C8A97E]/60 hover:text-[#DFC7A4]'
                      }`}
                    >
                      {category}
                    </button>
                  )
                },
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Catalog Grid */}
      <section className="bg-[#F8F5EF] py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {loading ? (
            <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
              {[0, 1, 2, 3].map((idx) => (
                <div
                  key={idx}
                  className="h-[460px] animate-pulse rounded-sm border border-[#0B0B0C]/10 bg-white/70"
                />
              ))}
            </div>
          ) : error ? (
            <div className="rounded-sm border border-red-300 bg-red-50 p-8 text-center">
              <AlertCircle className="mx-auto h-8 w-8 text-red-600" />
              <p className="mt-3 text-sm font-medium text-red-900">{error}</p>
              <button
                type="button"
                onClick={retryLoad}
                className="mt-4 inline-flex items-center gap-2 rounded-sm bg-[#0B0B0C] px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-[#F8F5EF]"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Retry
              </button>
            </div>
          ) : filteredProperties.length === 0 ? (
            <div className="rounded-sm border border-[#0B0B0C]/15 bg-white p-12 text-center">
              <h3 className="font-serif text-2xl font-medium text-[#0B0B0C]">
                No matching properties found
              </h3>
              <p className="mt-2 text-sm text-[#5C5852]">
                Try clearing your search query or switching to another property
                category.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('')
                  handleCategoryChange('All')
                }}
                className="mt-6 rounded-sm bg-[#0B0B0C] px-6 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-[#F8F5EF] transition hover:bg-[#1E1E22]"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid gap-8 md:grid-cols-2">
              {filteredProperties.map((property, index) => (
                <PropertyCard
                  key={property.id}
                  property={property}
                  index={index}
                />
              ))}
            </div>
          )}
        </div>
      </section>
    </PageTransition>
  )
}
