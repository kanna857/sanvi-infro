import type { ProjectApprovalDocument } from '../features/projects3d/types'
import { assetUrl } from '../lib/assets'

/**
 * Project-Specific Regulatory & Layout Document Records
 * -------------------------------------------------------------------------
 * Only genuine uploaded files are linked with `fileUrl`.
 * Missing certificates stay transparently marked as `Pending Upload` rather
 * than borrowing company-wide claims or fabricating registration numbers.
 */
export const PROJECT_APPROVAL_DOCUMENTS: Record<
  'bypass-kalvakuthi' | 'manneguda',
  ProjectApprovalDocument[]
> = {
  'bypass-kalvakuthi': [
    {
      id: 'bk-layout-pattern',
      projectSlug: 'bypass-kalvakuthi',
      docType: 'Layout Drawing',
      title: 'Draft Technical Layout Pattern (DTCP Stamped Plan)',
      referenceNumber: 'DTLP No. 106/2022 & 109/2022/DTCPO/NGKL',
      fileUrl: assetUrl('/layouts/bypass-kalvakuthi-2d.jpg'),
      mimeType: 'image/jpeg',
      verified: true,
      notes:
        'Uploaded original layout plan for Sy. No. 473/Part, 475/Part, 476/Part (Kotra Village & GP, Veldanda Mandal, Nagarkurnool Dist.).',
    },
    {
      id: 'bk-dtcp-cert',
      projectSlug: 'bypass-kalvakuthi',
      docType: 'DTCP',
      title: 'DTCP Proceeding / Final Technical Approval Copy',
      referenceNumber: 'DTLP 106/2022 & 109/2022/DTCPO/NGKL (Block 1 & 4 pending)',
      mimeType: 'application/pdf',
      verified: false,
      notes:
        'Full proceeding PDF and individual Block 1 / Block 4 DTLP sheets will be available after admin document upload.',
    },
    {
      id: 'bk-rera-doc',
      projectSlug: 'bypass-kalvakuthi',
      docType: 'RERA',
      title: 'RERA Registration Documentation',
      mimeType: 'application/pdf',
      verified: false,
      notes:
        'Applicable RERA registration records are displayed strictly after project-specific certificate upload.',
    },
  ],
  manneguda: [
    {
      id: 'mg-cad-pdf',
      projectSlug: 'manneguda',
      docType: 'Layout Drawing',
      title: 'Manneguda 2GTS Layout CAD Plan (Original PDF)',
      referenceNumber: 'Sy. No. 498 & 499 · 24-12-2024',
      fileUrl: assetUrl('/layouts/manneguda-2d.pdf'),
      mimeType: 'application/pdf',
      verified: true,
      notes:
        'Uploaded CAD layout drawing in feet covering 27,054 Sq. Yds. total area and 62 plotted parcels.',
    },
    {
      id: 'mg-hmda-dtcp',
      projectSlug: 'manneguda',
      docType: 'HMDA',
      title: 'HMDA / DTCP Layout Sanction Certificate',
      mimeType: 'application/pdf',
      verified: false,
      notes:
        'Project-specific HMDA/DTCP sanction letter is not yet uploaded; company-wide standards do not substitute for project certificates.',
    },
    {
      id: 'mg-supporting',
      projectSlug: 'manneguda',
      docType: 'Supporting',
      title: 'Survey & Link Document Summary',
      mimeType: 'application/pdf',
      verified: false,
      notes:
        'Upload additional supporting survey records or clearance certificates via the Supabase Admin Dashboard.',
    },
  ],
}
