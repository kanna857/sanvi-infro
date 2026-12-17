import type { MasterplanPlotMetadata, MasterplanProject } from '../types'
import { assetUrl } from '../../../lib/assets'
import {
  BYPASS_KALVAKUTHI_BOUNDARIES,
  BYPASS_KALVAKUTHI_PLOT_POLYGONS,
  BYPASS_KALVAKUTHI_ROADS,
  BYPASS_KALVAKUTHI_ZONES,
} from './geometry/bypassKalvakuthiGeometry'

/**
 * Bypass Kalvakuthi Plot Information Table
 * -------------------------------------------------------------------------
 * Update `status`, `area`, `dimensions`, `price`, or `description` here
 * without modifying any 3D scene or geometry code.
 * Supported statuses: 'Not Updated' | 'Available' | 'Reserved' | 'Sold'
 */

const b3Areas: Record<string, string> = {
  '1': '105.91 Sq. Yds.',
  '2': '146.95 Sq. Yds.',
  '3': '242.00 Sq. Yds.',
  '4': '242.00 Sq. Yds.',
  '5': '242.00 Sq. Yds.',
  '6': '242.00 Sq. Yds.',
  '7': '242.00 Sq. Yds.',
  '8': '302.50 Sq. Yds.',
  '9': '242.00 Sq. Yds.',
  '10': '242.00 Sq. Yds.',
  '11': '242.00 Sq. Yds.',
  '12': '242.00 Sq. Yds.',
  '13': '242.00 Sq. Yds.',
  '14': '302.50 Sq. Yds.',
}

const b4Areas: Record<string, string> = {
  '1': '250.00 Sq. Yds.',
  '2': '250.00 Sq. Yds.',
  '3': '250.00 Sq. Yds.',
  '4': '250.00 Sq. Yds.',
  '5': '250.00 Sq. Yds.',
  '6': '250.00 Sq. Yds.',
  '7': '250.00 Sq. Yds.',
  '8': '250.00 Sq. Yds.',
  '9': '411.44 Sq. Yds.',
  '10': '252.54 Sq. Yds.',
  '11': '165.00 Sq. Yds.',
  '12': '242.00 Sq. Yds.',
  '13': '242.00 Sq. Yds.',
  '14': '242.00 Sq. Yds.',
  '15': '302.50 Sq. Yds.',
  '16': '242.00 Sq. Yds.',
  '17': '242.00 Sq. Yds.',
  '18': '242.00 Sq. Yds.',
  '19': '242.00 Sq. Yds.',
  '20': '242.00 Sq. Yds.',
  '21': '302.50 Sq. Yds.',
  '22': '242.00 Sq. Yds.',
  '23': '242.00 Sq. Yds.',
  '24': '242.00 Sq. Yds.',
  '25': '242.00 Sq. Yds.',
  '26': '242.00 Sq. Yds.',
  '27': '145.66 Sq. Yds.',
  '28': '165.91 Sq. Yds.',
}

const b2Areas: Record<string, string> = {
  '1': '231.55 Sq. Yds.',
  '2': '243.75 Sq. Yds.',
  '3': '257.50 Sq. Yds.',
  '4': '271.87 Sq. Yds.',
  '5': '285.00 Sq. Yds.',
  '6': '298.12 Sq. Yds.',
  '7': '309.37 Sq. Yds.',
  '8': '595.65 Sq. Yds.',
  '9': '516.25 Sq. Yds.',
  '10': '372.78 Sq. Yds.',
  '11': '343.54 Sq. Yds.',
  '12': '617.68 Sq. Yds.',
  '13': '260.00 Sq. Yds.',
  '14': '260.00 Sq. Yds.',
  '15': '260.00 Sq. Yds.',
  '16': '260.00 Sq. Yds.',
  '17': '260.00 Sq. Yds.',
  '18': '260.00 Sq. Yds.',
}

