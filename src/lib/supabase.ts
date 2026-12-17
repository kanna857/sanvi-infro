import { createClient, type Session, type SupabaseClient } from '@supabase/supabase-js'
import { ORIGINAL_PROPERTIES } from '../data/properties'
import { PROJECT_APPROVAL_DOCUMENTS } from '../data/projectDocuments'
import { assetUrl } from './assets'
import type {
  MasterplanPlotMetadata,
  PlotAvailabilityStatus,
  ProjectApprovalDocument,
  ProjectGalleryItem,
} from '../features/projects3d/types'
import type { EnquiryPayload, Property, Testimonial } from '../types/property'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as
  | string
  | undefined

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey)

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl!, supabaseAnonKey!)
  : null

interface SupabasePropertyRow {
  id: string
  slug: string
  name: string
  category: Property['category']
  location: string
  corridor: string
  price_label: string
  size_label: string
  available_plot_sizes: string[] | null
  approval_status: Property['approvalStatus']
  verified_approvals: Property['verifiedApprovals'] | null
  approval_note: string | null
  is_demo: boolean
  short_summary: string
  description: string
  highlights: string[] | null
  images: Property['images'] | null
}

function mapPropertyRow(row: SupabasePropertyRow): Property {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    category: row.category,
    location: row.location,
    corridor: row.corridor,
    priceLabel: row.price_label,
    sizeLabel: row.size_label,
    availablePlotSizes: row.available_plot_sizes ?? [],
    approvalStatus: row.approval_status,
    verifiedApprovals:
      row.approval_status === 'Verified Approved'
        ? (row.verified_approvals ?? [])
        : [],
    approvalNote:
      row.approval_note ??
      'Contact SANVI INFRA PROJECTS on 9440225321 for verified layout documentation.',
    isDemo: row.is_demo,
    shortSummary: row.short_summary,
    description: row.description,
    highlights: row.highlights ?? [],
    images:
      row.images && row.images.length > 0
        ? row.images
        : [
            {
              url: assetUrl('/images/aerial-land-twilight.jpg'),
              alt: row.name,
              caption: row.name,
            },
          ],
  }
}

export async function fetchProperties(): Promise<{
  properties: Property[]
  source: 'supabase' | 'local'
}> {
  if (!supabase) {
    return { properties: ORIGINAL_PROPERTIES, source: 'local' }
  }

  try {
    const { data, error } = await supabase
      .from('properties')
      .select('*')
      .order('created_at', { ascending: false })

    if (error || !data || data.length === 0) {
      return { properties: ORIGINAL_PROPERTIES, source: 'local' }
    }

    return {
      properties: (data as SupabasePropertyRow[]).map(mapPropertyRow),
      source: 'supabase',
    }
  } catch {
    return { properties: ORIGINAL_PROPERTIES, source: 'local' }
  }
}

export async function fetchPropertyBySlug(
  slug: string,
): Promise<Property | null> {
  const { properties } = await fetchProperties()
  return properties.find((p) => p.slug === slug || p.id === slug) ?? null
}

/**
 * Fetch live plot overrides (availability, price, area, dimensions) from Supabase `public.plots`.
 * Returns a map keyed by `plot_id`; falls back cleanly to empty map when offline/unconfigured.
 */
export async function fetchLivePlotsForProject(
  projectSlug: string,
): Promise<Record<string, Partial<MasterplanPlotMetadata>>> {
  if (!supabase) return {}

  try {
    const { data, error } = await supabase
      .from('plots')
      .select(
        'plot_id, plot_number, block, area, dimensions, facing, status, price, description',
      )
      .eq('project_slug', projectSlug)

    if (error || !data) return {}

    const map: Record<string, Partial<MasterplanPlotMetadata>> = {}
    for (const row of data) {
      const plotId = row.plot_id as string
      map[plotId] = {
        ...(row.plot_number ? { plotNumber: row.plot_number as string } : {}),
        ...(row.block ? { block: row.block as string } : {}),
        ...(row.area ? { area: row.area as string } : {}),
        ...(row.dimensions ? { dimensions: row.dimensions as string } : {}),
        ...(row.facing ? { facing: row.facing as string } : {}),
        status: (row.status as PlotAvailabilityStatus) ?? 'Not Updated',
        ...(row.price ? { price: row.price as string } : {}),
        ...(row.description ? { description: row.description as string } : {}),
      }
    }
    return map
  } catch {
    return {}
  }
}

