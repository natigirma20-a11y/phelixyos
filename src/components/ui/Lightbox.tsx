import { useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, ChevronLeft, ChevronRight } from 'lucide-react'

interface LightboxMedia {
  src: string
  title: string
  isVideo?: boolean
}

interface LightboxProps {
  items: LightboxMedia[]
  currentIndex: number
  albumName?: string
  onClose: () => void
  onNavigate: (index: number) => void
}

const EASE = [0.25, 1, 0.5, 1]

export default function Lightbox({ items, currentIndex, albumName, onClose, onNavigate }: LightboxProps) {
  const current = items[currentIndex]
  const hasPrev = currentIndex > 0
  const hasNext = currentIndex < items.length - 1

  const goPrev = useCallback(() => {
    if (hasPrev) onNavigate(currentIndex - 1)
  }, [hasPrev, currentIndex, onNavigate])

  const goNext = useCallback(() => {
    if (hasNext) onNavigate(currentIndex + 1)
  }, [hasNext, currentIndex, onNavigate])

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      switch (e.key) {
        case 'Escape': onClose(); break
        case 'ArrowLeft': goPrev(); break
        case 'ArrowRight': goNext(); break
      }
    }
    window.addEventListener('keydown', handler)
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', handler)
      document.body.style.overflow = ''
    }
  }, [onClose, goPrev, goNext])

  /* ─── Swipe via drag ─── */
  const handleDragEnd = (_: any, info: { offset: { x: number } }) => {
    if (info.offset.x > 80) goPrev()
    else if (info.offset.x < -80) goNext()
  }

  if (!current) return null

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      className="fixed inset-0 z-[99999] bg-black/98 backdrop-blur-2xl flex flex-col"
      onClick={onClose}
    >
      {/* Top bar */}
      <div className="flex items-center justify-between px-4 py-3 z-10">
        <div className="flex items-center gap-3 min-w-0">
          <span className="text-[0.45rem] tracking-[0.2em] uppercase text-cyan-400/60 font-medium whitespace-nowrap">
            {currentIndex + 1} / {items.length}
          </span>
          {albumName && (
            <>
              <span className="text-text-muted text-[0.4rem]">|</span>
              <span className="text-[0.4rem] tracking-[0.15em] uppercase text-text-muted truncate">{albumName}</span>
            </>
          )}
        </div>
        <button
          onClick={onClose}
          className="w-8 h-8 rounded-full bg-white/5 border border-white/10 flex items-center justify-center hover:bg-white/10 transition-colors"
          aria-label="Close lightbox"
        >
          <X className="w-4 h-4 text-white/80" />
        </button>
      </div>

      {/* Image area */}
      <div className="flex-1 relative flex items-center justify-center overflow-hidden">
        {/* Prev button */}
        {hasPrev && (
          <button
            onClick={(e) => { e.stopPropagation(); goPrev() }}
            className="absolute left-2 md:left-6 z-20 w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center hover:bg-white/15 transition-colors"
            aria-label="Previous"
          >
            <ChevronLeft className="w-5 h-5 text-white/80" />
          </button>
        )}

        {/* Media */}
        <motion.div
          key={currentIndex}
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          transition={{ duration: 0.25, ease: EASE }}
          drag="x"
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={0.3}
          onDragEnd={handleDragEnd}
          onClick={(e) => e.stopPropagation()}
          className="max-w-full max-h-full p-4 md:p-8 flex items-center justify-center"
        >
          {current.isVideo ? (
            <video
              src={current.src}
              controls
              autoPlay
              playsInline
              className="max-w-full max-h-[85vh] rounded-xl shadow-2xl"
            />
          ) : (
            <img
              src={current.src}
              alt={current.title}
              className="max-w-full max-h-[85vh] object-contain rounded-xl shadow-2xl select-none"
              draggable={false}
            />
          )}
        </motion.div>

        {/* Next button */}
        {hasNext && (
          <button
            onClick={(e) => { e.stopPropagation(); goNext() }}
            className="absolute right-2 md:right-6 z-20 w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center hover:bg-white/15 transition-colors"
            aria-label="Next"
          >
            <ChevronRight className="w-5 h-5 text-white/80" />
          </button>
        )}
      </div>

      {/* Bottom caption */}
      <div className="px-4 py-3 text-center">
        <p className="text-xs text-white/60 font-medium">{current.title}</p>
      </div>
    </motion.div>
  )
}
