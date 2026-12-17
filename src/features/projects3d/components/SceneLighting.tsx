import { Environment, Lightformer, Sky } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import type { VisualizationMode } from '../types'

interface SceneLightingProps {
  vizMode: VisualizationMode
  /** Continuous time-of-day slider 0 (Daylight) -> 0.55 (Golden Hour/Sunset) -> 1 (Night) */
  sunTime?: number
}

function interpolateAtmosphere(vizMode: VisualizationMode, sunTime: number) {
  if (vizMode === 'technical') {
    return {
      bg: '#090E15',
      fog: '#090E15',
      ambientIntensity: 1.15,
      ambientColor: '#E6F2FF',
      sunIntensity: 0.45,
      sunColor: '#FFFFFF',
      sunPos: [20, 60, 20] as [number, number, number],
      hemiSky: '#C4DCF5',
      hemiGround: '#090E15',
      hemiIntensity: 0.6,
      skySun: [45, 65, 35] as [number, number, number],
      turbidity: 2.2,
      rayleigh: 0.85,
    }
  }

  // Compute continuous values from sunTime (0 = Daylight, 0.55 = Golden Hour, 1 = Night)
  const t = THREE.MathUtils.clamp(sunTime, 0, 1)

  const dayBg = new THREE.Color('#D5E5F2')
  const goldBg = new THREE.Color('#E8BA88')
  const nightBg = new THREE.Color('#070A12')

  const dayFog = new THREE.Color('#E1EEF7')
  const goldFog = new THREE.Color('#ECC396')
  const nightFog = new THREE.Color('#080B14')

  const daySun = new THREE.Color('#FFF8EC')
  const goldSun = new THREE.Color('#FFC67D')
  const nightSun = new THREE.Color('#9AB6EB')

  const bgCol =
    t <= 0.55
      ? dayBg.clone().lerp(goldBg, t / 0.55)
      : goldBg.clone().lerp(nightBg, (t - 0.55) / 0.45)

  const fogCol =
    t <= 0.55
      ? dayFog.clone().lerp(goldFog, t / 0.55)
      : goldFog.clone().lerp(nightFog, (t - 0.55) / 0.45)

  const sunCol =
    t <= 0.55
      ? daySun.clone().lerp(goldSun, t / 0.55)
      : goldSun.clone().lerp(nightSun, (t - 0.55) / 0.45)

  const sunElevation =
    t <= 0.55
      ? THREE.MathUtils.lerp(74, 24, t / 0.55)
      : THREE.MathUtils.lerp(24, 52, (t - 0.55) / 0.45)
  const sunX = THREE.MathUtils.lerp(48, 64, Math.min(1, t * 1.4))
  const sunZ = THREE.MathUtils.lerp(42, 26, t)

  const sunIntensity =
    t <= 0.55
      ? THREE.MathUtils.lerp(2.1, 2.2, t / 0.55)
      : THREE.MathUtils.lerp(2.2, 0.72, (t - 0.55) / 0.45)

  const ambientIntensity =
    t <= 0.55
      ? THREE.MathUtils.lerp(0.72, 0.58, t / 0.55)
      : THREE.MathUtils.lerp(0.58, 0.28, (t - 0.55) / 0.45)

  return {
    bg: `#${bgCol.getHexString()}`,
    fog: `#${fogCol.getHexString()}`,
    ambientIntensity,
    ambientColor: t > 0.72 ? '#9BB4E3' : '#FFF4E2',
    sunIntensity,
    sunColor: `#${sunCol.getHexString()}`,
    sunPos: [sunX, sunElevation, sunZ] as [number, number, number],
    hemiSky: t > 0.72 ? '#2C3B5E' : '#FFE8C8',
    hemiGround: t > 0.72 ? '#0B0C10' : '#5E6850',
    hemiIntensity: t > 0.72 ? 0.45 : 0.72,
    skySun: [
      sunX,
      Math.max(2, THREE.MathUtils.lerp(62, 3.5, Math.min(1, t / 0.6))),
      sunZ,
    ] as [number, number, number],
    turbidity: THREE.MathUtils.lerp(2.2, 8.5, Math.min(1, t / 0.6)),
    rayleigh: THREE.MathUtils.lerp(0.85, 2.8, Math.min(1, t / 0.6)),
  }
}

