import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import type { MasterplanPlot, VisualizationMode } from '../types'
import { getPolygonCentroid, getPolygonSpan } from './geometryUtils'

interface BuildingPreviewProps {
  plot: MasterplanPlot
  vizMode: VisualizationMode
}

/**
 * Optional illustrative architectural residence massing inside
 * the selected plot footprint. Strictly labeled as illustrative.
 */
export function BuildingPreview({ plot, vizMode }: BuildingPreviewProps) {
  const groupRef = useRef<THREE.Group>(null)

  const { cx, cz, footprintScale } = useMemo(() => {
    const [x, z] = getPolygonCentroid(plot.polygon)
    const span = getPolygonSpan(plot.polygon)
    const minSide = Math.min(span.width, span.depth)
    const scale = THREE.MathUtils.clamp(minSide * 0.42, 0.9, 2.6)
    return { cx: x, cz: z, footprintScale: scale }
  }, [plot.polygon])

  useFrame((_, delta) => {
    if (!groupRef.current) return
    groupRef.current.scale.y = THREE.MathUtils.damp(
      groupRef.current.scale.y,
      1,
      9,
      Math.min(delta, 0.1),
    )
  })

  const windowEmissive =
    vizMode === 'night' ? 1.85 : vizMode === 'golden-hour' ? 0.9 : 0.25

  return (
    <group
      ref={groupRef}
      position={[cx, 0.92, cz]}
      scale={[footprintScale, 0.02, footprintScale]}
    >
      <mesh position={[0, 0.08, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.45, 0.16, 1.15]} />
        <meshStandardMaterial color="#383530" roughness={0.85} />
      </mesh>
      <mesh position={[-0.08, 0.38, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.15, 0.44, 0.92]} />
        <meshStandardMaterial color="#F2ECE1" roughness={0.65} />
      </mesh>
      <mesh position={[0.42, 0.36, 0.04]} castShadow>
        <boxGeometry args={[0.24, 0.36, 0.72]} />
        <meshStandardMaterial
          color="#23303B"
          metalness={0.5}
          roughness={0.2}
          emissive="#FFD59A"
          emissiveIntensity={windowEmissive}
        />
      </mesh>
      <mesh position={[0.08, 0.78, -0.05]} castShadow receiveShadow>
        <boxGeometry args={[1.05, 0.36, 0.78]} />
        <meshStandardMaterial color="#E5D9C5" roughness={0.6} />
      </mesh>
      <mesh position={[0.08, 0.78, 0.35]}>
        <boxGeometry args={[0.82, 0.22, 0.04]} />
        <meshStandardMaterial
          color="#1E2832"
          metalness={0.55}
          roughness={0.18}
          emissive="#FFCF8B"
          emissiveIntensity={windowEmissive}
        />
      </mesh>
      <mesh position={[0.08, 0.99, -0.02]} castShadow>
        <boxGeometry args={[1.22, 0.07, 0.94]} />
        <meshStandardMaterial color="#18181B" roughness={0.55} metalness={0.2} />
      </mesh>
      <mesh position={[-0.35, 0.62, 0.36]} castShadow>
        <boxGeometry args={[0.55, 0.04, 0.34]} />
        <meshStandardMaterial color="#C8A97E" roughness={0.4} metalness={0.45} />
      </mesh>
    </group>
  )
}
