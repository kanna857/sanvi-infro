import { useThree } from '@react-three/fiber'
import gsap from 'gsap'
import { useEffect, useMemo, useRef, type MutableRefObject } from 'react'
import * as THREE from 'three'
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib'
import { getPolygonCentroid } from '../components/geometryUtils'
import type {
  CameraViewMode,
  MasterplanPlot,
  MasterplanProject,
  PlaybackMode,
} from '../types'
import { buildProjectDroneCurves, stageIndexForProgress } from './dronePaths'

interface CameraRigProps {
  project: MasterplanProject
  playbackMode: PlaybackMode
  playbackSeq: number
  sequenceProgressRef: MutableRefObject<number>
  onStageChange: (stageIndex: number) => void
  onPlaybackComplete: () => void
  viewMode: CameraViewMode
  resetSignal: number
  zoomStepSignal: { dir: 'in' | 'out'; seq: number } | null
  selectedPlot: MasterplanPlot | null
  focusSelectedSignal: number
  controlsRef: React.RefObject<OrbitControlsImpl | null>
}

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

export function CameraRig({
  project,
  playbackMode,
  playbackSeq,
  sequenceProgressRef,
  onStageChange,
  onPlaybackComplete,
  viewMode,
  resetSignal,
  zoomStepSignal,
  selectedPlot,
  focusSelectedSignal,
  controlsRef,
}: CameraRigProps) {
  const { camera } = useThree()
  const hadSelectedPlotRef = useRef(false)
  const lastStageRef = useRef(-1)
  const targetZ = project.id === 'bypass-kalvakuthi' ? 10 : 0

  const { posCurve, targetCurve } = useMemo(
    () => buildProjectDroneCurves(project),
    [project],
  )

  // Kill active GSAP tweens when user grabs OrbitControls in interactive mode
  useEffect(() => {
    const controls = controlsRef.current
    if (!controls) return
    const stopTweens = () => {
      gsap.killTweensOf(camera.position)
      gsap.killTweensOf(controls.target)
    }
    controls.addEventListener('start', stopTweens)
    return () => {
      controls.removeEventListener('start', stopTweens)
      stopTweens()
    }
  }, [camera, controlsRef])

  // Synchronized Drone Flyover + 8-Stage Land Development Transformation via GSAP
  useEffect(() => {
    const controls = controlsRef.current
    if (!controls) return

    if (playbackMode === 'interactive') {
      sequenceProgressRef.current = 1
      onStageChange(7)
      return
    }

    if (prefersReducedMotion()) {
      sequenceProgressRef.current = 1
      onStageChange(7)
      onPlaybackComplete()
      return
    }

    const proxy = { t: 0 }
    if (playbackMode === 'transformation') {
      sequenceProgressRef.current = 0
      lastStageRef.current = 0
      onStageChange(0)
    } else {
      sequenceProgressRef.current = 1
      onStageChange(7)
    }

    gsap.killTweensOf(camera.position)
    gsap.killTweensOf(controls.target)
    gsap.killTweensOf(proxy)

    const p0 = posCurve.getPointAt(0)
    const t0 = targetCurve.getPointAt(0)
    camera.position.copy(p0)
    controls.target.copy(t0)
    controls.update()

    const duration = playbackMode === 'transformation' ? 11.5 : 8.5

    const tween = gsap.to(proxy, {
      t: 1,
      duration,
      ease: 'power1.inOut',
      onUpdate: () => {
        const t = THREE.MathUtils.clamp(proxy.t, 0, 1)
        const camPt = posCurve.getPointAt(t)
        const lookPt = targetCurve.getPointAt(t)
        camera.position.copy(camPt)
        controls.target.copy(lookPt)
        controls.update()

        if (playbackMode === 'transformation') {
          sequenceProgressRef.current = t
          const nextStage = stageIndexForProgress(t)
          if (nextStage !== lastStageRef.current) {
            lastStageRef.current = nextStage
            onStageChange(nextStage)
          }
        }
      },
      onComplete: () => {
        sequenceProgressRef.current = 1
        onStageChange(7)
        onPlaybackComplete()
      },
    })

    return () => {
      tween.kill()
    }
  }, [
    playbackMode,
    playbackSeq,
    project,
    posCurve,
    targetCurve,
    sequenceProgressRef,
    onStageChange,
    onPlaybackComplete,
    camera,
    controlsRef,
  ])

  // Interactive mode transitions (Top / Isometric / Reset)
  useEffect(() => {
    if (playbackMode !== 'interactive') return
    const controls = controlsRef.current
    if (!controls) return

    const endPos =
      viewMode === 'top'
        ? project.topCameraPosition
        : project.defaultCameraPosition

    const duration = prefersReducedMotion() ? 0 : 1.15

    gsap.killTweensOf(camera.position)
    gsap.killTweensOf(controls.target)

    gsap.to(camera.position, {
      x: endPos[0],
      y: endPos[1],
      z: endPos[2],
      duration,
      ease: 'power3.inOut',
      onUpdate: () => controls.update(),
    })

    gsap.to(controls.target, {
      x: 0,
      y: 0,
      z: targetZ,
      duration,
      ease: 'power3.inOut',
      onUpdate: () => controls.update(),
    })
  }, [playbackMode, project, viewMode, resetSignal, targetZ, camera, controlsRef])

  // Smooth GSAP zoom towards selected plot (and return when deselected)
  useEffect(() => {
    if (playbackMode !== 'interactive') return
    const controls = controlsRef.current
    if (!controls) return

    if (!selectedPlot) {
      if (!hadSelectedPlotRef.current) return
      hadSelectedPlotRef.current = false

      const endPos =
        viewMode === 'top'
          ? project.topCameraPosition
          : project.defaultCameraPosition
      const duration = prefersReducedMotion() ? 0 : 1.1

      gsap.killTweensOf(camera.position)
      gsap.killTweensOf(controls.target)

      gsap.to(camera.position, {
        x: endPos[0],
        y: endPos[1],
        z: endPos[2],
        duration,
        ease: 'power3.inOut',
        onUpdate: () => controls.update(),
      })

      gsap.to(controls.target, {
        x: 0,
        y: 0,
        z: targetZ,
        duration,
        ease: 'power3.inOut',
        onUpdate: () => controls.update(),
      })
      return
    }

    hadSelectedPlotRef.current = true
    const [cx, cz] = getPolygonCentroid(selectedPlot.polygon)
    const targetPos =
      viewMode === 'top'
        ? [cx, 24, cz + 0.01]
        : [cx + 9.5, 14.5, cz + 13.5]

    const duration = prefersReducedMotion() ? 0 : 1.05

    gsap.killTweensOf(camera.position)
    gsap.killTweensOf(controls.target)

    gsap.to(camera.position, {
      x: targetPos[0],
      y: targetPos[1],
      z: targetPos[2],
      duration,
      ease: 'power3.out',
      onUpdate: () => controls.update(),
    })

    gsap.to(controls.target, {
      x: cx,
      y: 0.55,
      z: cz,
      duration,
      ease: 'power3.out',
      onUpdate: () => controls.update(),
    })
  }, [
    playbackMode,
    selectedPlot,
    focusSelectedSignal,
    viewMode,
    project,
    targetZ,
    camera,
    controlsRef,
  ])

  // Step Zoom Controls
  useEffect(() => {
    if (!zoomStepSignal || !controlsRef.current) return
    const controls = controlsRef.current
    const target = controls.target
    const offset = camera.position.clone().sub(target)
    const factor = zoomStepSignal.dir === 'in' ? 0.74 : 1.32
    const nextDist = THREE.MathUtils.clamp(offset.length() * factor, 10, 150)
    offset.setLength(nextDist)
    const nextPos = target.clone().add(offset)

    gsap.killTweensOf(camera.position)
    gsap.to(camera.position, {
      x: nextPos.x,
      y: nextPos.y,
      z: nextPos.z,
      duration: prefersReducedMotion() ? 0 : 0.45,
      ease: 'power2.out',
      onUpdate: () => controls.update(),
    })
  }, [zoomStepSignal, camera, controlsRef])

  return null
}
