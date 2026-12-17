import * as THREE from 'three'
import type { MasterplanProject, TransformationStage } from '../types'

export const TRANSFORMATION_STAGES: TransformationStage[] = [
  {
    index: 0,
    code: '01',
    title: 'Original Natural Terrain',
    subtitle: 'Wide aerial establishing view of the site topography',
  },
  {
    index: 1,
    code: '02',
    title: 'Development Boundary',
    subtitle: 'Demarcating the outer perimeter and survey alignment',
  },
  {
    index: 2,
    code: '03',
    title: 'Planned Layout Formation',
    subtitle: 'Grading the land surface into the proposed masterplan',
  },
  {
    index: 3,
    code: '04',
    title: 'Internal Road Network',
    subtitle: 'Revealing asphalt carriageways, concrete curbs & sidewalks',
  },
  {
    index: 4,
    code: '05',
    title: 'Individual Plot Parcels',
    subtitle: 'Progressive reveal of proposed plotted divisions',
  },
  {
    index: 5,
    code: '06',
    title: 'Boundaries & Plot Numbers',
    subtitle: 'Survey demarcation markers and reference numbering',
  },
  {
    index: 6,
    code: '07',
    title: 'Landscaping, Parks & Lighting',
    subtitle: 'Green parks, avenue trees, shrubs & streetlights',
  },
  {
    index: 7,
    code: '08',
    title: 'Complete Proposed Masterplan',
    subtitle: 'Interactive 3D visualization ready for plot exploration',
  },
]

export function stageIndexForProgress(p: number): number {
  if (p < 0.12) return 0
  if (p < 0.24) return 1
  if (p < 0.36) return 2
  if (p < 0.52) return 3
  if (p < 0.72) return 4
  if (p < 0.82) return 5
  if (p < 0.93) return 6
  return 7
}

/**
 * Builds an independent architectural drone spline (position & lookAt curves)
 * tailored to each project's real geometry and road axes.
 */
export function buildProjectDroneCurves(project: MasterplanProject): {
  posCurve: THREE.CatmullRomCurve3
  targetCurve: THREE.CatmullRomCurve3
} {
  if (project.id === 'bypass-kalvakuthi') {
    const posCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-56, 68, -62), // 1. Wide aerial north-west
      new THREE.Vector3(-34, 42, -32), // 2. Descending over North Park & boundary
      new THREE.Vector3(-24, 24, 2), // 3. Skimming western 33' road
      new THREE.Vector3(-4, 20, 26), // 4. Crossing 40'-0" wide main spine
      new THREE.Vector3(34, 28, 52), // 5. Sweeping past Block 2 (Red) & SW road
      new THREE.Vector3(48, 40, 12), // 6. Circling eastern perimeter
      new THREE.Vector3(...project.defaultCameraPosition), // 7. Settle isometric
    ])

    const targetCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 8),
      new THREE.Vector3(-8, 0, -14),
      new THREE.Vector3(-8, 0, 6),
      new THREE.Vector3(0, 0, 22),
      new THREE.Vector3(4, 0, 34),
      new THREE.Vector3(0, 0, 14),
      new THREE.Vector3(0, 0, 10),
    ])

    return { posCurve, targetCurve }
  }

  // Manneguda (Sy. No. 498 & 499, 2GTS Layout)
  const posCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-58, 66, -56), // 1. Wide aerial establishing shot
    new THREE.Vector3(-34, 38, -22), // 2. Descending over NW/NC boundary
    new THREE.Vector3(-28, 20, 8), // 3. Entering along 45' WIDE ROAD west
    new THREE.Vector3(16, 18, 12), // 4. Skimming across 45' spine & 30' internal roads
    new THREE.Vector3(42, 26, -16), // 5. Sweeping along Existing Road NE
    new THREE.Vector3(42, 40, 32), // 6. Circling SE diagonal edge
    new THREE.Vector3(...project.defaultCameraPosition), // 7. Settle isometric
  ])

  const targetCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(-10, 0, -12),
    new THREE.Vector3(-8, 0, 6),
    new THREE.Vector3(8, 0, 6),
    new THREE.Vector3(10, 0, -4),
    new THREE.Vector3(2, 0, 6),
    new THREE.Vector3(0, 0, 0),
  ])

  return { posCurve, targetCurve }
}
