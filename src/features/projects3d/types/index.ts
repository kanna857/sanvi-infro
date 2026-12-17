export type PlotAvailabilityStatus =
  | 'Not Updated'
  | 'Available'
  | 'Reserved'
  | 'Sold'

export type VisualizationMode =
  | 'daylight'
  | 'golden-hour'
  | 'night'
  | 'technical'

export type CameraViewMode = 'perspective' | 'top'

export type PlaybackMode = 'interactive' | 'transformation' | 'drone-orbit'

export interface TransformationStage {
  index: number
  code: string
  title: string
  subtitle: string
}

export interface MasterplanPlotMetadata {
  id: string
  plotNumber: string
  shortLabel: string
  block?: string
  blockColor?: string
  area?: string
  dimensions?: string
  facing?: string
  status: PlotAvailabilityStatus
  price?: string
  description?: string
}

export interface MasterplanPlot extends MasterplanPlotMetadata {
  /** 2D polygon vertices [x, z] in centered scene units */
  polygon: [number, number][]
}

export interface MasterplanRoad {
  id: string
  label: string
  widthLabel?: string
  kind: 'internal' | 'external' | 'main'
  polygon: [number, number][]
}

export interface MasterplanZone {
  id: string
  label: string
  kind: 'park' | 'open-space'
  polygon: [number, number][]
}

export interface MasterplanProject {
  id: 'bypass-kalvakuthi' | 'manneguda'
  slug: string
  name: string
  subtitle: string
  location: string
  surveyNumbers: string
  layoutType: string
  approvalSummary: string
  geometryMode: 'cad-exact' | 'approximate'
  geometryNote: string
  areaStatement: { label: string; value: string }[]
  originalPlanUrl: string
  originalPlanPreviewUrl: string
  originalPlanType: 'image' | 'pdf'
  defaultCameraPosition: [number, number, number]
  topCameraPosition: [number, number, number]
  roads: MasterplanRoad[]
  zones: MasterplanZone[]
  boundaryPolygons?: [number, number][][]
  plots: MasterplanPlot[]
}

export interface MasterplanSummary {
  id: 'bypass-kalvakuthi' | 'manneguda'
  slug: string
  name: string
  location: string
  surveyNumbers: string
  layoutType: string
  geometryMode: 'cad-exact' | 'approximate'
  areaStatement: { label: string; value: string }[]
  originalPlanUrl: string
  originalPlanPreviewUrl: string
}

export type ApprovalDocumentCategory =
  | 'Layout Drawing'
  | 'DTCP'
  | 'HMDA'
  | 'RERA'
  | 'Supporting'

export interface ProjectApprovalDocument {
  id: string
  projectSlug: string
  docType: ApprovalDocumentCategory
  title: string
  referenceNumber?: string
  fileUrl?: string
  mimeType: 'application/pdf' | 'image/jpeg' | 'image/png'
  verified: boolean
  notes: string
}

export type GalleryItemCategory = 'completed' | 'before_after' | 'progress'

export interface ProjectGalleryItem {
  id: string
  projectSlug?: string
  category: GalleryItemCategory
  title: string
  location: string
  description: string
  imageUrl: string
  beforeImageUrl?: string
  capturedDate?: string
}
