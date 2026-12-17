import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, Play, Volume2, VolumeX } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { BRAND_INFO } from '../../data/brand'
import { assetUrl } from '../../lib/assets'

interface SiteIntroVideoProps {
  onComplete: () => void
  visible: boolean
}

export function SiteIntroVideo({ onComplete, visible }: SiteIntroVideoProps) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [isMuted, setIsMuted] = useState(true)
  const [progress, setProgress] = useState(0)
  const [autoplayBlocked, setAutoplayBlocked] = useState(false)

  const handleFinish = useCallback(() => {
    onComplete()
  }, [onComplete])

  // Lock page scroll while fullscreen intro plays
  useEffect(() => {
    if (!visible) return
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prevOverflow
    }
  }, [visible])

  // Attempt reliable muted inline autoplay across iOS Safari, Android, and desktop
  useEffect(() => {
    if (!visible) return
    const video = videoRef.current
    if (!video) return

    video.muted = true
    video.playsInline = true
    const playPromise = video.play()
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        setAutoplayBlocked(true)
      })
    }
  }, [visible])

  // Allow Escape key to skip on laptop/desktop keyboards
  useEffect(() => {
    if (!visible) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') handleFinish()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [visible, handleFinish])

  const toggleAudio = () => {
    const video = videoRef.current
    if (!video) return
    const nextMuted = !isMuted
    video.muted = nextMuted
    setIsMuted(nextMuted)
  }

  const handleManualPlay = () => {
    const video = videoRef.current
    if (!video) return
    setAutoplayBlocked(false)
    video.play().catch(() => {
      handleFinish()
    })
  }

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="SANVI INFRA PROJECTS Brand Introduction Video"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-[100] flex h-[100dvh] w-full flex-col items-center justify-center overflow-hidden bg-[#0B0B0C] text-[#F8F5EF]"
        >
          {/* Subtle top mobile brand strip so portrait phones frame cleanly */}
          <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex items-center justify-between bg-gradient-to-b from-[#0B0B0C]/85 via-[#0B0B0C]/35 to-transparent px-4 pb-8 pt-4 sm:px-8 sm:pt-6">
            <span className="text-[10px] font-semibold uppercase tracking-[0.26em] text-[#C8A97E]">
              {BRAND_INFO.name}
            </span>
            <span className="hidden text-[10px] uppercase tracking-[0.22em] text-[#F8F5EF]/65 sm:inline">
              {BRAND_INFO.location}
            </span>
          </div>

          {/* Crisp Responsive Video Surface: avoids over-stretching 720p on wide screens & removes center dim */}
          <div className="relative flex h-full w-full items-center justify-center px-0 md:px-10 md:py-16">
            <video
              ref={videoRef}
              src={assetUrl('/videos/intro.mp4')}
              poster={assetUrl('/images/aerial-land-twilight.jpg')}
              autoPlay
              muted={isMuted}
              playsInline
              preload="auto"
              onEnded={handleFinish}
              onError={handleFinish}
              onTimeUpdate={(e) => {
                const el = e.currentTarget
                if (el.duration > 0) {
                  setProgress(Math.min(1, el.currentTime / el.duration))
                }
              }}
              className="max-h-full w-full max-w-[1280px] rounded-none object-contain contrast-[1.06] brightness-[1.04] saturate-[1.05] shadow-[0_0_90px_rgba(0,0,0,0.95)] md:rounded-sm md:border md:border-[#C8A97E]/25"
            />
          </div>

          {/* Control Edge Gradients Only (keeps video center bright and clear) */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#0B0B0C]/90 to-transparent" />

          {/* Fallback Tap-to-Play Overlay only if browser low-power policy blocked autoplay */}
          {autoplayBlocked && (
            <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-4 bg-[#0B0B0C]/80 px-6 text-center backdrop-blur-sm">
              <p className="font-serif text-2xl text-[#DFC7A4] sm:text-4xl">
                {BRAND_INFO.name}
              </p>
              <div className="flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={handleManualPlay}
                  className="inline-flex items-center gap-2 rounded-full bg-[#C8A97E] px-6 py-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#0B0B0C]"
                >
                  <Play className="h-4 w-4" />
                  <span>Play Intro</span>
                </button>
                <button
                  type="button"
                  onClick={handleFinish}
                  className="inline-flex items-center gap-2 rounded-full border border-white/25 px-6 py-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#F8F5EF]"
                >
                  <span>Enter Website</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          )}

          {/* Bottom Controls Bar: Sound Toggle + Skip Intro + Live Progress Line */}
          <div className="absolute inset-x-0 bottom-0 z-20 px-4 pb-6 sm:px-8 sm:pb-8">
            <div className="mx-auto flex max-w-7xl items-center justify-between gap-3">
              <button
                type="button"
                onClick={toggleAudio}
                aria-label={isMuted ? 'Unmute intro audio' : 'Mute intro audio'}
                className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-[#0B0B0C]/75 px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#F8F5EF] backdrop-blur-md transition hover:border-[#C8A97E]"
              >
                {isMuted ? (
                  <>
                    <VolumeX className="h-3.5 w-3.5 text-[#C8A97E]" />
                    <span>Sound On</span>
                  </>
                ) : (
                  <>
                    <Volume2 className="h-3.5 w-3.5 text-[#C8A97E]" />
                    <span>Mute</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleFinish}
                className="inline-flex items-center gap-2 rounded-full bg-[#F8F5EF] px-5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#0B0B0C] shadow-xl transition hover:bg-[#DFC7A4]"
              >
                <span>Skip Intro</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="mx-auto mt-4 h-0.5 max-w-7xl overflow-hidden rounded-full bg-white/15">
              <div
                className="h-full bg-[#C8A97E] transition-[width] duration-150 ease-linear"
                style={{ width: `${Math.round(progress * 100)}%` }}
              />
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
