import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { fetchLivePlotsForProject } from '../../../lib/supabase'
import { getMasterplanProjectBySlug } from '../data'
import type {
  CameraViewMode,
  MasterplanPlot,
  MasterplanPlotMetadata,
  MasterplanProject,
  PlaybackMode,
  VisualizationMode,
} from '../types'

function initialPlaybackMode(search: string): PlaybackMode {
  if (typeof window === 'undefined') return 'interactive'
  if (
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  ) {
    return 'interactive'
  }
  const params = new URLSearchParams(search)
  const anim = params.get('animate')
  if (anim === 'land') return 'transformation'
  if (anim === 'drone') return 'drone-orbit'
  return sessionStorage.getItem('sanvi_3d_seq_seen') === '1'
    ? 'interactive'
    : 'transformation'
}

export function useMasterplanExplorer(projectSlug?: string) {
  const navigate = useNavigate()
  const location = useLocation()
  const baseProject = getMasterplanProjectBySlug(projectSlug)

  const [liveOverrides, setLiveOverrides] = useState<
    Record<string, Record<string, Partial<MasterplanPlotMetadata>>>
  >({})

  useEffect(() => {
    let active = true
    fetchLivePlotsForProject(baseProject.slug).then((overrides) => {
      if (!active || Object.keys(overrides).length === 0) return
      setLiveOverrides((prev) => ({
        ...prev,
        [baseProject.slug]: overrides,
      }))
    })
    return () => {
      active = false
    }
  }, [baseProject.slug])

  const project = useMemo<MasterplanProject>(() => {
    const projectOverrides = liveOverrides[baseProject.slug]
    if (!projectOverrides) return baseProject
    return {
      ...baseProject,
      plots: baseProject.plots.map((plot) => {
        const override = projectOverrides[plot.id]
        return override ? { ...plot, ...override } : plot
      }),
    }
  }, [baseProject, liveOverrides])

  const [playbackMode, setPlaybackMode] = useState<PlaybackMode>(() =>
    initialPlaybackMode(location.search),
  )
  const [playbackSeq, setPlaybackSeq] = useState(0)
  const [stageIndex, setStageIndex] = useState(0)

  const [selectedPlotId, setSelectedPlotId] = useState<string | null>(null)
  const [selectedBlock, setSelectedBlock] = useState<string | null>(null)
  const [hoveredPlot, setHoveredPlot] = useState<MasterplanPlot | null>(null)
  const [showBuildingPreview, setShowBuildingPreview] = useState(false)
  const [vizMode, setVizMode] = useState<VisualizationMode>('daylight')
  const [sunTime, setSunTime] = useState<number>(0.12)
  const [viewMode, setViewMode] = useState<CameraViewMode>('perspective')
  const [resetSignal, setResetSignal] = useState(0)
  const [zoomStepSignal, setZoomStepSignal] = useState<{
    dir: 'in' | 'out'
    seq: number
  } | null>(null)
  const [focusSelectedSignal, setFocusSelectedSignal] = useState(0)
  const [planModalOpen, setPlanModalOpen] = useState(false)
  const [ivorySheetOpen, setIvorySheetOpen] = useState(false)
  const [compare2DOpen, setCompare2DOpen] = useState(false)
  const [enquiryPlot, setEnquiryPlot] = useState<MasterplanPlot | null>(null)
  const [plotSearch, setPlotSearch] = useState('')
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [transitionInfo, setTransitionInfo] = useState<{
    name: string
    surveyNumbers: string
  } | null>(null)

  const explorerRef = useRef<HTMLDivElement>(null)
  const transitionTimerRef = useRef<number | null>(null)

  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement))
    }
    document.addEventListener('fullscreenchange', onFsChange)
    return () => {
      document.removeEventListener('fullscreenchange', onFsChange)
      if (transitionTimerRef.current) {
        window.clearTimeout(transitionTimerRef.current)
      }
    }
  }, [])

  const availableBlocks = useMemo(() => {
    const seen = new Set<string>()
    for (const plot of project.plots) {
      if (plot.block) seen.add(plot.block)
    }
    return Array.from(seen)
  }, [project.plots])

  const selectedPlot = useMemo(
    () => project.plots.find((p) => p.id === selectedPlotId) ?? null,
    [project.plots, selectedPlotId],
  )

  const matchingPlots = useMemo(() => {
    const q = plotSearch.trim().toLowerCase()
    return project.plots.filter((p) => {
      if (selectedBlock && p.block !== selectedBlock) return false
      if (!q) return true
      return (
        p.plotNumber.toLowerCase().includes(q) ||
        p.shortLabel.toLowerCase().includes(q) ||
        (p.block ?? '').toLowerCase().includes(q) ||
        (p.area ?? '').toLowerCase().includes(q)
      )
    })
  }, [project.plots, plotSearch, selectedBlock])

  const completePlayback = useCallback(() => {
    setPlaybackMode('interactive')
    setStageIndex(7)
    try {
      sessionStorage.setItem('sanvi_3d_seq_seen', '1')
    } catch {
      // Ignore storage failures
    }
  }, [])

  const playTransformation = useCallback(() => {
    setSelectedPlotId(null)
    setShowBuildingPreview(false)
    setViewMode('perspective')
    setStageIndex(0)
    setPlaybackMode('transformation')
    setPlaybackSeq((s) => s + 1)
  }, [])

  const playDroneOrbit = useCallback(() => {
    setSelectedPlotId(null)
    setShowBuildingPreview(false)
    setViewMode('perspective')
    setStageIndex(7)
    setPlaybackMode('drone-orbit')
    setPlaybackSeq((s) => s + 1)
  }, [])

  const handleChangeVizMode = useCallback((nextMode: VisualizationMode) => {
    setVizMode(nextMode)
    if (nextMode === 'daylight') setSunTime(0.08)
    else if (nextMode === 'golden-hour') setSunTime(0.52)
    else if (nextMode === 'night') setSunTime(0.95)
    else if (nextMode === 'technical') {
      setViewMode('top')
    }
  }, [])

  const handleChangeSunTime = useCallback((nextSun: number) => {
    setSunTime(nextSun)
    setVizMode((prev) => {
      if (prev === 'technical') return prev
      if (nextSun > 0.72) return 'night'
      if (nextSun > 0.3) return 'golden-hour'
      return 'daylight'
    })
  }, [])

  const handleSwitchProject = useCallback(
    (slug: string) => {
      if (slug === project.slug) return
      const nextProject = getMasterplanProjectBySlug(slug)
      setTransitionInfo({
        name: nextProject.name,
        surveyNumbers: nextProject.surveyNumbers,
      })
      if (transitionTimerRef.current) {
        window.clearTimeout(transitionTimerRef.current)
      }
      transitionTimerRef.current = window.setTimeout(() => {
        setSelectedPlotId(null)
        setSelectedBlock(null)
        setShowBuildingPreview(false)
        setPlotSearch('')
        setViewMode(vizMode === 'technical' ? 'top' : 'perspective')
        setPlaybackMode('drone-orbit')
        setPlaybackSeq((s) => s + 1)
        navigate(`/projects-3d/${slug}`)
        transitionTimerRef.current = window.setTimeout(() => {
          setTransitionInfo(null)
        }, 320)
      }, 240)
    },
    [project.slug, vizMode, navigate],
  )

  const handleReturnToFullLayout = useCallback(() => {
    setPlaybackMode('interactive')
    setSelectedPlotId(null)
    setSelectedBlock(null)
    setShowBuildingPreview(false)
    setViewMode('perspective')
    setResetSignal((s) => s + 1)
  }, [])

  const handleSelectPlot = useCallback((plot: MasterplanPlot | null) => {
    setPlaybackMode('interactive')
    setSelectedPlotId(plot?.id ?? null)
    if (plot) {
      setFocusSelectedSignal((s) => s + 1)
    }
  }, [])

  const handleSelectBlock = useCallback(
    (block: string | null) => {
      setPlaybackMode('interactive')
      setSelectedBlock((prev) => (prev === block ? null : block))
      setSelectedPlotId(null)
    },
    [],
  )

  const handleZoom = useCallback((dir: 'in' | 'out') => {
    setZoomStepSignal((prev) => ({ dir, seq: (prev?.seq ?? 0) + 1 }))
  }, [])

  const toggleFullscreen = useCallback(async () => {
    if (!explorerRef.current) return
    try {
      if (!document.fullscreenElement) {
        await explorerRef.current.requestFullscreen()
      } else {
        await document.exitFullscreen()
      }
    } catch {
      // Ignore fullscreen denial on restricted mobile browsers
    }
  }, [])

  return {
    project,
    playbackMode,
    playbackSeq,
    stageIndex,
    setStageIndex,
    completePlayback,
    playTransformation,
    playDroneOrbit,
    selectedPlot,
    selectedPlotId,
    selectedBlock,
    availableBlocks,
    handleSelectBlock,
    hoveredPlot,
    setHoveredPlot,
    showBuildingPreview,
    setShowBuildingPreview,
    vizMode,
    sunTime,
    handleChangeSunTime,
    handleChangeVizMode,
    viewMode,
    setViewMode,
    resetSignal,
    zoomStepSignal,
    focusSelectedSignal,
    planModalOpen,
    setPlanModalOpen,
    ivorySheetOpen,
    setIvorySheetOpen,
    compare2DOpen,
    setCompare2DOpen,
    enquiryPlot,
    setEnquiryPlot,
    plotSearch,
    setPlotSearch,
    matchingPlots,
    isFullscreen,
    transitionInfo,
    explorerRef,
    handleSwitchProject,
    handleReturnToFullLayout,
    handleSelectPlot,
    handleZoom,
    toggleFullscreen,
  }
}
