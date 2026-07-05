'use client'

import { useState, useRef, useCallback, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Play, Music, Loader2, Disc3 } from 'lucide-react'

/* ─── Types ─── */

export interface FrameData {
  id: number
  video: string
  title?: string
  subtitle?: string
  poster?: string
  /** Grid position in fractional units (e.g. {x:0,y:0,w:1,h:1}) */
  defaultPos: { x: number; y: number; w: number; h: number }
  /** Decorative corner image URL (optional — hides frame overlay when absent) */
  corner?: string
  /** Decorative horizontal edge repeat image URL */
  edgeHorizontal?: string
  /** Decorative vertical edge repeat image URL */
  edgeVertical?: string
  /** Border padding in px (default 0) */
  borderThickness?: number
  /** Border size % relative to container (default 0) */
  borderSize?: number
  /** Media fill % inside the border (default 100) */
  mediaSize?: number
  /** Accent colour per frame (overrides parent) */
  accentColor?: string
}

interface DynamicFrameLayoutProps {
  frames: FrameData[]
  /** Gap between grid cells in % (default 1) */
  gapSize?: number
  /** How much cells expand on hover in % units (default 5) */
  hoverSize?: number
  /** Accent colour for overlays (default #a855f7 / purple-500) */
  accentColor?: string
  className?: string
  /** Grid columns (default 3) */
  cols?: number
  /** Grid rows (default 3) */
  rows?: number
}

/* ─── Single Frame ─── */

function FrameCell({
  frame,
  isHovered,
  onHover,
  gapSize,
  hoverSize,
  accentColor,
  cols,
  rows,
}: {
  frame: FrameData
  isHovered: boolean
  onHover: (id: number | null) => void
  gapSize: number
  hoverSize: number
  accentColor: string
  cols: number
  rows: number
}) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [videoReady, setVideoReady] = useState(false)
  const [videoError, setVideoError] = useState(false)
  const [loadedOnce, setLoadedOnce] = useState(false)

  const bThickness = frame.borderThickness ?? 0
  const bSize = frame.borderSize ?? 0
  const showFrame = !!(frame.corner && frame.edgeHorizontal && frame.edgeVertical)
  const color = frame.accentColor ?? accentColor

  // --- Cell geometry ---
  const colSpan = frame.defaultPos.w
  const rowSpan = frame.defaultPos.h
  const baseW = (colSpan / cols) * 100
  const baseH = (rowSpan / rows) * 100
  const cellX = (frame.defaultPos.x / cols) * 100
  const cellY = (frame.defaultPos.y / rows) * 100

  const gPct = gapSize / (cols + rows) * 2
  const gapOffset = gPct

  // Optimistic loading for reduced-motion users
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    if (mq.matches && videoRef.current) {
      videoRef.current.play().catch(() => {})
    }
  }, [])

  const handleEnter = useCallback(() => {
    onHover(frame.id)
    if (videoRef.current) {
      videoRef.current.currentTime = 0
      videoRef.current.play().catch(() => setVideoError(true))
    }
  }, [frame.id, onHover])

  const handleLeave = useCallback(() => {
    onHover(null)
    if (videoRef.current) {
      videoRef.current.pause()
      videoRef.current.currentTime = 0
    }
  }, [onHover])

  const handleCanPlay = useCallback(() => {
    setVideoReady(true)
    setVideoError(false)
    setLoadedOnce(true)
  }, [])

  const handleError = useCallback(() => {
    setVideoError(true)
    setVideoReady(false)
  }, [])

  return (
    <motion.div
      className="absolute rounded-2xl overflow-hidden cursor-pointer bg-[#0a192f] border border-white/5"
      style={{
        left: `calc(${cellX}% + ${gapOffset}px)`,
        top: `calc(${cellY}% + ${gapOffset}px)`,
        width: `calc(${baseW}% - ${gapOffset * 2}px)`,
        height: `calc(${baseH}% - ${gapOffset * 2}px)`,
        zIndex: isHovered ? 20 : 1,
        willChange: 'transform, width, height',
      }}
      animate={{
        width: isHovered
          ? `calc(${baseW + hoverSize}% - ${gapOffset * 2}px)`
          : `calc(${baseW}% - ${gapOffset * 2}px)`,
        height: isHovered
          ? `calc(${baseH + hoverSize}% - ${gapOffset * 2}px)`
          : `calc(${baseH}% - ${gapOffset * 2}px)`,
        left: isHovered
          ? `calc(${cellX - hoverSize / 2}% + ${gapOffset}px)`
          : `calc(${cellX}% + ${gapOffset}px)`,
        top: isHovered
          ? `calc(${cellY - hoverSize / 2}% + ${gapOffset}px)`
          : `calc(${cellY}% + ${gapOffset}px)`,
        boxShadow: isHovered
          ? `0 0 40px ${color}30, 0 0 80px ${color}10`
          : '0 0 0px transparent',
      }}
      transition={{
        type: 'spring',
        stiffness: 400,
        damping: 32,
        mass: 1.2,
      }}
      onMouseEnter={handleEnter}
      onMouseLeave={handleLeave}
      onFocus={handleEnter}
      onBlur={handleLeave}
      role="button"
      tabIndex={0}
      aria-label={frame.title || 'Video session'}
    >
      {/* Inner media wrapper */}
      <div className="relative w-full h-full overflow-hidden">
        {/* Loading shimmer */}
        {!videoReady && !videoError && !loadedOnce && (
          <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-[#0f1f3d] to-[#0a192f] z-10">
            <Loader2 className="w-8 h-8 text-purple-400/40 animate-spin" />
          </div>
        )}

        {/* Error state */}
        {videoError && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-br from-[#0f1f3d] to-[#0a192f] gap-2 z-10">
            <Disc3 className="w-8 h-8 text-purple-400/40" />
            <span className="text-[0.45rem] tracking-[0.2em] uppercase text-purple-400/30">
              {frame.title || 'Unavailable'}
            </span>
          </div>
        )}

        {/* Video element */}
        <video
          ref={videoRef}
          src={frame.video}
          className={`w-full h-full object-cover transition-opacity duration-500 ${
            videoReady || loadedOnce ? 'opacity-100' : 'opacity-0'
          }`}
          muted
          loop
          playsInline
          preload="metadata"
          onCanPlay={handleCanPlay}
          onError={handleError}
          poster={frame.poster}
        />

        {/* Gradient overlay dim */}
        <div
          className={`absolute inset-0 transition-opacity duration-300 ${
            isHovered ? 'opacity-0' : 'opacity-40'
          }`}
          style={{
            background: `linear-gradient(135deg, ${color}20 0%, transparent 60%)`,
          }}
        />

        {/* Title bar at bottom */}
        {frame.title && (
          <div className="absolute bottom-0 left-0 right-0 p-4 pb-5 bg-gradient-to-t from-[#0a192f]/90 via-[#0a192f]/30 to-transparent">
            <p className="text-white/90 text-sm font-medium font-display drop-shadow-sm">
              {frame.title}
            </p>
            {frame.subtitle && (
              <p className="text-white/40 text-[0.4rem] tracking-[0.2em] uppercase mt-0.5">
                {frame.subtitle}
              </p>
            )}
          </div>
        )}

        {/* Floating play indicator */}
        {!isHovered && !videoReady && !videoError && !loadedOnce && (
          <div className="absolute inset-0 flex items-center justify-center z-10">
            <div className="w-12 h-12 rounded-full bg-white/10 border border-white/20 flex items-center justify-center backdrop-blur-sm">
              <Play className="w-5 h-5 text-white/70 ml-0.5" />
            </div>
          </div>
        )}

        {/* Decorative frame overlay (on hover only) */}
        {showFrame && isHovered && (
          <div className="absolute inset-0 pointer-events-none z-20">
            <div
              className="absolute inset-0"
              style={{
                clipPath: `inset(${bSize}% ${bSize}% ${bSize}% ${bSize}% round 0px)`,
              }}
            >
              {/* 4 corners */}
              <img src={frame.corner!} alt="" aria-hidden="true" className="absolute w-16 h-16 md:w-24 md:h-24" style={{ top: -bThickness, left: -bThickness }} />
              <img src={frame.corner!} alt="" aria-hidden="true" className="absolute w-16 h-16 md:w-24 md:h-24 rotate-90" style={{ top: -bThickness, right: -bThickness }} />
              <img src={frame.corner!} alt="" aria-hidden="true" className="absolute w-16 h-16 md:w-24 md:h-24 -rotate-90" style={{ bottom: -bThickness, left: -bThickness }} />
              <img src={frame.corner!} alt="" aria-hidden="true" className="absolute w-16 h-16 md:w-24 md:h-24 rotate-180" style={{ bottom: -bThickness, right: -bThickness }} />
              {/* Horizontal edges */}
              <div className="absolute h-16 md:h-24" style={{ top: -bThickness, left: '6rem', right: '6rem', background: `url(${frame.edgeHorizontal!}) repeat-x`, backgroundSize: 'auto 100%' }} />
              <div className="absolute h-16 md:h-24 rotate-180" style={{ bottom: -bThickness, left: '6rem', right: '6rem', background: `url(${frame.edgeHorizontal!}) repeat-x`, backgroundSize: 'auto 100%' }} />
              {/* Vertical edges */}
              <div className="absolute w-16 md:w-24" style={{ left: -bThickness, top: '6rem', bottom: '6rem', background: `url(${frame.edgeVertical!}) repeat-y`, backgroundSize: '100% auto' }} />
              <div className="absolute w-16 md:w-24 rotate-180" style={{ right: -bThickness, top: '6rem', bottom: '6rem', background: `url(${frame.edgeVertical!}) repeat-y`, backgroundSize: '100% auto' }} />
            </div>
          </div>
        )}
      </div>
    </motion.div>
  )
}

