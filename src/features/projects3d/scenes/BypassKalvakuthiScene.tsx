import type { MutableRefObject } from 'react'
import { BuildingPreview } from '../components/BuildingPreview'
import { PlotMesh } from '../components/PlotMesh'
import { RoadAndSiteLayer } from '../components/RoadAndSiteLayer'
import type {
  MasterplanPlot,
  MasterplanProject,
  VisualizationMode,
} from '../types'

interface ProjectSceneProps {
  project: MasterplanProject
  vizMode: VisualizationMode
  sequenceProgressRef: MutableRefObject<number>
  selectedPlot: MasterplanPlot | null
  hoveredPlotId: string | null
  selectedBlock?: string | null
  showBuildingPreview: boolean
  onSelectPlot: (plot: MasterplanPlot) => void
  onHoverPlot: (plot: MasterplanPlot | null) => void
}

export function BypassKalvakuthiScene({
  project,
  vizMode,
  sequenceProgressRef,
  selectedPlot,
  hoveredPlotId,
  selectedBlock = null,
  showBuildingPreview,
  onSelectPlot,
  onHoverPlot,
}: ProjectSceneProps) {
  return (
    <group name="scene-bypass-kalvakuthi">
      <RoadAndSiteLayer
        project={project}
        vizMode={vizMode}
        sequenceProgressRef={sequenceProgressRef}
      />
      <group>
        {project.plots.map((plot, index) => (
          <PlotMesh
            key={plot.id}
            plot={plot}
            index={index}
            totalPlots={project.plots.length}
            sequenceProgressRef={sequenceProgressRef}
            vizMode={vizMode}
            isSelected={selectedPlot?.id === plot.id}
            isHovered={hoveredPlotId === plot.id}
            isBlockDimmed={Boolean(selectedBlock && plot.block !== selectedBlock)}
            onSelect={onSelectPlot}
            onHover={onHoverPlot}
          />
        ))}
      </group>
      {selectedPlot && showBuildingPreview && (
        <BuildingPreview plot={selectedPlot} vizMode={vizMode} />
      )}
    </group>
  )
}
