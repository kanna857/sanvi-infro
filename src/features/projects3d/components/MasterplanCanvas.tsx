import { ContactShadows, OrbitControls } from '@react-three/drei'
import { Canvas } from '@react-three/fiber'
import { Suspense, useRef, useState } from 'react'
import * as THREE from 'three'
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib'
import { CameraRig } from '../controls/CameraRig'
import { BypassKalvakuthiScene } from '../scenes/BypassKalvakuthiScene'
import { MannegudaScene } from '../scenes/MannegudaScene'
import type {
  CameraViewMode,
  MasterplanPlot,
  MasterplanProject,
  PlaybackMode,
  VisualizationMode,
} from '../types'
import {
  MasterplanProgressOverlay,
  WebGLErrorBoundary,
} from './MasterplanLoader'
import { SceneLighting } from './SceneLighting'

interface MasterplanCanvasProps {
  project: MasterplanProject
  vizMode: VisualizationMode
  sunTime?: number
  playbackMode: PlaybackMode
  playbackSeq: number
  onStageChange: (stageIndex: number) => void
  onPlaybackComplete: () => void
  selectedPlot: MasterplanPlot | null
  selectedBlock?: string | null
  showBuildingPreview: boolean
  onSelectPlot: (plot: MasterplanPlot | null) => void
  onHoverPlotChange?: (plot: MasterplanPlot | null) => void
  viewMode: CameraViewMode
  resetSignal: number
  zoomStepSignal: { dir: 'in' | 'out'; seq: number } | null
  focusSelectedSignal: number
}

export function MasterplanCanvas({
  project,
  vizMode,
  sunTime = 0,
  playbackMode,
  playbackSeq,
  onStageChange,
  onPlaybackComplete,
  selectedPlot,
  selectedBlock = null,
  showBuildingPreview,
  onSelectPlot,
  onHoverPlotChange,
  viewMode,
  resetSignal,
  zoomStepSignal,
  focusSelectedSignal,
}: MasterplanCanvasProps) {
  const [hoveredPlot, setHoveredPlot] = useState<MasterplanPlot | null>(null)
  const controlsRef = useRef<OrbitControlsImpl | null>(null)
  const sequenceProgressRef = useRef(
    playbackMode === 'transformation' ? 0 : 1,
  )

  const isInteractive = playbackMode === 'interactive'
  const effectiveVizMode: VisualizationMode =
    vizMode === 'technical'
      ? 'technical'
      : sunTime > 0.72
        ? 'night'
        : sunTime > 0.3
          ? 'golden-hour'
          : 'daylight'

  return (
    <WebGLErrorBoundary>
      <div className="relative h-full w-full bg-[#0B0B0C]">
        <MasterplanProgressOverlay />

        <Suspense
          fallback={
            <div className="flex h-full min-h-[520px] flex-col items-center justify-center bg-[#0B0B0C] text-[#F8F5EF]">
              <div className="h-9 w-9 animate-spin rounded-full border-2 border-[#C8A97E] border-t-transparent" />
              <p className="mt-4 text-xs uppercase tracking-[0.24em] text-[#DFC7A4]">
                Initializing 3D Scene...
              </p>
            </div>
          }
        >
          <Canvas
            shadows
            dpr={[1, 1.75]}
            camera={{
              position: project.defaultCameraPosition,
              fov: 36,
              near: 0.5,
              far: 550,
            }}
            onPointerMissed={() => {
              if (isInteractive) onSelectPlot(null)
            }}
            gl={{
              antialias: true,
              powerPreference: 'high-performance',
              toneMapping: THREE.ACESFilmicToneMapping,
              toneMappingExposure: vizMode === 'daylight' ? 1.0 : 1.08,
            }}
          >
            <SceneLighting vizMode={effectiveVizMode} sunTime={sunTime} />

            {effectiveVizMode !== 'technical' && isInteractive && (
              <ContactShadows
                position={[0, 0.01, project.id === 'bypass-kalvakuthi' ? 10 : 0]}
                opacity={effectiveVizMode === 'night' ? 0.52 : 0.34}
                scale={135}
                blur={1.8}
                far={12}
                resolution={512}
                frames={1}
              />
            )}

            {project.id === 'bypass-kalvakuthi' ? (
              <BypassKalvakuthiScene
                project={project}
                vizMode={effectiveVizMode}
                sequenceProgressRef={sequenceProgressRef}
                selectedPlot={selectedPlot}
                hoveredPlotId={hoveredPlot?.id ?? null}
                selectedBlock={selectedBlock}
                showBuildingPreview={showBuildingPreview}
                onSelectPlot={(p) => {
                  if (isInteractive) onSelectPlot(p)
                }}
                onHoverPlot={(p) => {
                  if (isInteractive) {
                    setHoveredPlot(p)
                    onHoverPlotChange?.(p)
                  }
                }}
              />
            ) : (
              <MannegudaScene
                project={project}
                vizMode={effectiveVizMode}
                sequenceProgressRef={sequenceProgressRef}
                selectedPlot={selectedPlot}
                hoveredPlotId={hoveredPlot?.id ?? null}
                selectedBlock={selectedBlock}
                showBuildingPreview={showBuildingPreview}
                onSelectPlot={(p) => {
                  if (isInteractive) onSelectPlot(p)
                }}
                onHoverPlot={(p) => {
                  if (isInteractive) {
                    setHoveredPlot(p)
                    onHoverPlotChange?.(p)
                  }
                }}
              />
            )}

            <OrbitControls
              ref={controlsRef}
              makeDefault
              enabled={isInteractive}
              enableDamping
              dampingFactor={0.07}
              rotateSpeed={0.75}
              zoomSpeed={0.9}
              panSpeed={0.85}
              minDistance={10}
              maxDistance={150}
              maxPolarAngle={Math.PI / 2 - 0.08}
            />

            <CameraRig
              project={project}
              playbackMode={playbackMode}
              playbackSeq={playbackSeq}
              sequenceProgressRef={sequenceProgressRef}
              onStageChange={onStageChange}
              onPlaybackComplete={onPlaybackComplete}
              viewMode={viewMode}
              resetSignal={resetSignal}
              zoomStepSignal={zoomStepSignal}
              selectedPlot={selectedPlot}
              focusSelectedSignal={focusSelectedSignal}
              controlsRef={controlsRef}
            />
          </Canvas>
        </Suspense>
      </div>
    </WebGLErrorBoundary>
  )
}
