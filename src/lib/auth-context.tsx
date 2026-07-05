import React, { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { supabase } from './supabase'
import type { Session, User } from '@supabase/supabase-js'

const IS_CONFIGURED = supabase !== null

interface AuthContextType {
  session: Session | null
  user: User | null
  loading: boolean
  signIn: (email: string, password: string) => Promise<{ error: string | null }>
  signUp: (email: string, password: string, displayName?: string) => Promise<{ error: string | null }>
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | null>(null)

// Fallback no-op context values when Supabase is not configured
const FALLBACK: AuthContextType = {
  session: null,
  user: null,
  loading: false,
  signIn: async () => ({ error: 'Supabase is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env' }),
  signUp: async () => ({ error: 'Supabase is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env' }),
  signOut: async () => {},
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null)
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!IS_CONFIGURED) {
      setLoading(false)
      return
    }

    let cancelled = false

    // Get initial session
    supabase!.auth.getSession()
      .then(({ data: { session } }) => {
        if (cancelled) return
        setSession(session)
        setUser(session?.user ?? null)
        setLoading(false)
      })
      .catch((err) => {
        console.warn('Supabase auth error:', err)
        if (!cancelled) setLoading(false)
      })

    // Listen for auth state changes
    const { data: { subscription } } = supabase!.auth.onAuthStateChange((_event, session) => {
      if (cancelled) return
      setSession(session)
      setUser(session?.user ?? null)
      setLoading(false)
    })

    return () => {
      cancelled = true
      subscription.unsubscribe()
    }
  }, [])

  const signIn = async (email: string, password: string) => {
    if (!IS_CONFIGURED) return { error: 'Supabase is not configured.' }
    const { error } = await supabase!.auth.signInWithPassword({ email, password })
    return { error: error?.message ?? null }
  }

  const signUp = async (email: string, password: string, displayName?: string) => {
    if (!IS_CONFIGURED) return { error: 'Supabase is not configured.' }
    const { error } = await supabase!.auth.signUp({
      email,
      password,
      options: displayName ? { data: { full_name: displayName } } : undefined,
    })
    return { error: error?.message ?? null }
  }

  const signOut = async () => {
    if (!IS_CONFIGURED) return
    await supabase!.auth.signOut()
  }

  const value: AuthContextType = { session, user, loading, signIn, signUp, signOut }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be inside AuthProvider')
  return ctx
}
