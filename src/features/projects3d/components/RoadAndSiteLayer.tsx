import { Edges, Line } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef, type MutableRefObject } from 'react'
import * as THREE from 'three'
import type { MasterplanProject, VisualizationMode } from '../types'
import {
  createLabelTexture,
  createRoadCarriagewayPolygon,
  createRoadDashedTexture,
  createShapeFromPolygon,
  getPBRTextures,
  getPolygonCentroid,
  getPolygonSpan,
} from './geometryUtils'

interface RoadAndSiteLayerProps {
  project: MasterplanProject
  vizMode: VisualizationMode
  sequenceProgressRef: MutableRefObject<number>
}

export function RoadAndSiteLayer({
  project,
  vizMode,
  sequenceProgressRef,
}: RoadAndSiteLayerProps) {
  const boundaryGroupRef = useRef<THREE.Group>(null)
  const padGroupRef = useRef<THREE.Group>(null)
  const roadGroupRef = useRef<THREE.Group>(null)
  const roadLabelsGroupRef = useRef<THREE.Group>(null)
  const landscapeGroupRef = useRef<THREE.Group>(null)
  const canopySwayRef = useRef<THREE.Group>(null)

  const trunkRef = useRef<THREE.InstancedMesh>(null)
  const canopyMainRef = useRef<THREE.InstancedMesh>(null)
  const canopySubRef = useRef<THREE.InstancedMesh>(null)
  const shrubRef = useRef<THREE.InstancedMesh>(null)
  const lampPostRef = useRef<THREE.InstancedMesh>(null)
  const lampGlowRef = useRef<THREE.InstancedMesh>(null)

  const grassPBR = useMemo(() => getPBRTextures('grass'), [])
  const asphaltPBR = useMemo(() => getPBRTextures('asphalt'), [])
  const concretePBR = useMemo(() => getPBRTextures('concrete'), [])
  const roadDashTex = useMemo(() => createRoadDashedTexture(), [])

  const isTechnical = vizMode === 'technical'
  const isNight = vizMode === 'night'
  const isDaylight = vizMode === 'daylight'

  // Natural Deccan landscape with distant rolling horizon hills
  const terrainGeometry = useMemo(() => {
    const geo = new THREE.PlaneGeometry(480, 480, 96, 96)
    geo.rotateX(-Math.PI / 2)
    const pos = geo.attributes.position
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i)
      const z = pos.getZ(i)
      const dist = Math.hypot(x, z)
      if (dist > 45) {
        const nearBlend = Math.min(1, (dist - 45) / 48)
        const hillBlend = Math.max(0, Math.min(1, (dist - 88) / 85))
        const rolling =
          Math.sin(x * 0.045) * Math.cos(z * 0.04) * 2.4 +
          Math.sin((x + z) * 0.02) * 1.8
        const farHills =
          (Math.sin(x * 0.018 + 0.8) * Math.cos(z * 0.016) * 7.5 +
            Math.cos(x * 0.025 - z * 0.022) * 5.2 +
            4.5) *
          hillBlend
        pos.setY(i, -0.04 + rolling * nearBlend + farHills)
      } else {
        pos.setY(i, -0.04)
      }
    }
    geo.computeVertexNormals()
    return geo
  }, [])

  // Graded site pad base (Stage 3)
  const sitePadGeo = useMemo(() => {
    const poly = project.boundaryPolygons?.[0]
    if (!poly || poly.length < 3) return null
    const shape = createShapeFromPolygon(poly)
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.14,
      bevelEnabled: false,
    })
    return geo
  }, [project.boundaryPolygons])

  const roadMeshes = useMemo(() => {
    return project.roads.map((road) => {
      const carriagewayPoly = createRoadCarriagewayPolygon(road.polygon, 0.36)

      const asphaltShape = createShapeFromPolygon(carriagewayPoly)
      const asphaltGeo = new THREE.ExtrudeGeometry(asphaltShape, {
        depth: 0.24,
        bevelEnabled: false,
      })

      const curbShape = createShapeFromPolygon(road.polygon)
      if (carriagewayPoly.length >= 3) {
        const hole = new THREE.Path()
        hole.moveTo(carriagewayPoly[0][0], -carriagewayPoly[0][1])
        for (let i = 1; i < carriagewayPoly.length; i++) {
          hole.lineTo(carriagewayPoly[i][0], -carriagewayPoly[i][1])
        }
        hole.closePath()
        curbShape.holes.push(hole)
      }
      const curbGeo = new THREE.ExtrudeGeometry(curbShape, {
        depth: 0.34,
        bevelEnabled: true,
        bevelThickness: 0.02,
        bevelSize: 0.02,
        bevelSegments: 1,
      })

      const center = getPolygonCentroid(road.polygon)
      const span = getPolygonSpan(road.polygon)
      const isVertical = span.depth > span.width * 1.4
      const tex = createLabelTexture(road.widthLabel ?? road.label, {
        color: isTechnical ? '#A9D2F8' : '#F8F5EF',
        bg: isTechnical ? 'rgba(9, 14, 21, 0.82)' : 'rgba(20, 21, 24, 0.68)',
        fontSize: 28,
        width: 280,
        height: 74,
      })
      const stripeLength = Math.max(
        4,
        (isVertical ? span.depth : span.width) * 0.84,
      )
      return {
        road,
        asphaltGeo,
        curbGeo,
        center,
        isVertical,
        tex,
        stripeLength,
      }
    })
  }, [project.roads, isTechnical])

  const zoneMeshes = useMemo(() => {
    return project.zones.map((zone) => {
      const shape = createShapeFromPolygon(zone.polygon)
      const geo = new THREE.ExtrudeGeometry(shape, {
        depth: 0.56,
        bevelEnabled: true,
        bevelThickness: 0.05,
        bevelSize: 0.05,
        bevelSegments: 2,
      })
      const center = getPolygonCentroid(zone.polygon)
      const span = getPolygonSpan(zone.polygon)
      const tex = createLabelTexture('LANDSCAPED PARK', {
        color: isTechnical ? '#8AE6BA' : '#F8F5EF',
        bg: 'rgba(18, 42, 28, 0.72)',
        fontSize: 28,
        width: 340,
        height: 76,
      })
      return { zone, geo, center, span, tex }
    })
  }, [project.zones, isTechnical])

  const boundaryWalls = useMemo(() => {
    const segs: { cx: number; cz: number; len: number; angle: number }[] = []
    const poly = project.boundaryPolygons?.[0] ?? []
    for (let i = 0; i < poly.length - 1; i++) {
      const [x1, z1] = poly[i]
      const [x2, z2] = poly[i + 1]
      const dx = x2 - x1
      const dz = z2 - z1
      const len = Math.hypot(dx, dz)
      if (len < 0.3) continue
      segs.push({
        cx: (x1 + x2) / 2,
        cz: (z1 + z2) / 2,
        len,
        angle: -Math.atan2(dz, dx),
      })
    }
    return segs
  }, [project.boundaryPolygons])

  const treePositions = useMemo(() => {
    const positions: [number, number, number][] = []
    project.zones.forEach((zone) => {
      if (zone.kind !== 'park' || zone.polygon.length < 3) return
      const [cx, cz] = getPolygonCentroid(zone.polygon)
      const span = getPolygonSpan(zone.polygon)
      const cols = Math.max(2, Math.floor(span.width / 3.4))
      const rows = Math.max(2, Math.floor(span.depth / 3.6))
      for (let i = 0; i < cols; i++) {
        for (let j = 0; j < rows; j++) {
          const jitterX = (((i * 17 + j * 31) % 7) - 3) * 0.25
          const jitterZ = (((i * 23 + j * 13) % 7) - 3) * 0.25
          const x =
            cx -
            span.width * 0.34 +
            (i / Math.max(1, cols - 1)) * span.width * 0.68 +
            jitterX
          const z =
            cz -
            span.depth * 0.34 +
            (j / Math.max(1, rows - 1)) * span.depth * 0.68 +
            jitterZ
          const scale = 0.85 + ((i * 7 + j * 13) % 5) * 0.14
          positions.push([x, z, scale])
        }
      }
    })

    const poly = project.boundaryPolygons?.[0] ?? []
    for (let i = 0; i < poly.length - 1; i++) {
      const [x1, z1] = poly[i]
      const [x2, z2] = poly[i + 1]
      const segLen = Math.hypot(x2 - x1, z2 - z1)
      const steps = Math.max(1, Math.floor(segLen / 9.0))
      for (let s = 0; s < steps; s++) {
        const t = (s + 0.5) / steps
        const bx = x1 + (x2 - x1) * t
        const bz = z1 + (z2 - z1) * t
        const nx = -(z2 - z1) / (segLen || 1)
        const nz = (x2 - x1) / (segLen || 1)
        const dot = bx * nx + bz * nz
        const sign = dot >= 0 ? 1 : -1
        const ox = bx + nx * sign * 3.8
        const oz = bz + nz * sign * 3.8
        positions.push([ox, oz, 0.95 + ((i + s) % 4) * 0.18])
      }
    }
    return positions
  }, [project.zones, project.boundaryPolygons])

  const shrubPositions = useMemo(() => {
    const shrubs: [number, number, number][] = []
    project.zones.forEach((zone) => {
      if (zone.kind !== 'park') return
      const [cx, cz] = getPolygonCentroid(zone.polygon)
      const span = getPolygonSpan(zone.polygon)
      for (let i = 0; i < 6; i++) {
        const x = cx - span.width * 0.35 + (i / 5) * span.width * 0.7
        shrubs.push([x, cz - span.depth * 0.36, 0.7 + (i % 3) * 0.18])
        shrubs.push([x, cz + span.depth * 0.36, 0.75 + ((i + 1) % 3) * 0.16])
      }
    })
    const poly = project.boundaryPolygons?.[0] ?? []
    for (let i = 0; i < poly.length - 1; i++) {
      const [bx, bz] = poly[i]
      const len = Math.hypot(bx, bz) || 1
      shrubs.push([
        bx + (bx / len) * 2.1,
        bz + (bz / len) * 2.1,
        0.8 + (i % 2) * 0.2,
      ])
    }
    return shrubs
  }, [project.zones, project.boundaryPolygons])

  const lampPositions = useMemo(() => {
    const lamps: [number, number][] = []
    project.roads.forEach((road) => {
      if (road.kind === 'external') return
      const [cx, cz] = getPolygonCentroid(road.polygon)
      const span = getPolygonSpan(road.polygon)
      const isVertical = span.depth > span.width * 1.4
      if (isVertical) {
        const count = Math.max(2, Math.min(5, Math.floor(span.depth / 11)))
        for (let i = 0; i < count; i++) {
          const z =
            cz -
            span.depth * 0.38 +
            (i / Math.max(1, count - 1)) * span.depth * 0.76
          lamps.push([cx - span.width * 0.44, z])
        }
      } else {
        const count = Math.max(2, Math.min(6, Math.floor(span.width / 11)))
        for (let i = 0; i < count; i++) {
          const x =
            cx -
            span.width * 0.38 +
            (i / Math.max(1, count - 1)) * span.width * 0.76
          lamps.push([x, cz - span.depth * 0.44])
        }
      }
    })
    return lamps
  }, [project.roads])

  // Populate multi-tone organic tree canopies + trunks + shrubs + lamps
  useEffect(() => {
    if (!trunkRef.current || !canopyMainRef.current || !canopySubRef.current)
      return
    const dummy = new THREE.Object3D()
    const foliagePalette = isDaylight
      ? ['#3E7540', '#4C8649', '#326336', '#5B9152']
      : isNight
        ? ['#1E3624', '#26422C', '#182B1D', '#2D4C33']
        : ['#466B36', '#567B40', '#395A2C', '#618548']

    const c = new THREE.Color()
    treePositions.forEach(([x, z, scale], idx) => {
      const inPark = project.zones.some((zn) => {
        const [zcx, zcz] = getPolygonCentroid(zn.polygon)
        const s = getPolygonSpan(zn.polygon)
        return (
          Math.abs(x - zcx) < s.width * 0.5 && Math.abs(z - zcz) < s.depth * 0.5
        )
      })
      const groundY = inPark ? 0.56 : 0

      dummy.position.set(x, groundY + 0.48 * scale, z)
      dummy.scale.set(scale, scale, scale)
      dummy.rotation.set(0, idx * 0.8, 0)
      dummy.updateMatrix()
      trunkRef.current!.setMatrixAt(idx, dummy.matrix)

      dummy.position.set(x, groundY + 1.25 * scale, z)
      dummy.scale.set(scale * 1.08, scale * 0.86, scale * 1.08)
      dummy.updateMatrix()
      canopyMainRef.current!.setMatrixAt(idx, dummy.matrix)
      c.set(foliagePalette[idx % foliagePalette.length])
      canopyMainRef.current!.setColorAt(idx, c)

      dummy.position.set(
        x + 0.26 * scale,
        groundY + 1.68 * scale,
        z - 0.18 * scale,
      )
      dummy.scale.set(scale * 0.74, scale * 0.74, scale * 0.74)
      dummy.updateMatrix()
      canopySubRef.current!.setMatrixAt(idx, dummy.matrix)
      c.set(foliagePalette[(idx + 1) % foliagePalette.length])
      canopySubRef.current!.setColorAt(idx, c)
    })
    trunkRef.current.instanceMatrix.needsUpdate = true
    canopyMainRef.current.instanceMatrix.needsUpdate = true
    canopySubRef.current.instanceMatrix.needsUpdate = true
    if (canopyMainRef.current.instanceColor) {
      canopyMainRef.current.instanceColor.needsUpdate = true
    }
    if (canopySubRef.current.instanceColor) {
      canopySubRef.current.instanceColor.needsUpdate = true
    }
  }, [treePositions, project.zones, isDaylight, isNight])

  useEffect(() => {
    if (!shrubRef.current) return
    const dummy = new THREE.Object3D()
    shrubPositions.forEach(([x, z, scale], idx) => {
      dummy.position.set(x, 0.25 * scale, z)
      dummy.scale.set(scale * 1.1, scale * 0.75, scale * 1.1)
      dummy.updateMatrix()
      shrubRef.current!.setMatrixAt(idx, dummy.matrix)
    })
    shrubRef.current.instanceMatrix.needsUpdate = true
  }, [shrubPositions])

  useEffect(() => {
    if (!lampPostRef.current || !lampGlowRef.current) return
    const dummy = new THREE.Object3D()
    lampPositions.forEach(([x, z], idx) => {
      dummy.position.set(x, 0.82, z)
      dummy.scale.set(1, 1, 1)
      dummy.updateMatrix()
      lampPostRef.current!.setMatrixAt(idx, dummy.matrix)

      dummy.position.set(x, 1.38, z)
      dummy.scale.set(1, 1, 1)
      dummy.updateMatrix()
      lampGlowRef.current!.setMatrixAt(idx, dummy.matrix)
    })
    lampPostRef.current.instanceMatrix.needsUpdate = true
    lampGlowRef.current.instanceMatrix.needsUpdate = true
  }, [lampPositions])

  // Drive synchronized 8-stage Land Development Transformation + subtle living breeze
  useFrame((state) => {
    const p = sequenceProgressRef.current
    const t = state.clock.elapsedTime

    if (boundaryGroupRef.current) {
      const b = THREE.MathUtils.clamp((p - 0.12) / 0.12, 0, 1)
      boundaryGroupRef.current.visible = b > 0.01
      boundaryGroupRef.current.scale.y = Math.max(0.01, b)
    }

    if (padGroupRef.current) {
      const g = THREE.MathUtils.clamp((p - 0.24) / 0.11, 0, 1)
      padGroupRef.current.visible = g > 0.01
      padGroupRef.current.scale.y = Math.max(0.01, g)
    }

    if (roadGroupRef.current) {
      const r = THREE.MathUtils.clamp((p - 0.36) / 0.14, 0, 1)
      const eased = 1 - Math.pow(1 - r, 3)
      roadGroupRef.current.visible = eased > 0.01
      roadGroupRef.current.scale.y = Math.max(0.01, eased)
    }

    if (roadLabelsGroupRef.current) {
      const rl = THREE.MathUtils.clamp((p - 0.72) / 0.1, 0, 1)
      roadLabelsGroupRef.current.visible = rl > 0.05
    }

    if (landscapeGroupRef.current) {
      const l = THREE.MathUtils.clamp((p - 0.81) / 0.11, 0, 1)
      const eased = 1 - Math.pow(1 - l, 3)
      landscapeGroupRef.current.visible = eased > 0.01
      landscapeGroupRef.current.scale.y = Math.max(0.01, eased)
    }

    if (canopySwayRef.current && p > 0.9) {
      canopySwayRef.current.rotation.z = Math.sin(t * 0.9) * 0.0045
      canopySwayRef.current.position.x = Math.cos(t * 0.65) * 0.04
    }
  })

  const northLabelTex = useMemo(
    () =>
      createLabelTexture('N', {
        color: isTechnical ? '#5CC8FF' : '#C8A97E',
        bg: 'rgba(11, 11, 12, 0.8)',
        fontSize: 56,
        width: 128,
        height: 128,
      }),
    [isTechnical],
  )

  const terrainColor = isTechnical
    ? '#0A1018'
    : isNight
      ? '#303F32'
      : isDaylight
        ? '#B7CEA2'
        : '#9EA87E'

  const parkColor = isTechnical
    ? '#102420'
    : isNight
      ? '#263B2A'
      : isDaylight
        ? '#8CB87A'
        : '#7EA266'

  return (
    <group>
      {/* Stage 1: Original Natural Terrain & Horizon Hills */}
      <mesh geometry={terrainGeometry} receiveShadow={!isTechnical}>
        <meshStandardMaterial
          color={terrainColor}
          map={isTechnical ? undefined : grassPBR.map}
          bumpMap={isTechnical ? undefined : grassPBR.bumpMap}
          bumpScale={0.08}
          roughnessMap={isTechnical ? undefined : grassPBR.roughnessMap}
          roughness={0.94}
          metalness={0.01}
        />
      </mesh>

      {isTechnical && (
        <gridHelper
          args={[150, 50, '#2F5275', '#162536']}
          position={[0, 0.02, 0]}
        />
      )}

      {/* Stage 2: Development Boundary */}
      <group ref={boundaryGroupRef}>
        {!isTechnical &&
          boundaryWalls.map((seg, idx) => (
            <mesh
              key={`bwall-${idx}`}
              position={[seg.cx, 0.22, seg.cz]}
              rotation={[0, seg.angle, 0]}
              castShadow
              receiveShadow
            >
              <boxGeometry args={[seg.len, 0.44, 0.24]} />
              <meshStandardMaterial
                color="#D8D1C5"
                map={concretePBR.map}
                roughness={0.85}
              />
            </mesh>
          ))}

        {project.boundaryPolygons?.map((poly, idx) => (
          <Line
            key={`boundary-${idx}`}
            points={poly.map(
              ([x, z]) =>
                [x, isTechnical ? 0.28 : 0.48, z] as [number, number, number],
            )}
            color={isTechnical ? '#5CC8FF' : '#C8A97E'}
            lineWidth={isTechnical ? 2.8 : 2.2}
            transparent
            opacity={0.94}
          />
        ))}
      </group>

      {/* Stage 3: Planned Layout Formation / Graded Pad */}
      <group ref={padGroupRef}>
        {sitePadGeo && !isTechnical && (
          <mesh
            geometry={sitePadGeo}
            rotation={[-Math.PI / 2, 0, 0]}
            position={[0, 0.01, 0]}
            receiveShadow
          >
            <meshStandardMaterial
              color={isNight ? '#283328' : isDaylight ? '#9CB586' : '#8C9B72'}
              map={grassPBR.map}
              roughness={0.95}
            />
          </mesh>
        )}
      </group>

      {/* Stage 4: Internal & Main Road Network (Curbs + Asphalt + Lane Markings) */}
      <group ref={roadGroupRef}>
        {roadMeshes.map(
          ({ road, asphaltGeo, curbGeo, center, isVertical, stripeLength }) => (
            <group key={road.id}>
              <mesh
                geometry={curbGeo}
                rotation={[-Math.PI / 2, 0, 0]}
                castShadow={!isTechnical}
                receiveShadow={!isTechnical}
              >
                <meshStandardMaterial
                  color={
                    isTechnical
                      ? '#23344A'
                      : isNight
                        ? '#555860'
                        : '#DDD7CB'
                  }
                  map={isTechnical ? undefined : concretePBR.map}
                  bumpMap={isTechnical ? undefined : concretePBR.bumpMap}
                  bumpScale={0.03}
                  roughness={0.85}
                />
                {isTechnical && <Edges threshold={18} color="#6DA4D6" />}
              </mesh>

              <mesh
                geometry={asphaltGeo}
                rotation={[-Math.PI / 2, 0, 0]}
                receiveShadow={!isTechnical}
              >
                <meshStandardMaterial
                  color={
                    isTechnical
                      ? '#141D2A'
                      : isNight
                        ? '#24272E'
                        : road.kind === 'main'
                          ? '#565A62'
                          : '#62666F'
                  }
                  map={isTechnical ? undefined : asphaltPBR.map}
                  bumpMap={isTechnical ? undefined : asphaltPBR.bumpMap}
                  bumpScale={0.04}
                  roughnessMap={isTechnical ? undefined : asphaltPBR.roughnessMap}
                  roughness={isNight ? 0.52 : 0.88}
                  metalness={isNight ? 0.14 : 0.04}
                  emissive={
                    isNight && road.kind !== 'external' ? '#241D12' : '#000000'
                  }
                  emissiveIntensity={isNight ? 0.35 : 0}
                />
              </mesh>

              {!isTechnical && road.kind !== 'external' && (
                <mesh
                  position={[center[0], 0.255, center[1]]}
                  rotation={[
                    -Math.PI / 2,
                    0,
                    isVertical ? Math.PI / 2 : 0,
                  ]}
                  raycast={() => null}
                >
                  <planeGeometry args={[stripeLength, 0.28]} />
                  <meshBasicMaterial
                    map={roadDashTex}
                    transparent
                    depthWrite={false}
                    opacity={0.78}
                  />
                </mesh>
              )}
            </group>
          ),
        )}
      </group>

      {/* Stage 6: Road Labels & North Compass */}
      <group ref={roadLabelsGroupRef}>
        {roadMeshes.map(({ road, center, isVertical, tex }) => (
          <mesh
            key={`lbl-${road.id}`}
            position={[center[0], 0.275, center[1]]}
            rotation={[-Math.PI / 2, 0, isVertical ? Math.PI / 2 : 0]}
            raycast={() => null}
          >
            <planeGeometry args={[6.8, 1.8]} />
            <meshBasicMaterial
              map={tex}
              transparent
              depthWrite={false}
              opacity={0.92}
            />
          </mesh>
        ))}

        <group position={[-34, 0.14, -34]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[2.0, 2.32, 36]} />
            <meshBasicMaterial
              color={isTechnical ? '#5CC8FF' : '#C8A97E'}
              transparent
              opacity={0.9}
            />
          </mesh>
          <mesh position={[0, 0.04, -1.3]} rotation={[-Math.PI / 2, 0, 0]}>
            <coneGeometry args={[0.52, 1.4, 4]} />
            <meshBasicMaterial color={isTechnical ? '#5CC8FF' : '#C8A97E'} />
          </mesh>
          <mesh position={[0, 0.05, 0.45]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[2.0, 2.0]} />
            <meshBasicMaterial map={northLabelTex} transparent depthWrite={false} />
          </mesh>
        </group>
      </group>

      {/* Stage 7: Landscaped Parks, Trees, Shrubs & Streetlights */}
      <group ref={landscapeGroupRef}>
        {zoneMeshes.map(({ zone, geo, center, span, tex }) => (
          <group key={zone.id}>
            <mesh
              geometry={geo}
              rotation={[-Math.PI / 2, 0, 0]}
              castShadow={!isTechnical}
              receiveShadow={!isTechnical}
            >
              <meshStandardMaterial
                color={parkColor}
                map={isTechnical ? undefined : grassPBR.map}
                bumpMap={isTechnical ? undefined : grassPBR.bumpMap}
                bumpScale={0.05}
                roughness={0.92}
              />
              <Edges
                threshold={15}
                color={isTechnical ? '#5CC899' : '#D4CEC2'}
              />
            </mesh>

            {!isTechnical && (
              <mesh
                position={[center[0], 0.58, center[1]]}
                rotation={[-Math.PI / 2, 0, 0]}
                receiveShadow
              >
                <planeGeometry args={[Math.max(2, span.width * 0.65), 1.3]} />
                <meshStandardMaterial
                  color="#D5CFC3"
                  map={concretePBR.map}
                  roughness={0.88}
                />
              </mesh>
            )}

            <mesh
              position={[center[0], 0.61, center[1]]}
              rotation={[-Math.PI / 2, 0, 0]}
              raycast={() => null}
            >
              <planeGeometry args={[7.2, 1.65]} />
              <meshBasicMaterial map={tex} transparent depthWrite={false} />
            </mesh>
          </group>
        ))}

        {!isTechnical && treePositions.length > 0 && (
          <>
            <instancedMesh
              ref={trunkRef}
              args={[undefined, undefined, treePositions.length]}
              castShadow
            >
              <cylinderGeometry args={[0.1, 0.16, 0.95, 8]} />
              <meshStandardMaterial color="#594330" roughness={0.92} />
            </instancedMesh>
            <group ref={canopySwayRef}>
              <instancedMesh
                ref={canopyMainRef}
                args={[undefined, undefined, treePositions.length]}
                castShadow
                receiveShadow
              >
                <icosahedronGeometry args={[0.74, 2]} />
                <meshStandardMaterial roughness={0.86} />
              </instancedMesh>
              <instancedMesh
                ref={canopySubRef}
                args={[undefined, undefined, treePositions.length]}
                castShadow
                receiveShadow
              >
                <icosahedronGeometry args={[0.58, 2]} />
                <meshStandardMaterial roughness={0.84} />
              </instancedMesh>
            </group>
          </>
        )}

        {!isTechnical && shrubPositions.length > 0 && (
          <instancedMesh
            ref={shrubRef}
            args={[undefined, undefined, shrubPositions.length]}
            castShadow
            receiveShadow
          >
            <icosahedronGeometry args={[0.34, 1]} />
            <meshStandardMaterial
              color={isDaylight ? '#4B8245' : '#355A33'}
              roughness={0.9}
            />
          </instancedMesh>
        )}

        {!isTechnical && lampPositions.length > 0 && (
          <>
            <instancedMesh
              ref={lampPostRef}
              args={[undefined, undefined, lampPositions.length]}
              castShadow
            >
              <cylinderGeometry args={[0.045, 0.065, 1.15, 8]} />
              <meshStandardMaterial
                color="#222429"
                metalness={0.65}
                roughness={0.35}
              />
            </instancedMesh>
            <instancedMesh
              ref={lampGlowRef}
              args={[undefined, undefined, lampPositions.length]}
            >
              <sphereGeometry args={[isNight ? 0.15 : 0.09, 10, 10]} />
              <meshStandardMaterial
                color={isNight ? '#FFE6BA' : '#EDE8DF'}
                emissive={isNight ? '#FFB95A' : '#C8A97E'}
                emissiveIntensity={isNight ? 2.8 : 0.2}
              />
            </instancedMesh>
          </>
        )}

        {isNight && (
          <group>
            <pointLight
              position={[0, 4.8, 6]}
              intensity={24}
              distance={45}
              color="#FFC878"
            />
            <pointLight
              position={[-12, 4.8, -8]}
              intensity={20}
              distance={38}
              color="#FFC878"
            />
            <pointLight
              position={[8, 4.8, 28]}
              intensity={20}
              distance={38}
              color="#FFC878"
            />
          </group>
        )}
      </group>
    </group>
  )
}
