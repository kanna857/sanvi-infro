import {
  Camera,
  CheckCircle2,
  Database,
  FileText,
  Grid3X3,
  Lock,
  LogOut,
  MessageSquare,
  Save,
  ShieldAlert,
  Upload,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { PageTransition } from '../components/common/PageTransition'
import { SEO } from '../components/common/SEO'
import { MASTERPLAN_PROJECTS } from '../features/projects3d/data'
import type {
  ApprovalDocumentCategory,
  GalleryItemCategory,
  MasterplanPlot,
  PlotAvailabilityStatus,
} from '../features/projects3d/types'
import {
  fetchEnquiriesAdmin,
  fetchLivePlotsForProject,
  getAdminSession,
  insertProjectDocumentAdmin,
  insertProjectGalleryAdmin,
  isSupabaseConfigured,
  signInAdmin,
  signOutAdmin,
  updateEnquiryStatusAdmin,
  uploadSanviMedia,
  upsertPlotAdmin,
  verifyIsAdminUser,
  type AdminEnquiryRecord,
} from '../lib/supabase'

type AdminTab = 'plots' | 'documents' | 'gallery' | 'enquiries'

const PLOT_STATUSES: PlotAvailabilityStatus[] = [
  'Not Updated',
  'Available',
  'Reserved',
  'Sold',
]

export function AdminDashboardPage() {
  const [checkingAuth, setCheckingAuth] = useState(true)
  const [signedInEmail, setSignedInEmail] = useState<string | null>(null)
  const [isAuthorizedAdmin, setIsAuthorizedAdmin] = useState(false)

  // Login form state
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [authError, setAuthError] = useState<string | null>(null)
  const [authBusy, setAuthBusy] = useState(false)

  // Workspace tabs & project state
  const [tab, setTab] = useState<AdminTab>('plots')
  const [projectSlug, setProjectSlug] = useState<'bypass-kalvakuthi' | 'manneguda'>(
    'bypass-kalvakuthi',
  )
  const [feedback, setFeedback] = useState<string | null>(null)

  // Plot editing state
  const baseProject =
    MASTERPLAN_PROJECTS.find((p) => p.slug === projectSlug) ??
    MASTERPLAN_PROJECTS[0]
  const [plotRows, setPlotRows] = useState<MasterplanPlot[]>(baseProject.plots)
  const [plotSearch, setPlotSearch] = useState('')
  const [savingPlotId, setSavingPlotId] = useState<string | null>(null)

  // Document upload state
  const [docType, setDocType] = useState<ApprovalDocumentCategory>('DTCP')
  const [docTitle, setDocTitle] = useState('')
  const [docRef, setDocRef] = useState('')
  const [docNotes, setDocNotes] = useState('')
  const [docFile, setDocFile] = useState<File | null>(null)
  const [docVerified, setDocVerified] = useState(true)
  const [uploadingDoc, setUploadingDoc] = useState(false)

  // Gallery upload state
  const [galCategory, setGalCategory] = useState<GalleryItemCategory>('completed')
  const [galTitle, setGalTitle] = useState('')
  const [galLocation, setGalLocation] = useState('')
  const [galDescription, setGalDescription] = useState('')
  const [galDate, setGalDate] = useState('')
  const [galImage, setGalImage] = useState<File | null>(null)
  const [galBeforeImage, setGalBeforeImage] = useState<File | null>(null)
  const [uploadingGal, setUploadingGal] = useState(false)

  // Enquiries state
  const [enquiries, setEnquiries] = useState<AdminEnquiryRecord[]>([])

  useEffect(() => {
    let active = true
    async function init() {
      const session = await getAdminSession()
      if (!active) return
      if (session?.user) {
        setSignedInEmail(session.user.email ?? 'Admin User')
        const ok = await verifyIsAdminUser(session.user.id)
        if (active) setIsAuthorizedAdmin(ok)
      }
      if (active) setCheckingAuth(false)
    }
    init()
    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    let active = true
    const current =
      MASTERPLAN_PROJECTS.find((p) => p.slug === projectSlug) ??
      MASTERPLAN_PROJECTS[0]
    fetchLivePlotsForProject(projectSlug).then((overrides) => {
      if (!active) return
      setPlotRows(
        current.plots.map((plot) =>
          overrides[plot.id] ? { ...plot, ...overrides[plot.id] } : plot,
        ),
      )
    })
    return () => {
      active = false
    }
  }, [projectSlug])

  useEffect(() => {
    if (!isAuthorizedAdmin || tab !== 'enquiries') return
    let active = true
    fetchEnquiriesAdmin().then((rows) => {
      if (active) setEnquiries(rows)
    })
    return () => {
      active = false
    }
  }, [isAuthorizedAdmin, tab])

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault()
    setAuthError(null)
    setAuthBusy(true)
    try {
      const result = await signInAdmin(email.trim(), password)
      if (result.error) {
        setAuthError(result.error.message)
      } else if ('data' in result && result.data.user) {
        setSignedInEmail(result.data.user.email ?? email.trim())
        const ok = await verifyIsAdminUser(result.data.user.id)
        setIsAuthorizedAdmin(ok)
        if (!ok) {
          setAuthError(
            'Authenticated account is not listed in public.admin_users.',
          )
        }
      }
    } finally {
      setAuthBusy(false)
    }
  }

  async function handleLogout() {
    await signOutAdmin()
    setSignedInEmail(null)
    setIsAuthorizedAdmin(false)
  }

  function updateLocalPlotField<K extends keyof MasterplanPlot>(
    plotId: string,
    field: K,
    value: MasterplanPlot[K],
  ) {
    setPlotRows((prev) =>
      prev.map((row) => (row.id === plotId ? { ...row, [field]: value } : row)),
    )
  }

  async function handleSavePlot(plot: MasterplanPlot) {
    setSavingPlotId(plot.id)
    setFeedback(null)
    try {
      await upsertPlotAdmin({
        projectSlug,
        plotId: plot.id,
        plotNumber: plot.plotNumber,
        block: plot.block,
        area: plot.area,
        dimensions: plot.dimensions,
        facing: plot.facing,
        status: plot.status,
        price: plot.price,
        description: plot.description,
      })
      setFeedback(`Saved live database record for ${plot.plotNumber}.`)
    } catch (err) {
      setFeedback(
        err instanceof Error ? err.message : 'Unable to save plot record.',
      )
    } finally {
      setSavingPlotId(null)
    }
  }

  async function handleUploadDocument(e: React.FormEvent) {
    e.preventDefault()
    if (!docFile || !docTitle.trim()) return
    setUploadingDoc(true)
    setFeedback(null)
    try {
      const fileUrl = await uploadSanviMedia(docFile, `documents/${projectSlug}`)
      await insertProjectDocumentAdmin({
        projectSlug,
        docType,
        title: docTitle.trim(),
        referenceNumber: docRef.trim() || undefined,
        fileUrl,
        mimeType: docFile.type || 'application/pdf',
        verified: docVerified,
        notes: docNotes.trim() || undefined,
      })
      setDocTitle('')
      setDocRef('')
      setDocNotes('')
      setDocFile(null)
      setFeedback('Uploaded approval document to project records.')
    } catch (err) {
      setFeedback(
        err instanceof Error ? err.message : 'Failed to upload document.',
      )
    } finally {
      setUploadingDoc(false)
    }
  }

  async function handleUploadGallery(e: React.FormEvent) {
    e.preventDefault()
    if (!galImage || !galTitle.trim() || !galLocation.trim()) return
    setUploadingGal(true)
    setFeedback(null)
    try {
      const imageUrl = await uploadSanviMedia(galImage, 'gallery')
      const beforeImageUrl = galBeforeImage
        ? await uploadSanviMedia(galBeforeImage, 'gallery/before')
        : undefined
      await insertProjectGalleryAdmin({
        projectSlug,
        category: galCategory,
        title: galTitle.trim(),
        location: galLocation.trim(),
        description: galDescription.trim(),
        imageUrl,
        beforeImageUrl,
        capturedDate: galDate.trim() || undefined,
      })
      setGalTitle('')
      setGalLocation('')
      setGalDescription('')
      setGalDate('')
      setGalImage(null)
      setGalBeforeImage(null)
      setFeedback('Published photo entry to Real Projects Gallery.')
    } catch (err) {
      setFeedback(
        err instanceof Error ? err.message : 'Failed to upload gallery item.',
      )
    } finally {
      setUploadingGal(false)
    }
  }

  const filteredPlots = plotRows.filter((p) => {
    const q = plotSearch.trim().toLowerCase()
    if (!q) return true
    return (
      p.plotNumber.toLowerCase().includes(q) ||
      (p.block ?? '').toLowerCase().includes(q) ||
      p.status.toLowerCase().includes(q)
    )
  })

  return (
    <PageTransition>
      <SEO
        title="Admin Dashboard | SANVI INFRA PROJECTS"
        description="Protected project, live plot availability, document, gallery, and enquiry management dashboard for SANVI INFRA PROJECTS."
      />

      <section className="min-h-screen bg-[#0B0B0C] pb-20 pt-28 text-[#F8F5EF]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-6">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#C8A97E]">
                SANVI INFRA PROJECTS · Management Console
              </p>
              <h1 className="mt-1 font-serif text-3xl font-medium sm:text-4xl">
                Live Property &amp; Plot Admin Dashboard
              </h1>
            </div>

            {signedInEmail && (
              <div className="flex items-center gap-3">
                <span className="text-xs text-[#A59E94]">{signedInEmail}</span>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/20 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-[#DFC7A4] hover:border-[#C8A97E]"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>Sign Out</span>
                </button>
              </div>
            )}
          </div>

          {!isSupabaseConfigured ? (
            <div className="mt-10 rounded-sm border border-[#C8A97E]/35 bg-[#141416] p-8">
              <div className="flex items-start gap-3">
                <Database className="mt-1 h-6 w-6 shrink-0 text-[#C8A97E]" />
                <div>
                  <h2 className="font-serif text-2xl font-medium">
                    Connect Supabase to Activate Admin Writes
                  </h2>
                  <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#A59E94]">
                    Admin authentication, live plot availability updates, price
                    edits, PDF approval uploads, and enquiry tracking require a
                    Supabase project with <code className="text-[#DFC7A4]">VITE_SUPABASE_URL</code>{' '}
                    and <code className="text-[#DFC7A4]">VITE_SUPABASE_ANON_KEY</code>{' '}
                    set in <code className="text-[#DFC7A4]">.env</code>. Never place
                    service-role keys in the frontend.
                  </p>
                  <div className="mt-5 rounded-sm border border-white/10 bg-[#0B0B0C] p-4 text-xs text-[#D4D6DC]">
                    <p className="font-semibold text-[#C8A97E]">
                      Deployment Checklist:
                    </p>
                    <ol className="mt-2 list-inside list-decimal space-y-1.5 text-[#A59E94]">
                      <li>
                        Run <code className="text-[#F8F5EF]">supabase/schema.sql</code> in
                        your Supabase SQL Editor (creates RLS policies &amp;{' '}
                        <code className="text-[#F8F5EF]">sanvi-media</code> storage bucket).
                      </li>
                      <li>
                        Create your admin user in Supabase Authentication and
                        insert their UUID &amp; email into{' '}
                        <code className="text-[#F8F5EF]">public.admin_users</code>.
                      </li>
                      <li>
                        Sign in on <code className="text-[#F8F5EF]">/admin</code> to manage
                        Bypass Kalvakuthi &amp; Manneguda plot statuses in real time.
                      </li>
                    </ol>
                  </div>
                </div>
              </div>
            </div>
          ) : checkingAuth ? (
            <div className="flex justify-center py-20">
              <div className="h-9 w-9 animate-spin rounded-full border-2 border-[#C8A97E] border-t-transparent" />
            </div>
          ) : !isAuthorizedAdmin ? (
            <div className="mx-auto mt-12 max-w-md rounded-sm border border-[#C8A97E]/35 bg-[#141416] p-8">
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-[#C8A97E]">
                <Lock className="h-4 w-4" />
                <span>Authenticated Admin Access</span>
              </div>
              <h2 className="mt-2 font-serif text-2xl font-medium">
                Sign In to Manage Inventory
              </h2>
              <p className="mt-1 text-xs text-[#A59E94]">
                Customers have strictly read-only access on public pages. Only
                verified <code className="text-[#DFC7A4]">admin_users</code> may update
                plot status, prices, or documents.
              </p>

              <form onSubmit={handleLogin} className="mt-6 space-y-4">
                <div>
                  <label className="text-[11px] font-semibold uppercase tracking-wider text-[#A59E94]">
                    Admin Email
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="mt-1.5 w-full rounded-sm border border-white/15 bg-[#0B0B0C] px-3.5 py-2.5 text-sm text-white focus:border-[#C8A97E] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-semibold uppercase tracking-wider text-[#A59E94]">
                    Password
                  </label>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="mt-1.5 w-full rounded-sm border border-white/15 bg-[#0B0B0C] px-3.5 py-2.5 text-sm text-white focus:border-[#C8A97E] focus:outline-none"
                  />
                </div>

                {authError && (
                  <p className="flex items-start gap-2 rounded-sm border border-red-500/35 bg-red-950/35 p-3 text-xs text-red-200">
                    <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{authError}</span>
                  </p>
                )}

                <button
                  type="submit"
                  disabled={authBusy}
                  className="w-full rounded-full bg-[#C8A97E] py-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#0B0B0C] transition hover:bg-[#DFC7A4] disabled:opacity-60"
                >
                  {authBusy ? 'Authenticating...' : 'Sign In'}
                </button>
              </form>
            </div>
          ) : (
            <div className="mt-8 space-y-6">
              {/* Admin Controls Bar */}
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex flex-wrap gap-2">
                  {[
                    { id: 'plots' as const, label: 'Plot Inventory', icon: Grid3X3 },
                    { id: 'documents' as const, label: 'Approval Docs', icon: FileText },
                    { id: 'gallery' as const, label: 'Real Gallery', icon: Camera },
                    { id: 'enquiries' as const, label: 'Enquiries', icon: MessageSquare },
                  ].map((item) => {
                    const Icon = item.icon
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setTab(item.id)}
                        className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] transition ${
                          tab === item.id
                            ? 'bg-[#C8A97E] text-[#0B0B0C]'
                            : 'border border-white/15 bg-[#141416] text-[#D4D6DC] hover:border-[#C8A97E]'
                        }`}
                      >
                        <Icon className="h-3.5 w-3.5" />
                        <span>{item.label}</span>
                      </button>
                    )
                  })}
                </div>

                {tab !== 'enquiries' && (
                  <div className="inline-flex rounded-full border border-white/15 bg-[#141416] p-1">
                    {MASTERPLAN_PROJECTS.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => setProjectSlug(p.id)}
                        className={`rounded-full px-3.5 py-1 text-[11px] font-semibold uppercase tracking-wider ${
                          projectSlug === p.id
                            ? 'bg-[#C8A97E] text-[#0B0B0C]'
                            : 'text-[#A59E94]'
                        }`}
                      >
                        {p.name}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {feedback && (
                <div className="flex items-center gap-2 rounded-sm border border-[#C8A97E]/45 bg-[#141416] px-4 py-3 text-xs text-[#DFC7A4]">
                  <CheckCircle2 className="h-4 w-4 text-[#C8A97E]" />
                  <span>{feedback}</span>
                </div>
              )}

              {/* Tab 1: Plot Inventory Editor */}
              {tab === 'plots' && (
                <div className="space-y-4">
                  <input
                    type="search"
                    value={plotSearch}
                    onChange={(e) => setPlotSearch(e.target.value)}
                    placeholder="Filter plot number, block, or status..."
                    className="w-full max-w-sm rounded-sm border border-white/15 bg-[#141416] px-3.5 py-2 text-xs text-white focus:border-[#C8A97E] focus:outline-none"
                  />

                  <div className="overflow-x-auto rounded-sm border border-white/10 bg-[#141416]">
                    <table className="w-full min-w-[780px] text-left text-xs">
                      <thead className="border-b border-white/10 bg-[#0B0B0C] text-[10px] uppercase tracking-wider text-[#A59E94]">
                        <tr>
                          <th className="px-4 py-3">Plot</th>
                          <th className="px-4 py-3">Status</th>
                          <th className="px-4 py-3">Area</th>
                          <th className="px-4 py-3">Dimensions</th>
                          <th className="px-4 py-3">Facing</th>
                          <th className="px-4 py-3">Price</th>
                          <th className="px-4 py-3">Save</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/10">
                        {filteredPlots.map((plot) => (
                          <tr key={plot.id}>
                            <td className="px-4 py-3 font-medium">
                              <div>{plot.plotNumber}</div>
                              {plot.block && (
                                <div className="text-[10px] text-[#A59E94]">
                                  {plot.block}
                                </div>
                              )}
                            </td>
                            <td className="px-4 py-3">
                              <select
                                value={plot.status}
                                onChange={(e) =>
                                  updateLocalPlotField(
                                    plot.id,
                                    'status',
                                    e.target.value as PlotAvailabilityStatus,
                                  )
                                }
                                className="rounded border border-white/15 bg-[#0B0B0C] px-2.5 py-1.5 text-xs text-white"
                              >
                                {PLOT_STATUSES.map((st) => (
                                  <option key={st} value={st}>
                                    {st}
                                  </option>
                                ))}
                              </select>
                            </td>
                            <td className="px-4 py-3">
                              <input
                                type="text"
                                value={plot.area ?? ''}
                                onChange={(e) =>
                                  updateLocalPlotField(plot.id, 'area', e.target.value)
                                }
                                className="w-32 rounded border border-white/15 bg-[#0B0B0C] px-2 py-1 text-xs text-white"
                              />
                            </td>
                            <td className="px-4 py-3">
                              <input
                                type="text"
                                value={plot.dimensions ?? ''}
                                onChange={(e) =>
                                  updateLocalPlotField(
                                    plot.id,
                                    'dimensions',
                                    e.target.value,
                                  )
                                }
                                className="w-40 rounded border border-white/15 bg-[#0B0B0C] px-2 py-1 text-xs text-white"
                              />
                            </td>
                            <td className="px-4 py-3">
                              <input
                                type="text"
                                value={plot.facing ?? ''}
                                placeholder="e.g. East"
                                onChange={(e) =>
                                  updateLocalPlotField(
                                    plot.id,
                                    'facing',
                                    e.target.value,
                                  )
                                }
                                className="w-24 rounded border border-white/15 bg-[#0B0B0C] px-2 py-1 text-xs text-white"
                              />
                            </td>
                            <td className="px-4 py-3">
                              <input
                                type="text"
                                value={plot.price ?? ''}
                                placeholder="e.g. ₹28,500 / Sq.Yd."
                                onChange={(e) =>
                                  updateLocalPlotField(plot.id, 'price', e.target.value)
                                }
                                className="w-36 rounded border border-white/15 bg-[#0B0B0C] px-2 py-1 text-xs text-white"
                              />
                            </td>
                            <td className="px-4 py-3">
                              <button
                                type="button"
                                disabled={savingPlotId === plot.id}
                                onClick={() => handleSavePlot(plot)}
                                className="inline-flex items-center gap-1 rounded-full bg-[#C8A97E] px-3 py-1.5 text-[10px] font-semibold uppercase text-[#0B0B0C]"
                              >
                                <Save className="h-3 w-3" />
                                <span>
                                  {savingPlotId === plot.id ? 'Saving' : 'Save'}
                                </span>
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Tab 2: Approval Documents Uploader */}
              {tab === 'documents' && (
                <form
                  onSubmit={handleUploadDocument}
                  className="max-w-xl space-y-4 rounded-sm border border-white/10 bg-[#141416] p-6"
                >
                  <h2 className="font-serif text-2xl">
                    Upload Approval Document ({baseProject.name})
                  </h2>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="text-[11px] uppercase text-[#A59E94]">
                        Document Category
                      </label>
                      <select
                        value={docType}
                        onChange={(e) =>
                          setDocType(e.target.value as ApprovalDocumentCategory)
                        }
                        className="mt-1 w-full rounded border border-white/15 bg-[#0B0B0C] px-3 py-2 text-xs text-white"
                      >
                        <option value="DTCP">DTCP Approval</option>
                        <option value="HMDA">HMDA Approval</option>
                        <option value="RERA">RERA Registration</option>
                        <option value="Layout Drawing">Layout Drawing</option>
                        <option value="Supporting">Supporting Document</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-[11px] uppercase text-[#A59E94]">
                        Reference Number
                      </label>
                      <input
                        type="text"
                        value={docRef}
                        onChange={(e) => setDocRef(e.target.value)}
                        className="mt-1 w-full rounded border border-white/15 bg-[#0B0B0C] px-3 py-2 text-xs text-white"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="text-[11px] uppercase text-[#A59E94]">
                      Document Title
                    </label>
                    <input
                      type="text"
                      required
                      value={docTitle}
                      onChange={(e) => setDocTitle(e.target.value)}
                      className="mt-1 w-full rounded border border-white/15 bg-[#0B0B0C] px-3 py-2 text-xs text-white"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] uppercase text-[#A59E94]">
                      PDF or Image File
                    </label>
                    <input
                      type="file"
                      required
                      accept=".pdf,image/*"
                      onChange={(e) => setDocFile(e.target.files?.[0] ?? null)}
                      className="mt-1 block w-full text-xs text-[#D4D6DC]"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] uppercase text-[#A59E94]">
                      Notes
                    </label>
                    <textarea
                      rows={2}
                      value={docNotes}
                      onChange={(e) => setDocNotes(e.target.value)}
                      className="mt-1 w-full rounded border border-white/15 bg-[#0B0B0C] px-3 py-2 text-xs text-white"
                    />
                  </div>
                  <label className="flex items-center gap-2 text-xs text-[#D4D6DC]">
                    <input
                      type="checkbox"
                      checked={docVerified}
                      onChange={(e) => setDocVerified(e.target.checked)}
                    />
                    <span>Mark as verified official record</span>
                  </label>
                  <button
                    type="submit"
                    disabled={uploadingDoc}
                    className="inline-flex items-center gap-2 rounded-full bg-[#C8A97E] px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-[#0B0B0C]"
                  >
                    <Upload className="h-3.5 w-3.5" />
                    <span>{uploadingDoc ? 'Uploading...' : 'Upload Document'}</span>
                  </button>
                </form>
              )}

              {/* Tab 3: Genuine Gallery Uploader */}
              {tab === 'gallery' && (
                <form
                  onSubmit={handleUploadGallery}
                  className="max-w-xl space-y-4 rounded-sm border border-white/10 bg-[#141416] p-6"
                >
                  <h2 className="font-serif text-2xl">
                    Add Genuine Project Photograph
                  </h2>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="text-[11px] uppercase text-[#A59E94]">
                        Category
                      </label>
                      <select
                        value={galCategory}
                        onChange={(e) =>
                          setGalCategory(e.target.value as GalleryItemCategory)
                        }
                        className="mt-1 w-full rounded border border-white/15 bg-[#0B0B0C] px-3 py-2 text-xs text-white"
                      >
                        <option value="completed">Completed Property / Home</option>
                        <option value="before_after">Before &amp; After</option>
                        <option value="progress">Construction Progress</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-[11px] uppercase text-[#A59E94]">
                        Date (Optional)
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. Dec 2026"
                        value={galDate}
                        onChange={(e) => setGalDate(e.target.value)}
                        className="mt-1 w-full rounded border border-white/15 bg-[#0B0B0C] px-3 py-2 text-xs text-white"
                      />
                    </div>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="text-[11px] uppercase text-[#A59E94]">
                        Title
                      </label>
                      <input
                        type="text"
                        required
                        value={galTitle}
                        onChange={(e) => setGalTitle(e.target.value)}
                        className="mt-1 w-full rounded border border-white/15 bg-[#0B0B0C] px-3 py-2 text-xs text-white"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] uppercase text-[#A59E94]">
                        Location
                      </label>
                      <input
                        type="text"
                        required
                        value={galLocation}
                        onChange={(e) => setGalLocation(e.target.value)}
                        className="mt-1 w-full rounded border border-white/15 bg-[#0B0B0C] px-3 py-2 text-xs text-white"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="text-[11px] uppercase text-[#A59E94]">
                      Description
                    </label>
                    <textarea
                      rows={2}
                      required
                      value={galDescription}
                      onChange={(e) => setGalDescription(e.target.value)}
                      className="mt-1 w-full rounded border border-white/15 bg-[#0B0B0C] px-3 py-2 text-xs text-white"
                    />
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="text-[11px] uppercase text-[#A59E94]">
                        Primary / After Photograph
                      </label>
                      <input
                        type="file"
                        required
                        accept="image/*"
                        onChange={(e) => setGalImage(e.target.files?.[0] ?? null)}
                        className="mt-1 block w-full text-xs text-[#D4D6DC]"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] uppercase text-[#A59E94]">
                        Before Photo (Optional)
                      </label>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) =>
                          setGalBeforeImage(e.target.files?.[0] ?? null)
                        }
                        className="mt-1 block w-full text-xs text-[#D4D6DC]"
                      />
                    </div>
                  </div>
                  <button
                    type="submit"
                    disabled={uploadingGal}
                    className="inline-flex items-center gap-2 rounded-full bg-[#C8A97E] px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-[#0B0B0C]"
                  >
                    <Upload className="h-3.5 w-3.5" />
                    <span>
                      {uploadingGal ? 'Publishing...' : 'Publish Photograph'}
                    </span>
                  </button>
                </form>
              )}

              {/* Tab 4: Customer Enquiries */}
              {tab === 'enquiries' && (
                <div className="space-y-3">
                  {enquiries.length === 0 ? (
                    <div className="rounded-sm border border-white/10 bg-[#141416] p-8 text-center text-sm text-[#A59E94]">
                      No recorded enquiries yet.
                    </div>
                  ) : (
                    enquiries.map((enq) => (
                      <div
                        key={enq.id}
                        className="flex flex-wrap items-center justify-between gap-4 rounded-sm border border-white/10 bg-[#141416] p-5 text-xs"
                      >
                        <div className="space-y-1">
                          <p className="font-semibold text-[#F8F5EF]">
                            {enq.name} · {enq.phone}
                            {enq.property_name ? ` — ${enq.property_name}` : ''}
                          </p>
                          <p className="text-[#D4D6DC]">{enq.message}</p>
                          <p className="text-[11px] text-[#A59E94]">
                            {enq.interest_type} ·{' '}
                            {new Date(enq.created_at).toLocaleString()}
                          </p>
                        </div>
                        <select
                          value={enq.status ?? 'New'}
                          onChange={async (e) => {
                            const next = e.target.value
                            await updateEnquiryStatusAdmin(enq.id, next)
                            setEnquiries((prev) =>
                              prev.map((row) =>
                                row.id === enq.id ? { ...row, status: next } : row,
                              ),
                            )
                          }}
                          className="rounded border border-white/15 bg-[#0B0B0C] px-3 py-1.5 text-xs text-[#DFC7A4]"
                        >
                          <option value="New">New</option>
                          <option value="Contacted">Contacted</option>
                          <option value="Site Visit Scheduled">
                            Site Visit Scheduled
                          </option>
                          <option value="Closed">Closed</option>
                        </select>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </section>
    </PageTransition>
  )
}
