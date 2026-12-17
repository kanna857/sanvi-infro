import { useProgress } from '@react-three/drei'
import { Component, type ReactNode } from 'react'

interface ErrorBoundaryState {
  hasError: boolean
}

export class WebGLErrorBoundary extends Component<
  { children: ReactNode },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex h-full min-h-[480px] flex-col items-center justify-center bg-[#0B0B0C] p-8 text-center text-[#F8F5EF]">
          <p className="font-serif text-2xl text-[#DFC7A4]">
            3D WebGL View Unavailable on This Device
          </p>
          <p className="mt-2 max-w-md text-xs leading-relaxed text-[#A59E94]">
            Your browser or graphics context could not initialize WebGL. Use the
            accessible Plot Directory or Original 2D Plan viewer below.
          </p>
        </div>
      )
    }
    return this.props.children
  }
}

export function MasterplanProgressOverlay() {
  const { active, progress } = useProgress()
  if (!active && progress >= 100) return null
  if (!active) return null

  const pct = Math.min(100, Math.max(8, Math.round(progress)))

  return (
    <div className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center bg-[#0B0B0C]/90 backdrop-blur-sm">
      <div className="w-60 space-y-3 text-center">
        <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#C8A97E]">
          SANVI 3D Studio
        </p>
        <div className="h-1 w-full overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full bg-[#C8A97E] transition-all duration-200"
            style={{ width: `${pct}%` }}
          />
        </div>
        <p className="text-xs text-[#A59E94]">
          Preparing Masterplan · {pct}%
        </p>
      </div>
    </div>
  )
}
