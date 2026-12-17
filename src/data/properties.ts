import type { Property, PropertyCategory } from '../types/property'
import { assetUrl } from '../lib/assets'

export const PROPERTY_CATEGORIES: readonly PropertyCategory[] = [
  'Residential Plots',
  'Commercial Properties',
  'Open Plots',
  'Residential Projects',
] as const

/**
 * Original Verified Projects (Source-of-Truth Layouts)
 * -------------------------------------------------------------------------
 * Contains exclusively the original SANVI INFRA PROJECTS developments
 * reconstructed from uploaded layout plans: Bypass Kalvakuthi and Manneguda.
 */
export const ORIGINAL_PROPERTIES: Property[] = [
  {
    id: 'bypass-kalvakuthi',
    slug: 'bypass-kalvakuthi',
    name: 'Bypass Kalvakuthi',
    category: 'Residential Plots',
    location: 'Kotra Village & GP, Veldanda Mandal, Nagarkurnool Dist.',
    corridor: 'Sy. No. 473/Part, 475/Part, 476/Part',
    priceLabel: 'Price Upon Enquiry',
    sizeLabel: 'Acres 07 – 38.8 Guntas (Total 38,576.80 Sq. Yds.)',
    availablePlotSizes: [
      'Block 3 (Pink): 105.91 – 302.50 Sq. Yds. (Plots 1–14)',
      'Block 4 (Blue): 145.66 – 411.44 Sq. Yds. (Plots 1–28)',
      'Block 2 (Red): 231.55 – 617.68 Sq. Yds. (Plots 1–18)',
      'Block 1 (Yellow): Refer original 2D plan / contact 9440225321',
    ],
    approvalStatus: 'Verified Approved',
    verifiedApprovals: ['DTCP'],
    approvalNote:
      'DTCP Approved Layout (Block 2: DTLP No. 106/2022/DTCPO/NGKL · Block 3: DTLP No. 109/2022/DTCPO/NGKL).',
    isDemo: false,
    shortSummary:
      'DTCP Approved residential plotted layout spanning Acres 07 – 38.8 Guntas (38,576.80 Sq. Yds.) with 33\'-0" & 40\'-0" proposed roads and 10% park.',
    description:
      'Bypass Kalvakuthi is a DTCP Approved Draft Technical Layout Pattern situated in Sy. No. 473/Part, 475/Part, 476/Part at Kotra Village & GP, Veldanda Mandal, Nagarkurnool Dist. Designed with 55.00% plotted area (21,202.00 Sq. Yds.), 35.00% roads (13,256.00 Sq. Yds.), and 10.00% dedicated park space (3,876.00 Sq. Yds.). Inspect individual blocks and plots interactively in our 3D masterplan.',
    highlights: [
      'DTCP Approved Layout (DTLP 106/2022 & 109/2022/DTCPO/NGKL)',
      'Total Extent: Acres 07 – 38.8 Guntas (38,576.80 Sq. Yds.)',
      'Proposed 33\'-0" & 40\'-0" internal avenues + existing 33\'-0" road connection',
      '55% Plotted Area · 35% Roads · 10% Dedicated Park Space',
    ],
    images: [
      {
        url: assetUrl('/layouts/bypass-kalvakuthi-2d.jpg'),
        alt: 'Bypass Kalvakuthi original DTCP layout masterplan',
        caption: 'Original DTCP Layout Reference — Sy. No. 473/P, 475/P, 476/P',
      },
      {
        url: assetUrl('/images/aerial-land-twilight.jpg'),
        alt: 'Aerial perspective of Bypass Kalvakuthi plotted development',
        caption: 'Illustrative Aerial Perspective — Residential Plotted Enclave',
      },
    ],
  },
  {
    id: 'manneguda',
    slug: 'manneguda',
    name: 'Manneguda',
    category: 'Open Plots',
    location: 'Manneguda (v), Telangana',
    corridor: 'Sy. No. 498 & 499 · 2GTS Layout',
    priceLabel: 'Price Upon Enquiry',
    sizeLabel: 'Total 27,054 Sq. Yds. (62 Plots · 18,921 Sq. Yds. Plotted)',
    availablePlotSizes: [
      '62 Surveyed Plot Parcels (Indexed M-01 to M-62)',
      'Total Plotted Area: 18,921 Sq. Yds. (incl. CAD dimensions in feet)',
      'Total Road Area: 8,133 Sq. Yds. (incl. H.T.L 2,863 Sq. Yds.)',
    ],
    approvalStatus: 'Verification Pending',
    verifiedApprovals: [],
    approvalNote:
      '2GTS Layout CAD Plan in Sy. No. 498 & 499. Contact SANVI INFRA PROJECTS on 9440225321 for verified statutory approval and plot availability records.',
    isDemo: false,
    shortSummary:
      '62-parcel open plotted masterplan in Sy. No. 498 & 499, Manneguda (v), spanning 27,054 Sq. Yds. with CAD-verified plot areas and dimensions.',
    description:
      'Manneguda (2GTS Layout) encompasses 27,054 Sq. Yds. across Survey Numbers 498 & 499 in Manneguda (v), comprising 18,921 Sq. Yds. of net plotted area across 62 surveyed parcels (M-01 to M-62) and 8,133 Sq. Yds. of road network including H.T.L corridor reservation. Explore every parcel in exact CAD proportion inside our interactive 3D masterplan.',
    highlights: [
      'Survey Numbers: Sy. No. 498 & 499 · 2GTS Layout',
      '62 Individual Plot Parcels with CAD-verified areas & feet dimensions',
      'Net Plotted Area: 18,921 Sq. Yds. · Total Area: 27,054 Sq. Yds.',
      'Direct plot-by-plot inspection in Interactive 3D & Original 2D CAD PDF',
    ],
    images: [
      {
        url: assetUrl('/layouts/manneguda-2d.png'),
        alt: 'Manneguda Sy. No. 498 & 499 2GTS CAD Layout Plan',
        caption: 'Original 2D CAD Layout — Sy. No. 498 & 499 (Manneguda)',
      },
      {
        url: assetUrl('/images/aerial-land-twilight.jpg'),
        alt: 'Aerial perspective of Manneguda plotted land development',
        caption: 'Illustrative Aerial Perspective — Manneguda Layout',
      },
    ],
  },
]
