import { motion, AnimatePresence } from 'framer-motion'
import { Play, Pause, X, Disc3 } from 'lucide-react'
import { useAudioPlayer } from '@/contexts/AudioContext'

export default function GlobalAudioPlayer() {
  const { currentTrack, isPlaying, progress, duration, currentTime, togglePlay, seekTo, stop } = useAudioPlayer()

  const formatTime = (s: number) => {
    if (!s || !isFinite(s)) return '0:00'
    const m = Math.floor(s / 60)
    const sec = Math.floor(s % 60)
    return `${m}:${sec.toString().padStart(2, '0')}`
  }

  return (
    <AnimatePresence>
      {currentTrack && (
        <motion.div
          initial={{ y: 80, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 80, opacity: 0 }}
          transition={{ duration: 0.35, ease: [0.25, 1, 0.5, 1] }}
          className="fixed bottom-0 left-0 right-0 z-[900] bottom-16 md:bottom-0 bg-[#0a192f]/95 backdrop-blur-xl border-t border-cyan-400/15 shadow-[0_-4px_30px_rgba(0,0,0,0.4)]"
        >
          <div className="max-w-7xl mx-auto px-4 py-2.5 flex items-center gap-4">
            {/* Cover art */}
            <div className="w-10 h-10 rounded-lg overflow-hidden bg-cyan-400/10 shrink-0 flex items-center justify-center">
              {currentTrack.cover ? (
                <img src={currentTrack.cover} alt={currentTrack.title} className="w-full h-full object-cover" />
              ) : (
                <Disc3 className="w-5 h-5 text-cyan-400/50" />
              )}
            </div>

            {/* Track info */}
            <div className="min-w-0 flex-1 max-w-[180px] md:max-w-[300px]">
              <p className="text-xs text-white font-medium truncate leading-tight">{currentTrack.title}</p>
              {currentTrack.artist && (
                <p className="text-[0.45rem] text-text-muted truncate tracking-wider uppercase">{currentTrack.artist}</p>
              )}
            </div>

            {/* Play/Pause */}
            <button
              onClick={togglePlay}
              className="w-9 h-9 rounded-full bg-cyan-400/15 border border-cyan-400/25 flex items-center justify-center hover:bg-cyan-400/25 active:scale-95 transition-all shrink-0"
              aria-label={isPlaying ? 'Pause' : 'Play'}
            >
              {isPlaying ? <Pause className="w-4 h-4 text-cyan-400" /> : <Play className="w-4 h-4 text-cyan-400 ml-0.5" />}
            </button>

            {/* Progress bar (desktop) */}
            <div className="hidden md:flex items-center gap-2 flex-1 max-w-[400px]">
              <span className="text-[0.4rem] text-text-muted font-mono w-8 text-right">{formatTime(currentTime)}</span>
              <div
                className="flex-1 h-1.5 bg-cyan-400/10 rounded-full overflow-hidden cursor-pointer group relative"
                onClick={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect()
                  const pct = ((e.clientX - rect.left) / rect.width) * 100
                  seekTo(pct)
                }}
              >
                <div
                  className="h-full bg-gradient-to-r from-cyan-400 to-blue-400 rounded-full transition-all duration-200 relative"
                  style={{ width: `${progress}%` }}
                >
                  <div className="absolute right-0 top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-cyan-400 shadow-[0_0_8px_rgba(0,229,255,0.5)] opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
              </div>
              <span className="text-[0.4rem] text-text-muted font-mono w-8">{formatTime(duration)}</span>
            </div>

            {/* Close */}
            <button
              onClick={stop}
              className="w-7 h-7 rounded-full flex items-center justify-center text-text-muted hover:text-cyan-400 hover:bg-cyan-400/10 transition-all shrink-0"
              aria-label="Close player"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Thin progress line visible on all screens */}
          <div className="absolute top-0 left-0 right-0 h-0.5 bg-cyan-400/10">
            <div className="h-full bg-gradient-to-r from-cyan-400 to-blue-400 transition-all duration-200" style={{ width: `${progress}%` }} />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