export async function fetchProjectDocuments(
  projectSlug: 'bypass-kalvakuthi' | 'manneguda',
): Promise<ProjectApprovalDocument[]> {
  const baseDocs = PROJECT_APPROVAL_DOCUMENTS[projectSlug] ?? []
  if (!supabase) return baseDocs

  try {
    const { data, error } = await supabase
      .from('project_documents')
      .select('*')
      .eq('project_slug', projectSlug)
      .order('created_at', { ascending: false })

    if (error || !data || data.length === 0) return baseDocs

    const remoteDocs: ProjectApprovalDocument[] = data.map((row) => ({
      id: row.id as string,
      projectSlug: row.project_slug as string,
      docType: row.doc_type as ProjectApprovalDocument['docType'],
      title: row.title as string,
      referenceNumber: (row.reference_number as string | null) ?? undefined,
      fileUrl: row.file_url as string,
      mimeType:
        (row.mime_type as ProjectApprovalDocument['mimeType']) ?? 'application/pdf',
      verified: Boolean(row.verified),
      notes: (row.notes as string | null) ?? '',
    }))
    return [...remoteDocs, ...baseDocs]
  } catch {
    return baseDocs
  }
}

export async function fetchProjectGallery(
  projectSlug?: string,
): Promise<ProjectGalleryItem[]> {
  if (!supabase) return []

  try {
    let query = supabase
      .from('project_gallery')
      .select('*')
      .eq('published', true)
      .order('created_at', { ascending: false })

    if (projectSlug) {
      query = query.or(`project_slug.eq.${projectSlug},project_slug.is.null`)
    }

    const { data, error } = await query
    if (error || !data) return []

    return data.map((row) => ({
      id: row.id as string,
      projectSlug: (row.project_slug as string | null) ?? undefined,
      category: row.category as ProjectGalleryItem['category'],
      title: row.title as string,
      location: row.location as string,
      description: row.description as string,
      imageUrl: row.image_url as string,
      beforeImageUrl: (row.before_image_url as string | null) ?? undefined,
      capturedDate: (row.captured_date as string | null) ?? undefined,
    }))
  } catch {
    return []
  }
}

export async function fetchVerifiedTestimonials(): Promise<Testimonial[]> {
  if (!supabase) {
    return []
  }

  try {
    const { data, error } = await supabase
      .from('testimonials')
      .select('id, client_name, location, project_name, quote, verified')
      .eq('verified', true)
      .order('created_at', { ascending: false })

    if (error || !data) return []

    return data.map((row) => ({
      id: row.id as string,
      clientName: row.client_name as string,
      location: row.location as string,
      projectName: row.project_name as string,
      quote: row.quote as string,
      verified: Boolean(row.verified),
    }))
  } catch {
    return []
  }
}

export async function submitEnquiry(payload: EnquiryPayload): Promise<{
  ok: boolean
  channel: 'supabase' | 'local'
  message: string
}> {
  if (supabase) {
    try {
      const { error } = await supabase.from('enquiries').insert([
        {
          name: payload.name.trim(),
          phone: payload.phone.trim(),
          email: payload.email?.trim() || null,
          property_id: payload.propertyId || null,
          property_name: payload.propertyName || null,
          interest_type: payload.interestType,
          message: payload.message.trim(),
        },
      ])

      if (!error) {
        return {
          ok: true,
          channel: 'supabase',
          message:
            'Thank you. Your enquiry has been recorded and our advisory team will reach out shortly.',
        }
      }
    } catch {
      // Fall through to local persistence fallback below
    }
  }

  try {
    const existingRaw = localStorage.getItem('sanvi_enquiries_v1')
    const existing = existingRaw ? (JSON.parse(existingRaw) as unknown[]) : []
    existing.push({
      ...payload,
      submittedAt: new Date().toISOString(),
    })
    localStorage.setItem('sanvi_enquiries_v1', JSON.stringify(existing))
  } catch {
    // Ignore storage quota errors in private browsing
  }

  return {
    ok: true,
    channel: 'local',
    message:
      'Thank you. Your enquiry details are ready—you may also connect instantly via WhatsApp or call +91 94402 25321 for immediate assistance.',
  }
}

