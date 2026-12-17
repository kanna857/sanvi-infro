import * as THREE from 'three'

export function createShapeFromPolygon(pts: [number, number][]): THREE.Shape {
  const shape = new THREE.Shape()
  if (pts.length === 0) return shape

  shape.moveTo(pts[0][0], -pts[0][1])
  for (let i = 1; i < pts.length; i++) {
    shape.lineTo(pts[i][0], -pts[i][1])
  }
  shape.closePath()
  return shape
}

export function getPolygonCentroid(pts: [number, number][]): [number, number] {
  if (pts.length === 0) return [0, 0]
  let sx = 0
  let sz = 0
  for (const [x, z] of pts) {
    sx += x
    sz += z
  }
  return [sx / pts.length, sz / pts.length]
}

export function getPolygonSpan(pts: [number, number][]): {
  width: number
  depth: number
} {
  if (pts.length === 0) return { width: 1, depth: 1 }
  let minX = Infinity
  let maxX = -Infinity
  let minZ = Infinity
  let maxZ = -Infinity
  for (const [x, z] of pts) {
    if (x < minX) minX = x
    if (x > maxX) maxX = x
    if (z < minZ) minZ = z
    if (z > maxZ) maxZ = z
  }
  return {
    width: Math.max(0.5, maxX - minX),
    depth: Math.max(0.5, maxZ - minZ),
  }
}

/**
 * Computes an inset carriageway polygon from a road strip polygon
 * (insetting along the road's narrow lateral axis so sidewalks/curbs
 * sit cleanly along both sides while end intersections stay flush).
 */
export function createRoadCarriagewayPolygon(
  pts: [number, number][],
  curbWidth = 0.34,
): [number, number][] {
  if (pts.length < 4) return pts
  const span = getPolygonSpan(pts)
  const [cx, cz] = getPolygonCentroid(pts)
  const isVertical = span.depth > span.width * 1.4

  return pts.map(([x, z]) => {
    if (isVertical) {
      const dx = x - cx
      const sign = dx >= 0 ? 1 : -1
      const inset = Math.min(Math.abs(dx) * 0.35, curbWidth)
      return [Number((x - sign * inset).toFixed(3)), z]
    }
    const dz = z - cz
    const sign = dz >= 0 ? 1 : -1
    const inset = Math.min(Math.abs(dz) * 0.35, curbWidth)
    return [x, Number((z - sign * inset).toFixed(3))]
  })
}

export {
  createLabelTexture,
  createRoadDashedTexture,
  getPBRTextures,
} from './pbrTextures'
