import * as THREE from 'three'

export interface PBRTextureSet {
  map: THREE.CanvasTexture
  bumpMap: THREE.CanvasTexture
  roughnessMap: THREE.CanvasTexture
}

const pbrCache = new Map<string, PBRTextureSet>()
const labelCache = new Map<string, THREE.CanvasTexture>()
let roadDashTex: THREE.CanvasTexture | null = null

// Fast deterministic 2D hash & smooth value noise for FBM textures
function hash2(ix: number, iy: number, seed: number): number {
  let n = (ix * 374761393 + iy * 668265263 + seed * 1442695041) | 0
  n = (n ^ (n >> 13)) * 1274126177
  n = n ^ (n >> 16)
  return (n >>> 0) / 4294967295
}

function smoothNoise(x: number, y: number, period: number, seed: number): number {
  const xi = Math.floor(x)
  const yi = Math.floor(y)
  const xf = x - xi
  const yf = y - yi

  const u = xf * xf * (3 - 2 * xf)
  const v = yf * yf * (3 - 2 * yf)

  const x0 = ((xi % period) + period) % period
  const x1 = (x0 + 1) % period
  const y0 = ((yi % period) + period) % period
  const y1 = (y0 + 1) % period

  const a = hash2(x0, y0, seed)
  const b = hash2(x1, y0, seed)
  const c = hash2(x0, y1, seed)
  const d = hash2(x1, y1, seed)

  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v
}

function fbmTileable(
  u: number,
  v: number,
  baseFreq: number,
  octaves: number,
  seed: number,
): number {
  let sum = 0
  let amp = 0.5
  let norm = 0
  let freq = baseFreq
  for (let o = 0; o < octaves; o++) {
    sum += amp * smoothNoise(u * freq, v * freq, freq, seed + o * 31)
    norm += amp
    amp *= 0.5
    freq *= 2
  }
  return sum / norm
}

function makeCanvas(size: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas')
  c.width = size
  c.height = size
  const ctx = c.getContext('2d')!
  return [c, ctx]
}

function finalizeTexture(
  canvas: HTMLCanvasElement,
  repeat: number,
  isSRGB: boolean,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas)
  tex.wrapS = THREE.RepeatWrapping
  tex.wrapT = THREE.RepeatWrapping
  tex.repeat.set(repeat, repeat)
  tex.anisotropy = 8
  tex.colorSpace = isSRGB ? THREE.SRGBColorSpace : THREE.NoColorSpace
  tex.needsUpdate = true
  return tex
}

/**
 * Generates tileable multi-octave FBM PBR texture sets (albedo, bump, roughness)
 * for photorealistic grass terrain, parcel tops, soil side faces, asphalt, and curbs.
 */
