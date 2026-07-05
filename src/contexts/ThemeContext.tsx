import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from 'react'

type ThemeMode = 'deep' | 'cyan-shift' | 'midnight'

interface ThemeContextValue {
  mode: ThemeMode
  setMode: (mode: ThemeMode) => void
  toggle: () => void
}

const STORAGE_KEY = 'philexios-theme-mode'

const ThemeCtx = createContext<ThemeContextValue | null>(null)

/* ─── CSS variable overrides per mode ─── */
const MODE_VARS: Record<ThemeMode, Record<string, string>> = {
  deep: {
    '--bg-primary': '#0a192f',
    '--glow-cyan': 'rgba(0,229,255,0.05)',
    '--glow-blue': 'rgba(0,100,255,0.04)',
    '--card-bg': 'rgba(0,229,255,0.04)',
    '--border-cyan': 'rgba(0,229,255,0.08)',
  },
  'cyan-shift': {
    '--bg-primary': '#0a192f',
    '--glow-cyan': 'rgba(0,229,255,0.12)',
    '--glow-blue': 'rgba(0,150,255,0.08)',
    '--card-bg': 'rgba(0,229,255,0.08)',
    '--border-cyan': 'rgba(0,229,255,0.18)',
  },
  midnight: {
    '--bg-primary': '#050d1a',
    '--glow-cyan': 'rgba(0,200,230,0.03)',
    '--glow-blue': 'rgba(0,80,200,0.02)',
    '--card-bg': 'rgba(255,255,255,0.02)',
    '--border-cyan': 'rgba(0,200,230,0.06)',
  },
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [mode, setMode] = useState<ThemeMode>(() => {
    if (typeof window === 'undefined') return 'deep'
    return (localStorage.getItem(STORAGE_KEY) as ThemeMode) || 'deep'
  })

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, mode)
    const vars = MODE_VARS[mode]
    const root = document.documentElement
    for (const [key, val] of Object.entries(vars)) {
      root.style.setProperty(key, val)
    }
  }, [mode])

  const toggle = useCallback(() => {
    setMode(prev => {
      const modes: ThemeMode[] = ['deep', 'cyan-shift', 'midnight']
      const next = (modes.indexOf(prev) + 1) % modes.length
      return modes[next]
    })
  }, [])

  return (
    <ThemeCtx.Provider value={{ mode, setMode, toggle }}>
      {children}
    </ThemeCtx.Provider>
  )
}

export function useTheme() {
  const ctx = useContext(ThemeCtx)
  if (!ctx) throw new Error('useTheme must be inside <ThemeProvider>')
  return ctx
}
