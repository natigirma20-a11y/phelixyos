import { useState, useRef, useEffect } from 'react'
import { Play, Pause } from 'lucide-react'

interface AudioPlayerProps {
  src: string
  title?: string
  compact?: boolean
}

export default function AudioPlayer({ src, title, compact }: AudioPlayerProps) {
  const [playing, setPlaying] = useState(false)
  const [progress, setProgress] = useState(0)
  const [duration, setDuration] = useState(0)
  const [currentTime, setCurrentTime] = useState(0)
  const audioRef = useRef<HTMLAudioElement | null>(null)

  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return

    const onTimeUpdate = () => {
      setCurrentTime(audio.currentTime)
      if (audio.duration) setProgress((audio.currentTime / audio.duration) * 100)
    }
    const onLoaded = () => setDuration(audio.duration)
    const onEnd = () => { setPlaying(false); setProgress(0) }

    audio.addEventListener('timeupdate', onTimeUpdate)
    audio.addEventListener('loadedmetadata', onLoaded)
    audio.addEventListener('ended', onEnd)
    return () => {
      audio.removeEventListener('timeupdate', onTimeUpdate)
      audio.removeEventListener('loadedmetadata', onLoaded)
      audio.removeEventListener('ended', onEnd)
    }
  }, [])

  const toggle = () => {
    const audio = audioRef.current
    if (!audio) return
    if (playing) {
      audio.pause()
      setPlaying(false)
    } else {
      audio.play()
      setPlaying(true)
    }
  }

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60)
    const sec = Math.floor(s % 60)
    return `${m}:${sec.toString().padStart(2, '0')}`
  }

  if (compact) {
    return (
      <div className="flex items-center gap-2">
        <audio ref={audioRef} src={src} preload="none" />
        <button
          onClick={toggle}
          className="w-7 h-7 rounded-full bg-cyan-400/10 border border-cyan-400/20 flex items-center justify-center hover:bg-cyan-400/20 transition-all group"
        >
          {playing ? (
            <Pause className="w-3 h-3 text-cyan-400" />
          ) : (
            <Play className="w-3 h-3 text-cyan-400 ml-0.5" />
          )}
        </button>
        {title && <span className="text-[0.4rem] text-text-muted truncate max-w-[80px]">{title}</span>}
        {playing && (
          <div className="flex-1 h-1 bg-cyan-400/10 rounded-full overflow-hidden max-w-[60px]">
            <div className="h-full bg-cyan-400 rounded-full transition-all" style={{ width: `${progress}%` }} />
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="rounded-xl border border-cyan-400/10 bg-surface-card/40 p-4">
      <audio ref={audioRef} src={src} preload="none" />
      <div className="flex items-center gap-4">
        <button
          onClick={toggle}
          className="w-10 h-10 rounded-full bg-cyan-400/15 border border-cyan-400/30 flex items-center justify-center hover:bg-cyan-400/25 transition-all shrink-0 group"
        >
          {playing ? (
            <Pause className="w-4 h-4 text-cyan-400" />
          ) : (
            <Play className="w-4 h-4 text-cyan-400 ml-0.5" />
          )}
        </button>
        <div className="flex-1 min-w-0">
          {title && <p className="text-xs text-white/80 font-medium truncate">{title}</p>}
          <div className="flex items-center gap-2 mt-1">
            <div className="flex-1 h-1.5 bg-cyan-400/10 rounded-full overflow-hidden cursor-pointer"
              onClick={e => {
                const rect = e.currentTarget.getBoundingClientRect()
                const pct = (e.clientX - rect.left) / rect.width
                if (audioRef.current) {
                  audioRef.current.currentTime = pct * (audioRef.current.duration || 0)
                }
              }}
            >
              <div className="h-full bg-cyan-400 rounded-full transition-all duration-200" style={{ width: `${progress}%` }} />
            </div>
            <span className="text-[0.35rem] text-text-muted font-mono">
              {playing ? formatTime(currentTime) : formatTime(duration)}
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}