export function SceneLighting({
  vizMode,
  sunTime = 0,
}: SceneLightingProps) {
  const bgRef = useRef<THREE.Color>(null)
  const ambientRef = useRef<THREE.AmbientLight>(null)
  const dirRef = useRef<THREE.DirectionalLight>(null)
  const hemiRef = useRef<THREE.HemisphereLight>(null)
  const fogRef = useRef<THREE.Fog>(null)

  const target = useMemo(
    () => interpolateAtmosphere(vizMode, sunTime),
    [vizMode, sunTime],
  )

  const targetColors = useMemo(
    () => ({
      bg: new THREE.Color(target.bg),
      fog: new THREE.Color(target.fog),
      ambient: new THREE.Color(target.ambientColor),
      sun: new THREE.Color(target.sunColor),
      sunPos: new THREE.Vector3(...target.sunPos),
    }),
    [target],
  )

  useFrame((_, delta) => {
    const alpha = 1 - Math.exp(-5.5 * Math.min(delta, 0.1))

    if (bgRef.current) {
      bgRef.current.lerp(targetColors.bg, alpha)
    }

    if (fogRef.current) {
      fogRef.current.color.lerp(targetColors.fog, alpha)
    }

    if (ambientRef.current) {
      ambientRef.current.intensity = THREE.MathUtils.lerp(
        ambientRef.current.intensity,
        target.ambientIntensity,
        alpha,
      )
      ambientRef.current.color.lerp(targetColors.ambient, alpha)
    }

    if (dirRef.current) {
      dirRef.current.intensity = THREE.MathUtils.lerp(
        dirRef.current.intensity,
        target.sunIntensity,
        alpha,
      )
      dirRef.current.color.lerp(targetColors.sun, alpha)
      dirRef.current.position.lerp(targetColors.sunPos, alpha)
    }

    if (hemiRef.current) {
      hemiRef.current.intensity = THREE.MathUtils.lerp(
        hemiRef.current.intensity,
        target.hemiIntensity,
        alpha,
      )
    }
  })

  const showSky = vizMode !== 'technical' && vizMode !== 'night' && sunTime < 0.78

  return (
    <>
      <color ref={bgRef} attach="background" args={['#D5E5F2']} />
      <fog ref={fogRef} attach="fog" args={[target.fog, 115, 270]} />

      {showSky && (
        <Sky
          distance={450000}
          sunPosition={target.skySun}
          turbidity={target.turbidity}
          rayleigh={target.rayleigh}
        />
      )}

      <Environment resolution={128}>
        <Lightformer
          form="rect"
          intensity={vizMode === 'night' || sunTime > 0.72 ? 0.65 : 2.1}
          color={
            vizMode === 'golden-hour' || (sunTime > 0.3 && sunTime <= 0.72)
              ? '#FFCF8F'
              : vizMode === 'night' || sunTime > 0.72
                ? '#6E8BC4'
                : '#FFFFFF'
          }
          position={[30, 35, 25]}
          scale={[45, 20, 1]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={0.95}
          color="#9ABCE8"
          position={[-35, 25, -30]}
          scale={[40, 20, 1]}
          target={[0, 0, 0]}
        />
      </Environment>

      <ambientLight ref={ambientRef} intensity={0.72} color="#FFFFFF" />
      <hemisphereLight
        ref={hemiRef}
        args={[target.hemiSky, target.hemiGround, target.hemiIntensity]}
      />
      <directionalLight
        ref={dirRef}
        position={target.sunPos}
        intensity={target.sunIntensity}
        color={target.sunColor}
        castShadow={vizMode !== 'technical'}
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-68}
        shadow-camera-right={68}
        shadow-camera-top={78}
        shadow-camera-bottom={-68}
        shadow-bias={-0.0004}
      />
    </>
  )
}
