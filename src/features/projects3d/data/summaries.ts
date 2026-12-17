import type { MasterplanSummary } from '../types'
import { assetUrl } from '../../../lib/assets'

export const MASTERPLAN_SUMMARIES: MasterplanSummary[] = [
  {
    id: 'bypass-kalvakuthi',
    slug: 'bypass-kalvakuthi',
    name: 'Bypass Kalvakuthi',
    location: 'Kotra Village & GP, Veldanda Mandal, Nagarkurnool Dist.',
    surveyNumbers: 'Sy. No. 473/Part, 475/Part, 476/Part',
    layoutType: 'DTCP Approved Residential Plots Layout',
    geometryMode: 'approximate',
    areaStatement: [
      { label: 'Extent', value: 'Acres 07 – 38.8 Guntas' },
      { label: 'Total Area', value: '38,576.80 Sq. Yds.' },
      { label: 'Plots (55.00%)', value: '21,202.00 Sq. Yds.' },
      { label: 'Roads (35.00%)', value: '13,256.00 Sq. Yds.' },
    ],
    originalPlanUrl: assetUrl('/layouts/bypass-kalvakuthi-2d.jpg'),
    originalPlanPreviewUrl: assetUrl('/layouts/bypass-kalvakuthi-2d.jpg'),
  },
  {
    id: 'manneguda',
    slug: 'manneguda',
    name: 'Manneguda',
    location: 'Manneguda (v), Telangana',
    surveyNumbers: 'Sy. No. 498 & 499',
    layoutType: '2GTS Layout (Open Land Masterplan)',
    geometryMode: 'cad-exact',
    areaStatement: [
      { label: 'Plotted Area', value: '18,921 Sq. Yds.' },
      { label: 'Road Area (incl. H.T.L 2,863 Sq. Yds.)', value: '8,133 Sq. Yds.' },
      { label: 'Total Area', value: '27,054 Sq. Yds.' },
      { label: 'Total Parcels', value: '62 Plots' },
    ],
    originalPlanUrl: assetUrl('/layouts/manneguda-2d.pdf'),
    originalPlanPreviewUrl: assetUrl('/layouts/manneguda-2d.png'),
  },
]
