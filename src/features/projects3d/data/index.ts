import type { MasterplanProject } from '../types'
import { bypassKalvakuthiProject } from './bypassKalvakuthi'
import { mannegudaProject } from './manneguda'

export const MASTERPLAN_PROJECTS: MasterplanProject[] = [
  bypassKalvakuthiProject,
  mannegudaProject,
]

export function getMasterplanProjectBySlug(
  slug?: string,
): MasterplanProject {
  return (
    MASTERPLAN_PROJECTS.find((p) => p.slug === slug || p.id === slug) ??
    MASTERPLAN_PROJECTS[0]
  )
}