/* --------------------------------------------------------------------------
 * Secure Admin Auth & Mutation Helpers (Requires RLS-verified admin_users)
 * -------------------------------------------------------------------------- */

export async function getAdminSession(): Promise<Session | null> {
  if (!supabase) return null
  const { data } = await supabase.auth.getSession()
  return data.session
}

export async function signInAdmin(email: string, password: string) {
  if (!supabase) {
    return { error: new Error('Supabase environment variables are not configured.') }
  }
  return supabase.auth.signInWithPassword({ email, password })
}

export async function signOutAdmin() {
  if (!supabase) return
  await supabase.auth.signOut()
}

export async function verifyIsAdminUser(userId: string): Promise<boolean> {
  if (!supabase) return false
  const { data, error } = await supabase
    .from('admin_users')
    .select('user_id')
    .eq('user_id', userId)
    .maybeSingle()
  return !error && Boolean(data)
}

export async function upsertPlotAdmin(params: {
  projectSlug: string
  plotId: string
  plotNumber: string
  block?: string
  area?: string
  dimensions?: string
  facing?: string
  status: PlotAvailabilityStatus
  price?: string
  description?: string
}) {
  if (!supabase) throw new Error('Supabase is not configured.')
  const { error } = await supabase.from('plots').upsert(
    {
      project_slug: params.projectSlug,
      plot_id: params.plotId,
      plot_number: params.plotNumber,
      block: params.block ?? null,
      area: params.area || null,
      dimensions: params.dimensions || null,
      facing: params.facing || null,
      status: params.status,
      price: params.price || null,
      description: params.description || null,
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'project_slug,plot_id' },
  )
  if (error) throw error
}

export async function uploadSanviMedia(file: File, folder: string): Promise<string> {
  if (!supabase) throw new Error('Supabase is not configured.')
  const ext = file.name.split('.').pop() || 'bin'
  const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`
  const { error } = await supabase.storage
    .from('sanvi-media')
    .upload(path, file, { upsert: false })
  if (error) throw error
  const { data } = supabase.storage.from('sanvi-media').getPublicUrl(path)
  return data.publicUrl
}

export async function insertProjectDocumentAdmin(doc: {
  projectSlug: string
  docType: ProjectApprovalDocument['docType']
  title: string
  referenceNumber?: string
  fileUrl: string
  mimeType: string
  verified: boolean
  notes?: string
}) {
  if (!supabase) throw new Error('Supabase is not configured.')
  const { error } = await supabase.from('project_documents').insert({
    project_slug: doc.projectSlug,
    doc_type: doc.docType,
    title: doc.title,
    reference_number: doc.referenceNumber || null,
    file_url: doc.fileUrl,
    mime_type: doc.mimeType,
    verified: doc.verified,
    notes: doc.notes || null,
  })
  if (error) throw error
}

export async function insertProjectGalleryAdmin(item: {
  projectSlug?: string
  category: ProjectGalleryItem['category']
  title: string
  location: string
  description: string
  imageUrl: string
  beforeImageUrl?: string
  capturedDate?: string
}) {
  if (!supabase) throw new Error('Supabase is not configured.')
  const { error } = await supabase.from('project_gallery').insert({
    project_slug: item.projectSlug || null,
    category: item.category,
    title: item.title,
    location: item.location,
    description: item.description,
    image_url: item.imageUrl,
    before_image_url: item.beforeImageUrl || null,
    captured_date: item.capturedDate || null,
    published: true,
  })
  if (error) throw error
}

export interface AdminEnquiryRecord {
  id: string
  name: string
  phone: string
  email: string | null
  property_name: string | null
  interest_type: string
  message: string
  status: string
  created_at: string
}

export async function fetchEnquiriesAdmin(): Promise<AdminEnquiryRecord[]> {
  if (!supabase) return []
  const { data, error } = await supabase
    .from('enquiries')
    .select('id, name, phone, email, property_name, interest_type, message, status, created_at')
    .order('created_at', { ascending: false })
  if (error || !data) return []
  return data as AdminEnquiryRecord[]
}

export async function updateEnquiryStatusAdmin(id: string, status: string) {
  if (!supabase) throw new Error('Supabase is not configured.')
  const { error } = await supabase
    .from('enquiries')
    .update({ status })
    .eq('id', id)
  if (error) throw error
}
