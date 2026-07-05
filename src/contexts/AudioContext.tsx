import { createContext, useContext, useRef, useState, useCallback, useEffect, type ReactNode } from 'react'

/* ─── Types ─── */
export interface AudioTrack {
  src: string
  title: string
  artist?: string
  cover?: string
  albumTitle?: string
}

interface AudioState {
  currentTrack: AudioTrack | null
  isPlaying: boolean
  progress: number
  currentTime: number
  duration: number
  volume: number
}

interface AudioContextValue extends AudioState {
  playTrack: (track: AudioTrack) => void
  togglePlay: () => void
  seekTo: (pct: number) => void
  setVolume: (v: number) => void
  stop: () => void
}

/* ─── Context ─── */
const AudioCtx = createContext<AudioContextValue | null>(null)

/* ─── Provider ─── */
export function AudioProvider({ children }: { children: ReactNode }) {
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const [state, setState] = useState<AudioState>({
    currentTrack: null,
    isPlaying: false,
    progress: 0,
    currentTime: 0,
    duration: 0,
    volume: 0.7,
  })

  // Create shared audio element once
  useEffect(() => {
    const el = new Audio()
    el.preload = 'metadata'
    audioRef.current = el

    const onTime = () => {
      if (el.duration) {
        setState(s => ({ ...s, progress: (el.currentTime / el.duration) * 100, currentTime: el.currentTime }))
      }
    }
    const onMeta = () => setState(s => ({ ...s, duration: el.duration }))
    const onEnd = () => {
      setState(s => ({ ...s, isPlaying: false, progress: 0, currentTime: 0 }))
    }

    el.addEventListener('timeupdate', onTime)
    el.addEventListener('loadedmetadata', onMeta)
    el.addEventListener('ended', onEnd)

    return () => {
      el.pause()
      el.removeEventListener('timeupdate', onTime)
      el.removeEventListener('loadedmetadata', onMeta)
      el.removeEventListener('ended', onEnd)
    }
  }, [])

  const playTrack = useCallback((track: AudioTrack) => {
    const el = audioRef.current
    if (!el) return
    if (state.currentTrack?.src === track.src && state.isPlaying) return

    el.src = track.src
    el.volume = state.volume
    el.play().catch(() => {}) // autoplay may be blocked
    setState(s => ({ ...s, currentTrack: track, isPlaying: true, progress: 0, currentTime: 0, duration: 0 }))
  }, [state.currentTrack?.src, state.isPlaying, state.volume])

  const togglePlay = useCallback(() => {
    const el = audioRef.current
    if (!el || !state.currentTrack) return
    if (state.isPlaying) {
      el.pause()
      setState(s => ({ ...s, isPlaying: false }))
    } else {
      el.play().catch(() => {})
      setState(s => ({ ...s, isPlaying: true }))
    }
  }, [state.currentTrack, state.isPlaying])

  const seekTo = useCallback((pct: number) => {
    const el = audioRef.current
    if (!el || !state.duration) return
    el.currentTime = (pct / 100) * state.duration
  }, [state.duration])

  const setVolume = useCallback((v: number) => {
    const el = audioRef.current
    if (!el) return
    el.volume = v
    setState(s => ({ ...s, volume: v }))
  }, [])

  const stop = useCallback(() => {
    const el = audioRef.current
    if (!el) return
    el.pause()
    el.currentTime = 0
    setState(s => ({ ...s, currentTrack: null, isPlaying: false, progress: 0, currentTime: 0, duration: 0 }))
  }, [])

  return (
    <AudioCtx.Provider value={{ ...state, playTrack, togglePlay, seekTo, setVolume, stop }}>
      {children}
    </AudioCtx.Provider>
  )
}

/* ─── Hook ─── */
export function useAudioPlayer() {
  const ctx = useContext(AudioCtx)
  if (!ctx) throw new Error('useAudioPlayer must be used inside <AudioProvider>')
  return ctx
}