export const BYPASS_KALVAKUTHI_PLOTS_DATA: MasterplanPlotMetadata[] = [
  // Block 1 (Yellow) — Western Row (areas illegible in low-res source)
  ...Array.from({ length: 17 }, (_, idx) => {
    const num = String(21 - idx)
    return {
      id: `kalva-b1-p${num}`,
      plotNumber: `Block 1 – Plot ${num}`,
      shortLabel: num,
      block: 'Block 1 (Yellow)',
      blockColor: '#D4B24C',
      status: 'Not Updated' as const,
      description:
        'Block 1 (Yellow) western plot. Refer to the original 2D plan for exact survey area and dimensions.',
    }
  }),

  // Block 3 (Pink) — Plots 1 to 14
  ...Array.from({ length: 14 }, (_, idx) => {
    const num = String(idx + 1)
    return {
      id: `kalva-b3-p${num}`,
      plotNumber: `Block 3 – Plot ${num}`,
      shortLabel: num,
      block: 'Block 3 (Pink)',
      blockColor: '#C96DA7',
      area: b3Areas[num],
      status: 'Not Updated' as const,
      description:
        'Block 3 (Pink) residential plot (DTLP No. 109/2022/DTCPO/NGKL).',
    }
  }),

  // Lower SW Central Row (Plots 1 to 4 — verify block assignment on 2D source)
  ...['1', '2', '3', '4'].map((num) => ({
    id: `kalva-sw-c-${num}`,
    plotNumber: `Plot ${num} (SW Central Row)`,
    shortLabel: num,
    block: 'SW Central Row (Verify Block on 2D Plan)',
    blockColor: '#9E8D74',
    status: 'Not Updated' as const,
    description:
      'Plot in the southwest central row below the 40\'-0" road. Verify exact block color and area on the original 2D plan.',
  })),

  // Block 4 (Blue) — Plots 1 to 28
  ...[
    '28', '27', '26', '25', '24', '23', '22',
    '21', '20', '19', '18', '17', '16', '15',
    '14', '13', '12', '11', '10',
    '2', '3', '4', '5', '6', '7', '8', '9', '1',
  ].map((num) => ({
    id: `kalva-b4-p${num}`,
    plotNumber: `Block 4 – Plot ${num}`,
    shortLabel: num,
    block: 'Block 4 (Blue)',
    blockColor: '#5B7CC9',
    area: b4Areas[num],
    status: 'Not Updated' as const,
    description: 'Block 4 (Blue) residential plot.',
  })),

  // Block 2 (Red) — Plots 1 to 18
  ...[
    '18', '17', '16', '15', '14', '13', '12',
    '1', '2', '3', '4', '5', '6', '7', '8', '9', '11', '10',
  ].map((num) => ({
    id: `kalva-b2-p${num}`,
    plotNumber: `Block 2 – Plot ${num}`,
    shortLabel: num,
    block: 'Block 2 (Red)',
    blockColor: '#C95656',
    area: b2Areas[num],
    status: 'Not Updated' as const,
    description:
      'Block 2 (Red) residential plot (DTLP No. 106/2022/DTCPO/NGKL).',
  })),
]

export const bypassKalvakuthiProject: MasterplanProject = {
  id: 'bypass-kalvakuthi',
  slug: 'bypass-kalvakuthi',
  name: 'Bypass Kalvakuthi',
  subtitle: 'DTCP Approved Draft Technical Layout Pattern',
  location: 'Kotra Village & GP, Veldanda Mandal, Nagarkurnool Dist.',
  surveyNumbers: 'Sy. No. 473/Part, 475/Part, 476/Part',
  layoutType: 'DTCP Approved Residential Plots Layout',
  approvalSummary:
    'DTCP Approved Layout (Block 2: DTLP 106/2022/DTCPO/NGKL · Block 3: DTLP 109/2022/DTCPO/NGKL)',
  geometryMode: 'approximate',
  geometryNote:
    'Approximate 3D Visualization: Preserves macro-layout, 4 blocks, 33\'-0" & 40\'-0" roads, parks, and external connections from the uploaded 354×768px screenshot. Individual plot edge dimensions and Block 1 (Yellow) areas were illegible in the source image and are omitted.',
  areaStatement: [
    { label: 'Extent', value: 'Acres 07 – 38.8 Guntas' },
    { label: 'Total Area', value: '38,576.80 Sq. Yds.' },
    { label: 'Plots (55.00%)', value: '21,202.00 Sq. Yds.' },
    { label: 'Roads (35.00%)', value: '13,256.00 Sq. Yds.' },
    { label: 'Park (10.00%)', value: '3,876.00 Sq. Yds.' },
  ],
  originalPlanUrl: assetUrl('/layouts/bypass-kalvakuthi-2d.jpg'),
  originalPlanPreviewUrl: assetUrl('/layouts/bypass-kalvakuthi-2d.jpg'),
  originalPlanType: 'image',
  defaultCameraPosition: [36, 48, 56],
  topCameraPosition: [0, 88, 12],
  zones: BYPASS_KALVAKUTHI_ZONES,
  boundaryPolygons: BYPASS_KALVAKUTHI_BOUNDARIES,
  roads: BYPASS_KALVAKUTHI_ROADS,
  plots: BYPASS_KALVAKUTHI_PLOTS_DATA.map((meta) => ({
    ...meta,
    polygon: BYPASS_KALVAKUTHI_PLOT_POLYGONS[meta.id] ?? [],
  })),
}
