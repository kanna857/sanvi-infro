import {
  CheckCircle2,
  Clock,
  Download,
  ExternalLink,
  Eye,
  FileText,
  ShieldCheck,
  X,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { fetchProjectDocuments } from '../../../lib/supabase'
import type { ProjectApprovalDocument } from '../types'

interface ApprovalDocumentsSectionProps {
  projectId: 'bypass-kalvakuthi' | 'manneguda'
  projectName: string
}

export function ApprovalDocumentsSection({
  projectId,
  projectName,
}: ApprovalDocumentsSectionProps) {
  const [docs, setDocs] = useState<ProjectApprovalDocument[]>([])
  const [previewDoc, setPreviewDoc] = useState<ProjectApprovalDocument | null>(
    null,
  )

  useEffect(() => {
    let active = true
    fetchProjectDocuments(projectId).then((items) => {
      if (active) setDocs(items)
    })
    return () => {
      active = false
    }
  }, [projectId])

  return (
    <section className="border-t border-[#0B0B0C]/10 bg-[#F8F5EF] py-20 text-[#151515]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <span className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.26em] text-[#9B7B52]">
            <ShieldCheck className="h-4 w-4" />
            Project-Specific Regulatory Records
          </span>
          <h2 className="mt-2 font-serif text-3xl font-medium text-[#0B0B0C] sm:text-4xl">
            Approval Documents — {projectName}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#5C5852]">
            Inspect uploaded layout drawings and statutory approval records
            specifically associated with {projectName}. General company
            standards are never displayed as project certificates.
          </p>
        </div>

        <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {docs.map((doc) => (
            <div
              key={doc.id}
              className="flex flex-col justify-between rounded-sm border border-[#0B0B0C]/12 bg-white p-6 shadow-xs"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-sm bg-[#0B0B0C] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#C8A97E]">
                    {doc.docType}
                  </span>
                  {doc.verified && doc.fileUrl ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-800">
                      <CheckCircle2 className="h-3 w-3" />
                      Uploaded File
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#EFEAE0] px-2.5 py-0.5 text-[10px] font-semibold text-[#5C5852]">
                      <Clock className="h-3 w-3 text-[#9B7B52]" />
                      Pending Upload
                    </span>
                  )}
                </div>

                <h3 className="mt-4 font-serif text-xl font-medium text-[#0B0B0C]">
                  {doc.title}
                </h3>
                {doc.referenceNumber && (
                  <p className="mt-1 text-xs font-semibold text-[#9B7B52]">
                    {doc.referenceNumber}
                  </p>
                )}
                <p className="mt-2.5 text-xs leading-relaxed text-[#5C5852]">
                  {doc.notes}
                </p>
              </div>

              <div className="mt-6 flex flex-wrap gap-2 border-t border-[#0B0B0C]/10 pt-4">
                {doc.fileUrl ? (
                  <>
                    <button
                      type="button"
                      onClick={() => setPreviewDoc(doc)}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-[#0B0B0C] px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#F8F5EF] transition hover:bg-[#1E1E22]"
                    >
                      <Eye className="h-3.5 w-3.5 text-[#C8A97E]" />
                      <span>Preview</span>
                    </button>
                    <a
                      href={doc.fileUrl}
                      download
                      className="inline-flex items-center justify-center gap-1.5 rounded-full border border-[#0B0B0C]/20 px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#0B0B0C] transition hover:border-[#C8A97E]"
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>Download</span>
                    </a>
                  </>
                ) : (
                  <span className="inline-flex w-full items-center justify-center gap-1.5 rounded-full border border-dashed border-[#0B0B0C]/20 px-4 py-2 text-[10px] font-medium uppercase tracking-wider text-[#5C5852]">
                    <FileText className="h-3.5 w-3.5 text-[#9B7B52]" />
                    Upload via Admin Dashboard
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Document PDF / Image Preview Modal */}
      {previewDoc && previewDoc.fileUrl && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Document preview: ${previewDoc.title}`}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
          onClick={() => setPreviewDoc(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-sm border border-[#C8A97E]/45 bg-[#141416] text-[#F8F5EF] shadow-2xl"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-5 py-4">
              <div>
                <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#C8A97E]">
                  {projectName} · {previewDoc.docType}
                </span>
                <h3 className="font-serif text-xl font-medium">
                  {previewDoc.title}
                </h3>
              </div>

              <div className="flex items-center gap-2">
                <a
                  href={previewDoc.fileUrl}
                  download
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#C8A97E] px-4 py-2 text-[11px] font-semibold uppercase tracking-wider text-[#0B0B0C]"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Download</span>
                </a>
                <a
                  href={previewDoc.fileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/20 px-4 py-2 text-[11px] font-semibold uppercase tracking-wider text-[#F8F5EF]"
                >
                  <span>New Tab</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
                <button
                  type="button"
                  onClick={() => setPreviewDoc(null)}
                  aria-label="Close preview"
                  className="rounded-full border border-white/15 p-2 text-[#A59E94] hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-auto bg-[#0B0B0C] p-4">
              {previewDoc.mimeType === 'application/pdf' ||
              previewDoc.fileUrl.toLowerCase().endsWith('.pdf') ? (
                <iframe
                  src={previewDoc.fileUrl}
                  title={previewDoc.title}
                  className="h-[72vh] w-full rounded-sm border border-white/10 bg-white"
                />
              ) : (
                <div className="flex justify-center">
                  <img
                    src={previewDoc.fileUrl}
                    alt={previewDoc.title}
                    className="max-h-[75vh] w-auto rounded-sm object-contain"
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
