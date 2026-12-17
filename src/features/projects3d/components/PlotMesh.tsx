import { Edges, Line } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useMemo, useRef, type MutableRefObject } from 'react'
import * as THREE from 'three'
import type { MasterplanPlot, VisualizationMode } from '../types'
import {
  createLabelTexture,
  createShapeFromPolygon,
  getPBRTextures,
  getPolygonCentroid,
  getPolygonSpan,
} from './geometryUtils'

interface PlotMeshProps {
  plot: MasterplanPlot
  index: number
  totalPlots: number
  sequenceProgressRef: MutableRefObject<number>
  vizMode: VisualizationMode
  isSelected: boolean
  isHovered: boolean
  isBlockDimmed?: boolean
  onSelect: (plot: MasterplanPlot) => void
  onHover: (plot: MasterplanPlot | null) => void
}

const PLOT_STATUS_COLORS: Record<MasterplanPlot['status'], string> = {
  Available: '#4C9B6B',
  Sold: '#C45252',
  Reserved: '#DF8B3F',
  'Not Updated': '#8D9199',
}

export function PlotMesh({
  plot,
  index,
  totalPlots,
  sequenceProgressRef,
  vizMode,
  isSelected,
  isHovered,
  isBlockDimmed = false,
  onSelect,
  onHover,
}: PlotMeshProps) {
  const groupRef = useRef<THREE.Group>(null)
  const labelMatRef = useRef<THREE.MeshBasicMaterial>(null)
  const isTechnical = vizMode === 'technical'
  const isNight = vizMode === 'night'

  const depth = isTechnical ? 0.24 : 0.88

  const {
    geometry,
    centroid,
    labelSize,
    labelTexture,
    plotPBR,
    soilPBR,
    outlinePts,
    naturalTint,
  } = useMemo(() => {
    const shape = createShapeFromPolygon(plot.polygon)
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth,
      bevelEnabled: !isTechnical,
      bevelThickness: 0.06,
      bevelSize: 0.06,
      bevelSegments: 2,
    })
    geo.computeVertexNormals()

    const center = getPolygonCentroid(plot.polygon)
    const span = getPolygonSpan(plot.polygon)
    const minSide = Math.min(span.width, span.depth)
    const size = Math.min(Math.max(minSide * 0.62, 1.25), 2.75)

    const tex = createLabelTexture(plot.shortLabel, {
      color: isTechnical
        ? isSelected
          ? '#0B0B0C'
          : '#E8F2FC'
        : isSelected
          ? '#0B0B0C'
          : '#1C1A17',
      bg: isTechnical
        ? isSelected
          ? '#DFC7A4'
          : 'rgba(13, 21, 32, 0.72)'
        : isSelected
          ? '#F8F5EF'
          : 'rgba(248, 245, 239, 0.78)',
      borderColor: isSelected ? '#C8A97E' : 'transparent',
      fontSize: 44,
      width: 192,
      height: 88,
    })

    const pts: [number, number, number][] = plot.polygon.map(([x, z]) => [
      x,
      depth + (isTechnical ? 0.02 : 0.08),
      z,
    ])
    if (pts.length > 0) pts.push(pts[0])

    // Subtle organic hue/brightness variation per surveyed plot
    const baseHex = new THREE.Color(PLOT_STATUS_COLORS[plot.status])
    const variation = ((index * 17) % 9) - 4
    baseHex.offsetHSL(variation * 0.002, variation * 0.004, variation * 0.005)

    return {
      geometry: geo,
      centroid: center,
      labelSize: size,
      labelTexture: tex,
      plotPBR: getPBRTextures('plotTop'),
      soilPBR: getPBRTextures('soil'),
      outlinePts: pts,
      naturalTint: `#${baseHex.getHexString()}`,
    }
  }, [plot.polygon, plot.shortLabel, plot.status, index, isSelected, isTechnical, depth])

  const topColor = useMemo(() => {
    if (isSelected) return '#D4B78B'
    if (isHovered) return isTechnical ? '#344966' : '#DDD5C2'
    if (isBlockDimmed) return isTechnical ? '#101824' : '#656970'
    if (isTechnical) {
      return plot.status === 'Not Updated'
        ? '#1A2433'
        : PLOT_STATUS_COLORS[plot.status]
    }
    return plot.status === 'Not Updated' ? naturalTint : PLOT_STATUS_COLORS[plot.status]
  }, [isSelected, isHovered, isBlockDimmed, isTechnical, plot.status, naturalTint])

  const edgeColor = useMemo(() => {
    if (isSelected) return '#FFF6E3'
    if (isHovered) return '#E5CDA5'
    if (isTechnical) return plot.blockColor ?? '#8AB4E8'
    if (isNight) return '#A88E68'
    return '#E5DFD2'
  }, [isSelected, isHovered, isTechnical, isNight, plot.blockColor])

  const targetY = isSelected ? 0.42 : isHovered ? 0.16 : 0

  // Progressive staggered land transformation reveal + hover/select lift
  const startWindow = 0.5 + (index / Math.max(1, totalPlots)) * 0.16
  const endWindow = startWindow + 0.07

  useFrame((_, delta) => {
    if (!groupRef.current) return
    const p = sequenceProgressRef.current
    const reveal = THREE.MathUtils.clamp(
      (p - startWindow) / Math.max(0.01, endWindow - startWindow),
      0,
      1,
    )
    // Ease out cubic
    const easedReveal = 1 - Math.pow(1 - reveal, 3)

    groupRef.current.visible = easedReveal > 0.01
    groupRef.current.scale.y = Math.max(0.01, easedReveal)

    if (Math.abs(groupRef.current.position.y - targetY) > 0.001) {
      groupRef.current.position.y = THREE.MathUtils.damp(
        groupRef.current.position.y,
        targetY,
        11,
        Math.min(delta, 0.1),
      )
    }

    if (labelMatRef.current) {
      const labelFade = THREE.MathUtils.clamp((p - 0.72) / 0.09, 0, 1)
      labelMatRef.current.opacity = 0.96 * labelFade
    }
  })

  return (
    <group ref={groupRef}>
      <mesh
        geometry={geometry}
        rotation={[-Math.PI / 2, 0, 0]}
        castShadow={!isTechnical}
        receiveShadow={!isTechnical}
        onClick={(e) => {
          e.stopPropagation()
          if (sequenceProgressRef.current >= 0.9) onSelect(plot)
        }}
        onPointerOver={(e) => {
          e.stopPropagation()
          if (sequenceProgressRef.current >= 0.9) {
            document.body.style.cursor = 'pointer'
            onHover(plot)
          }
        }}
        onPointerOut={(e) => {
          e.stopPropagation()
          document.body.style.cursor = 'auto'
          onHover(null)
        }}
      >
        <meshStandardMaterial
          attach="material-0"
          color={topColor}
          map={isTechnical ? undefined : plotPBR.map}
          bumpMap={isTechnical ? undefined : plotPBR.bumpMap}
          bumpScale={0.04}
          roughnessMap={isTechnical ? undefined : plotPBR.roughnessMap}
          roughness={isTechnical ? 0.88 : isSelected ? 0.55 : 0.82}
          metalness={isSelected ? 0.18 : 0.03}
          emissive={
            isSelected
              ? '#C8A97E'
              : isHovered
                ? '#9B7B52'
                : isNight
                  ? '#1A1C24'
                  : '#000000'
          }
          emissiveIntensity={
            isSelected ? 0.22 : isHovered ? 0.12 : isNight ? 0.25 : 0
          }
        />

        <meshStandardMaterial
          attach="material-1"
          color={isTechnical ? '#243448' : isSelected ? '#9D815A' : '#85705A'}
          map={isTechnical ? undefined : soilPBR.map}
          bumpMap={isTechnical ? undefined : soilPBR.bumpMap}
          bumpScale={0.08}
          roughness={0.92}
          metalness={0.02}
        />

        <Edges threshold={14} color={edgeColor} />
      </mesh>

      {(isSelected || isHovered) && outlinePts.length > 1 && (
        <Line
          points={outlinePts}
          color={isSelected ? '#FFF4DD' : '#C8A97E'}
          lineWidth={isSelected ? 3.5 : 2.2}
        />
      )}

      <mesh
        position={[centroid[0], depth + (isTechnical ? 0.03 : 0.09), centroid[1]]}
        rotation={[-Math.PI / 2, 0, 0]}
        raycast={() => null}
      >
        <planeGeometry args={[labelSize * 1.45, labelSize * 0.66]} />
        <meshBasicMaterial
          ref={labelMatRef}
          map={labelTexture}
          transparent
          depthWrite={false}
          opacity={0.96}
        />
      </mesh>
    </group>
  )
}