export function getPBRTextures(
  kind: 'grass' | 'plotTop' | 'soil' | 'asphalt' | 'concrete',
): PBRTextureSet {
  const cached = pbrCache.get(kind)
  if (cached) return cached

  const size = kind === 'soil' || kind === 'concrete' ? 256 : 512
  const [albedoC, albedoCtx] = makeCanvas(size)
  const [bumpC, bumpCtx] = makeCanvas(size)
  const [roughC, roughCtx] = makeCanvas(size)

  const aImg = albedoCtx.createImageData(size, size)
  const bImg = bumpCtx.createImageData(size, size)
  const rImg = roughCtx.createImageData(size, size)

  const seed =
    kind === 'grass'
      ? 101
      : kind === 'plotTop'
        ? 202
        : kind === 'soil'
          ? 303
          : kind === 'asphalt'
            ? 404
            : 505

  for (let py = 0; py < size; py++) {
    const v = py / size
    for (let px = 0; px < size; px++) {
      const u = px / size
      const idx = (py * size + px) * 4

      const broad = fbmTileable(u, v, 6, 4, seed)
      const fine = fbmTileable(u, v, 24, 3, seed + 77)
      const grain = hash2(px, py, seed + 999)

      let r = 128
      let g = 128
      let b = 128
      let bump = 128
      let rough = 210

      if (kind === 'grass') {
        // Natural lush Deccan meadow variation (olive, sage, sunlit green)
        const lush = broad * 0.65 + fine * 0.35
        r = Math.round(78 + lush * 48 + grain * 10)
        g = Math.round(112 + lush * 52 + grain * 12)
        b = Math.round(62 + lush * 28 + grain * 8)
        bump = Math.round(90 + fine * 120 + grain * 35)
        rough = Math.round(215 + fine * 30)
      } else if (kind === 'plotTop') {
        // Warm neutral prepared land parcel (sandy loam + subtle grass/mineral tint)
        const patch = broad * 0.7 + fine * 0.3
        r = Math.round(168 + patch * 34 + grain * 8)
        g = Math.round(162 + patch * 32 + grain * 8)
        b = Math.round(145 + patch * 24 + grain * 6)
        bump = Math.round(105 + fine * 95 + grain * 30)
        rough = Math.round(210 + fine * 35)
      } else if (kind === 'soil') {
        // Stratified earth / retaining wall texture for vertical plot sides
        const strata = smoothNoise(u * 4, v * 14, 16, seed + 13)
        const mix = broad * 0.45 + strata * 0.4 + fine * 0.15
        r = Math.round(106 + mix * 46 + grain * 10)
        g = Math.round(86 + mix * 38 + grain * 8)
        b = Math.round(68 + mix * 26 + grain * 6)
        bump = Math.round(95 + strata * 90 + fine * 50)
        rough = Math.round(225 + fine * 25)
      } else if (kind === 'asphalt') {
        // Fine mineral aggregate dark asphalt
        const agg = fine * 0.55 + grain * 0.45
        const base = 36 + broad * 18 + agg * 22
        r = Math.round(base)
        g = Math.round(base + 1)
        b = Math.round(base + 4)
        bump = Math.round(90 + agg * 135)
        rough = Math.round(185 + fine * 55)
      } else {
        // Brushed warm travertine-concrete sidewalks & curbs
        const m = broad * 0.6 + fine * 0.4
        r = Math.round(198 + m * 24 + grain * 6)
        g = Math.round(192 + m * 23 + grain * 6)
        b = Math.round(180 + m * 20 + grain * 5)
        bump = Math.round(115 + fine * 70 + grain * 25)
        rough = Math.round(195 + fine * 40)
      }

      aImg.data[idx] = Math.min(255, Math.max(0, r))
      aImg.data[idx + 1] = Math.min(255, Math.max(0, g))
      aImg.data[idx + 2] = Math.min(255, Math.max(0, b))
      aImg.data[idx + 3] = 255

      bImg.data[idx] = bump
      bImg.data[idx + 1] = bump
      bImg.data[idx + 2] = bump
      bImg.data[idx + 3] = 255

      rImg.data[idx] = rough
      rImg.data[idx + 1] = rough
      rImg.data[idx + 2] = rough
      rImg.data[idx + 3] = 255
    }
  }

  albedoCtx.putImageData(aImg, 0, 0)
  bumpCtx.putImageData(bImg, 0, 0)
  roughCtx.putImageData(rImg, 0, 0)

  const repeat =
    kind === 'grass'
      ? 14
      : kind === 'asphalt'
        ? 4
        : kind === 'concrete'
          ? 3
          : 1.5

  const set: PBRTextureSet = {
    map: finalizeTexture(albedoC, repeat, true),
    bumpMap: finalizeTexture(bumpC, repeat, false),
    roughnessMap: finalizeTexture(roughC, repeat, false),
  }
  pbrCache.set(kind, set)
  return set
}

export function createLabelTexture(
  text: string,
  options?: {
    color?: string
    bg?: string
    borderColor?: string
    fontSize?: number
    width?: number
    height?: number
  },
): THREE.CanvasTexture {
  const color = options?.color ?? '#141416'
  const bg = options?.bg ?? 'transparent'
  const borderColor = options?.borderColor ?? 'transparent'
  const fontSize = options?.fontSize ?? 44
  const width = options?.width ?? 256
  const height = options?.height ?? 128
  const cacheKey = `${text}|${color}|${bg}|${borderColor}|${fontSize}|${width}x${height}`

  const existing = labelCache.get(cacheKey)
  if (existing) return existing

  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  if (ctx) {
    if (bg !== 'transparent') {
      ctx.fillStyle = bg
      ctx.beginPath()
      ctx.roundRect(8, 8, width - 16, height - 16, 14)
      ctx.fill()
    }
    if (borderColor !== 'transparent') {
      ctx.strokeStyle = borderColor
      ctx.lineWidth = 4
      ctx.beginPath()
      ctx.roundRect(8, 8, width - 16, height - 16, 14)
      ctx.stroke()
    }
    ctx.fillStyle = color
    ctx.font = `700 ${fontSize}px "Plus Jakarta Sans", system-ui, sans-serif`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(text, width / 2, height / 2)
  }

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 8
  texture.needsUpdate = true
  labelCache.set(cacheKey, texture)
  return texture
}

export function createRoadDashedTexture(): THREE.CanvasTexture {
  if (roadDashTex) return roadDashTex
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 32
  const ctx = canvas.getContext('2d')
  if (ctx) {
    ctx.clearRect(0, 0, 512, 32)
    ctx.fillStyle = 'rgba(244, 240, 230, 0.72)'
    for (let x = 10; x < 512; x += 48) {
      ctx.fillRect(x, 12, 24, 8)
    }
  }
  const tex = new THREE.CanvasTexture(canvas)
  tex.wrapS = THREE.RepeatWrapping
  tex.wrapT = THREE.ClampToEdgeWrapping
  tex.colorSpace = THREE.SRGBColorSpace
  tex.needsUpdate = true
  roadDashTex = tex
  return tex
}