/* ─── Layout Container ─── */

export default function DynamicFrameLayout({
  frames,
  gapSize = 0.8,
  hoverSize = 4.5,
  accentColor = '#a855f7',
  className = '',
  cols = 3,
  rows = 3,
}: DynamicFrameLayoutProps) {
  const [hoveredId, setHoveredId] = useState<number | null>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const [aspect, setAspect] = useState(16 / 9)

  // Responsive aspect ratio
  useEffect(() => {
    const update = () => {
      if (!containerRef.current) return
      const w = containerRef.current.offsetWidth
      setAspect(w < 640 ? 4 / 3 : w < 1024 ? 16 / 9 : 16 / 9)
    }
    update()
    window.addEventListener('resize', update)
    return () => window.removeEventListener('resize', update)
  }, [])

  const onHover = useCallback((id: number | null) => {
    setHoveredId(id)
  }, [])

  return (
    <div className={className}>
      <div
        ref={containerRef}
        className="relative w-full rounded-2xl overflow-hidden"
        style={{ aspectRatio: aspect }}
        role="region"
        aria-label="Video sessions grid"
      >
        {frames.map((frame) => (
          <FrameCell
            key={frame.id}
            frame={frame}
            isHovered={hoveredId === frame.id}
            onHover={onHover}
            gapSize={gapSize}
            hoverSize={hoverSize}
            accentColor={accentColor}
            cols={cols}
            rows={rows}
          />
        ))}
      </div>
    </div>
  )
}
