import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Helmet } from 'react-helmet-async'
import { Mail, Calendar, MapPin, CheckCircle, XCircle, Clock, Search, Loader2, AlertCircle } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { supabase } from '@/lib/supabase'
import type { DbInquiry } from '@/lib/supabase'

const EASE = [0.25, 1, 0.5, 1]

type BookingStatus = 'pending' | 'confirmed' | 'cancelled'

const STATUS_CONFIG: Record<BookingStatus, { icon: any; label: string; color: string }> = {
  pending: { icon: Clock, label: 'Pending', color: 'text-yellow-400 border-yellow-400/30 bg-yellow-400/10' },
  confirmed: { icon: CheckCircle, label: 'Confirmed', color: 'text-green-400 border-green-400/30 bg-green-400/10' },
  cancelled: { icon: XCircle, label: 'Cancelled', color: 'text-red-400 border-red-400/30 bg-red-400/10' },
}

export default function MyBookings() {
  const [email, setEmail] = useState('')
  const [bookings, setBookings] = useState<DbInquiry[]>([])
  const [loading, setLoading] = useState(false)
  const [searched, setSearched] = useState(false)
  const [error, setError] = useState('')

  const handleSearch = async () => {
    if (!email || !email.includes('@')) { setError('Please enter a valid email.'); return }
    setError('')
    setLoading(true)
    setSearched(true)
    try {
      if (supabase) {
        const { data } = await supabase
          .from('inquiries')
          .select('*')
          .eq('email', email)
          .order('created_at', { ascending: false })
        setBookings(data || [])
      } else {
        // Fallback: show a friendly message
        setBookings([])
      }
    } catch {
      setBookings([])
    }
    setLoading(false)
  }

  return (
    <div className="relative bg-[#0a192f] min-h-screen pt-28 pb-20">
      <Helmet>
        <title>My Bookings — Phelixyos</title>
        <meta name="description" content="Look up your booking requests with Phelixyos." />
      </Helmet>

      <div className="fixed top-1/3 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-cyan-400/4 rounded-full blur-[150px] pointer-events-none" />

      <div className="relative z-10 max-w-2xl mx-auto px-6 md:px-10">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: EASE }}
          className="mb-10 text-center"
        >
          <span className="text-[0.5rem] tracking-[0.25em] uppercase text-cyan-400/70 font-medium block mb-3">
            [ My Bookings ]
          </span>
          <h1 className="text-3xl md:text-5xl font-bold font-display tracking-tight text-white">
            Find Your <span className="text-cyan-400">Bookings</span>
          </h1>
          <p className="mt-3 text-text-secondary text-sm max-w-md mx-auto">
            Enter your email address to look up your booking requests and check their status.
          </p>
        </motion.div>

        {/* Email search */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.15, ease: EASE }}
        >
          <div className="flex items-end gap-3">
            <div className="flex-1">
              <label className="text-[0.35rem] tracking-[0.15em] uppercase text-text-muted block mb-1.5">Email Address</label>
              <Input
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => { setEmail(e.target.value); setError('') }}
                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
              />
            </div>
            <Button
              variant="default"
              size="sm"
              onClick={handleSearch}
              disabled={loading}
              className="flex items-center gap-2"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
              Search
            </Button>
          </div>
          {error && <p className="text-[0.35rem] text-red-400 mt-1.5">{error}</p>}
        </motion.div>

        {/* Results */}
        <div className="mt-10">
          <AnimatePresence mode="wait">
            {searched && !loading && (
              <motion.div
                key="results"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.4, ease: EASE }}
              >
                {bookings.length === 0 ? (
                  <div className="text-center py-16 border border-[rgba(0,229,255,0.06)] rounded-2xl">
                    <AlertCircle className="w-10 h-10 text-text-muted mx-auto mb-3" />
                    <p className="text-text-muted text-sm">
                      {!supabase
                        ? 'Booking lookup requires a database connection.'
                        : 'No bookings found for this email.'
                      }
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <p className="text-[0.4rem] tracking-[0.15em] uppercase text-text-muted">
                      {bookings.length} {bookings.length === 1 ? 'booking' : 'bookings'} found
                    </p>
                    {bookings.map((b, i) => {
                      const status = (b.status || 'pending') as BookingStatus
                      const StatusIcon = STATUS_CONFIG[status].icon
                      return (
                        <motion.div
                          key={b.id || i}
                          initial={{ opacity: 0, y: 12 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.4, delay: i * 0.05, ease: EASE }}
                          className="rounded-xl border border-[rgba(0,229,255,0.08)] bg-surface-card/30 p-5 hover:border-cyan-400/15 transition-all duration-300"
                        >
                          <div className="flex items-start justify-between gap-4">
                            <div className="flex-1 min-w-0">
                              <h3 className="text-base font-bold font-display text-white">{b.event_type || 'Event Booking'}</h3>
                              <div className="mt-2 space-y-1.5">
                                <span className="flex items-center gap-2 text-xs text-text-muted">
                                  <Calendar className="w-3 h-3 shrink-0" />
                                  {new Date(b.created_at).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                                </span>
                                {b.plan_name && (
                                  <span className="flex items-center gap-2 text-xs text-text-muted">
                                    <MapPin className="w-3 h-3 shrink-0" />
                                    {b.plan_name}
                                  </span>
                                )}
                                <span className="flex items-center gap-2 text-xs text-text-muted">
                                  <Mail className="w-3 h-3 shrink-0" />
                                  {b.email}
                                </span>
                              </div>
                            </div>
                            <span className={`shrink-0 inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-[0.35rem] tracking-[0.15em] uppercase font-medium ${STATUS_CONFIG[status].color}`}>
                              <StatusIcon className="w-3 h-3" />
                              {STATUS_CONFIG[status].label}
                            </span>
                          </div>
                        </motion.div>
                      )
                    })}
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  )
}
