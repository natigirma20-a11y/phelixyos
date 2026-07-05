import { useState, useEffect, useRef } from 'react'
import { supabase } from './supabase'

export interface UseSupabaseDataResult<T> {
  data: T[]
  loading: boolean
  error: string | null
  isEmpty: boolean
}

/**
 * Generic hook to load data from Supabase with fallback.
 *
 * @param options.table   - Supabase table name (e.g. 'releases')
 * @param options.query   - Optional query builder callback for filters/sorting
 * @param options.fallback - Static data to use when Supabase is unavailable
 * @param options.deps    - Re-fetch when these change
 */
export function useSupabaseData<T>(
  table: string,
  options?: {
    query?: (q: any) => any
    fallback?: T[]
    deps?: any[]
    transform?: (raw: any) => T
  }
): UseSupabaseDataResult<T> {
  const { fallback = [], query, deps = [], transform } = options ?? {}
  const [data, setData] = useState<T[]>(fallback as T[])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const mounted = useRef(true)

  useEffect(() => {
    mounted.current = true
    setLoading(true)
    setError(null)

    if (!supabase) {
      // No Supabase configured — use fallback immediately
      setData(fallback as T[])
      setLoading(false)
      return
    }

    const load = async () => {
      try {
        let q = supabase!.from(table).select('*')
        if (query) q = query(q)
        const { data: raw, error: err } = await q
        if (!mounted.current) return
        if (err) {
          console.warn(`useSupabaseData(${table}):`, err.message)
          setData(fallback as T[])
          setError(err.message)
        } else if (raw && Array.isArray(raw)) {
          setData(transform ? raw.map(transform) : (raw as T[]))
        } else {
          setData(fallback as T[])
        }
      } catch (err: any) {
        if (mounted.current) {
          setData(fallback as T[])
          setError(err?.message || 'Failed to load data')
        }
      }
      if (mounted.current) setLoading(false)
    }

    load()

    return () => { mounted.current = false }
  }, deps) // eslint-disable-line react-hooks/exhaustive-deps

  return {
    data,
    loading,
    error,
    isEmpty: !loading && data.length === 0,
  }
}
