import { useState } from 'react'
import { Helmet } from 'react-helmet-async'
import { motion, AnimatePresence } from 'framer-motion'
import { Link } from 'react-router-dom'
import { Calendar, MapPin, Clock, Users, X, CheckCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { createEventRsvp } from '@/lib/db'
import { SkeletonCard } from '@/components/ui/skeleton-card'
import { useSupabaseData } from '@/lib/use-supabase-data'

const EASE = [0.25, 1, 0.5, 1]

const FALLBACK_EVENTS = [
  {
    date: 'JUN 28',
    fullDate: 'June 28, 2025',
    title: 'Zuret Summer Sessions',
    venue: 'Zuret Lounge, Addis Ababa',
    time: '10:00 PM - 4:00 AM',
    genre: 'Ethio-House / Afro-Tech',
    tickets: 'Available',
    image: '/assets/images/gallery/zuret/3641749148688144925_3641749133034860852.jpg',
    featured: true,
  },
  {
    date: 'JUL 12',
    fullDate: 'July 12, 2025',
    title: 'Underground Frequencies',
    venue: 'District 13, Addis Ababa',
    time: '11:00 PM - 5:00 AM',
    genre: 'Deep House / Minimal',
    tickets: 'Limited',
    image: '/assets/images/gallery/live performance/3472895352940632310_3472895340206676035.jpg',
  },
  {
    date: 'AUG 5',
    fullDate: 'August 5, 2025',
    title: 'Ethiopian Music Festival',
    venue: 'Millennium Hall, Addis Ababa',
    time: '6:00 PM - 12:00 AM',
    genre: 'Ethio-House / World Music',
    tickets: 'Available',
    image: '/assets/images/gallery/3474161247725883589.jpg',
    featured: true,
  },
  {
    date: 'AUG 19',
    fullDate: 'August 19, 2025',
    title: 'Sunday Jam Session',
    venue: 'The Jazz Lounge, Addis Ababa',
    time: '4:00 PM - 10:00 PM',
    genre: 'Live Jazz / Electronic Fusion',
    tickets: 'Available',
    image: '/assets/images/gallery/sunday jam/3775223328769100599_3775223319558358263.jpg',
  },
  {
    date: 'SEP 3',
    fullDate: 'September 3, 2025',
    title: 'Berlin Connect',
    venue: '://about blank, Berlin',
    time: '11:00 PM - 6:00 AM',
    genre: 'Ethio-House / Techno',
    tickets: 'Sold Out',
    image: '/assets/images/gallery/studio/3073639290335428172.mp4',
    soldOut: true,
  },
  {
    date: 'SEP 17',
    fullDate: 'September 17, 2025',
    title: 'Studio Showcase',
    venue: 'Kazanchis Creative Hub, Addis',
    time: '7:00 PM - 12:00 AM',
    genre: 'New Material / Exclusive',
    tickets: 'Available',
    image: '/assets/images/gallery/3648384432541751432_3648384421460314113.jpg',
  },
]

export default function EventsPage() {
  const { data: events, loading } = useSupabaseData('events', {
    fallback: FALLBACK_EVENTS,
    deps: [],
  })
  const [filter, setFilter] = useState<'all' | 'available' | 'limited' | 'sold-out'>('all')
  const [rsvpEvent, setRsvpEvent] = useState<typeof FALLBACK_EVENTS[0] | null>(null)
  const [rsvpForm, setRsvpForm] = useState({ name: '', email: '', phone: '', guests: '1' })
  const [rsvpSent, setRsvpSent] = useState(false)
  const [rsvpError, setRsvpError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  if (loading) {
    return (
      <div className="relative bg-[#0a192f] min-h-screen pt-32 pb-20">
        <div className="max-w-7xl mx-auto px-6 md:px-10">
          <div className="space-y-6">
            <SkeletonCard className="h-72" />
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
              {Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)}
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="relative bg-[#0a192f] min-h-screen pt-24 pb-20">
      <Helmet>
        <title>Events — Phelixyos | Live Dates &amp; Tickets</title>
        <meta name="description" content="Catch Phelixyos live. Every set is a journey through sound — from underground clubs to festival stages." />
        <meta property="og:title" content="Events — Phelixyos | Live Dates" />
        <meta property="og:description" content="Catch Phelixyos live. Every set is a journey through sound." />
      </Helmet>
      {/* Ambient glow */}
      <div className="fixed top-1/3 right-0 w-[500px] h-[500px] bg-cyan-400/4 rounded-full blur-[120px] pointer-events-none" />
      <div className="fixed bottom-1/3 left-0 w-[400px] h-[400px] bg-blue-400/4 rounded-full blur-[100px] pointer-events-none" />

      <div className="relative z-10 max-w-7xl mx-auto px-6 md:px-10">
        {/* Header with animated energy */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: EASE }}
          className="mb-16"
        >
          <motion.span
            className="text-[0.6rem] tracking-[0.25em] uppercase text-cyan-400 font-medium block mb-2"
          >
            [ Live Dates ]
          </motion.span>
          <h1 className="text-4xl md:text-7xl font-bold font-display tracking-tight">
            Where the <span className="text-cyan-400">Bass</span> Drops
          </h1>
          <p className="mt-4 text-text-secondary max-w-xl text-sm md:text-base font-light">
            Catch Phelixyos live. Every set is a journey through sound — from underground
            clubs to festival stages.
          </p>
        </motion.div>

        {/* Featured/Next Event */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.15, ease: EASE }}
          className="relative mb-16 rounded-2xl overflow-hidden border border-cyan-400/20 group"
        >
          <div className="absolute inset-0">
            <img
              src={events[0].image}
              alt={events[0].title}
              loading="lazy"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#0a192f] via-[#0a192f]/70 to-transparent" />
          </div>

          <div className="relative z-10 p-6 md:p-12 flex flex-col md:flex-row md:items-end md:justify-between gap-4 md:gap-6">
            <div>
              <div className="flex items-center gap-3 mb-4">
                <span className="px-3 py-1 rounded-full bg-cyan-400/20 border border-cyan-400/30 text-[0.5rem] tracking-[0.2em] uppercase text-cyan-400 font-medium">
                  Next Event
                </span>
                <span className="text-[0.5rem] tracking-[0.2em] uppercase text-text-muted font-mono">
                  {events[0].date}
                </span>
              </div>
              <h2 className="text-3xl md:text-5xl font-bold font-display text-white mb-2">
                {events[0].title}
              </h2>
              <div className="flex flex-wrap items-center gap-4 mt-4 text-text-secondary text-sm">
                <span className="flex items-center gap-1.5">
                  <MapPin size={14} className="text-cyan-400" /> {events[0].venue}
                </span>
                <span className="flex items-center gap-1.5">
                  <Clock size={14} className="text-cyan-400" /> {events[0].time}
                </span>
              </div>
            </div>
            <Link
              to="/booking"
              className="shrink-0 inline-flex items-center gap-2 px-7 py-3 rounded-full
                bg-cyan-400 text-[#0a192f] font-semibold
                text-xs tracking-[0.2em] uppercase no-underline
                hover:shadow-[0_0_40px_rgba(0,229,255,0.3)]
                transition-all duration-500"
            >
              Get Tickets
            </Link>
          </div>
        </motion.div>

        {/* Filter tabs */}
        <div className="flex flex-wrap items-center gap-2 mb-8">
          {(['all', 'available', 'limited', 'sold-out'] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-1.5 rounded-full text-[0.45rem] tracking-[0.2em] uppercase font-medium transition-all duration-300 ${
                filter === f
                  ? 'bg-cyan-400/15 border border-cyan-400/40 text-cyan-400'
                  : 'border border-[rgba(0,229,255,0.08)] text-text-muted hover:border-cyan-400/20 hover:text-cyan-400/70'
              }`}
            >
              {f === 'all' ? 'All Events' : f === 'sold-out' ? 'Sold Out' : f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>

        {/* Events Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
          {events.slice(1)
            .filter((event) => {
              if (filter === 'all') return true
              if (filter === 'available') return !event.soldOut && event.tickets === 'Available'
              if (filter === 'limited') return event.tickets === 'Limited'
              if (filter === 'sold-out') return event.soldOut || event.tickets === 'Sold Out'
              return true
            })
            .map((event, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{ duration: 0.5, delay: i * 0.08, ease: EASE }}
              className={`group relative rounded-xl overflow-hidden border transition-all duration-500
                ${event.soldOut
                  ? 'border-[rgba(229,0,0,0.15)] opacity-70'
                  : event.featured
                    ? 'border-cyan-400/30 hover:border-cyan-400/50'
                    : 'border-[rgba(0,229,255,0.06)] hover:border-[rgba(0,229,255,0.2)]'
                }`}
            >
              {/* Image */}
              <div className="aspect-[16/9] overflow-hidden">
                <img
                  src={event.image}
                  alt={event.title}
                  loading="lazy"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-[cubic-bezier(0.25,1,0.5,1)]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0a192f] via-[#0a192f]/40 to-transparent" />
              </div>

              {/* Date badge */}
              <div className="absolute top-4 left-4 bg-[#0a192f]/80 backdrop-blur-sm border border-cyan-400/20 rounded-lg px-3 py-1.5 text-center">
                <div className="text-xs font-bold text-cyan-400 font-display">{event.date.split(' ')[0]}</div>
                <div className="text-[0.45rem] tracking-wider text-text-muted uppercase">{event.date.split(' ')[1]}</div>
              </div>

              {/* Sold out badge */}
              {event.soldOut && (
                <div className="absolute top-4 right-4 bg-red-500/20 backdrop-blur-sm border border-red-500/30 rounded-full px-3 py-1">
                  <span className="text-[0.5rem] tracking-[0.2em] uppercase text-red-400 font-medium">Sold Out</span>
                </div>
              )}

              {/* Content */}
              <div className="relative z-10 p-5">
                <h3 className="text-lg font-bold font-display text-white group-hover:text-cyan-400 transition-colors duration-300">
                  {event.title}
                </h3>
                <p className="text-text-muted text-xs mt-1 flex items-center gap-1.5">
                  <MapPin size={12} className="shrink-0" /> {event.venue}
                </p>
                <div className="flex items-center justify-between mt-4 pt-4 border-t border-[rgba(0,229,255,0.06)]">
                  <span className="text-[0.5rem] tracking-[0.15em] uppercase text-text-muted">
                    {event.genre}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => { setRsvpForm({ name: '', email: '', phone: '', guests: '1' }); setRsvpSent(false); setRsvpError(''); setRsvpEvent(event) }}
                      className="text-[0.35rem] tracking-[0.15em] uppercase text-cyan-400/60 hover:text-cyan-400 transition-colors"
                    >
                      RSVP
                    </button>
                    <span className={`text-[0.5rem] tracking-[0.2em] uppercase font-medium
                      ${event.tickets === 'Available' ? 'text-green-400' : event.tickets === 'Limited' ? 'text-yellow-400' : 'text-red-400'}`}>
                      {event.tickets}
                    </span>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* RSVP Modal */}
      <AnimatePresence>
        {rsvpEvent && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[2000] flex items-center justify-center p-6 bg-black/60 backdrop-blur-sm"
            onClick={() => setRsvpEvent(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ duration: 0.3, ease: EASE }}
              onClick={e => e.stopPropagation()}
              className="w-full max-w-md rounded-2xl border border-cyan-400/10 bg-[#0a192f] p-6 shadow-2xl"
            >
              {rsvpSent ? (
                <div className="text-center py-6">
                  <CheckCircle className="w-12 h-12 text-green-400 mx-auto mb-4" />
                  <h3 className="text-lg font-bold font-display text-white mb-1">You're In!</h3>
                  <p className="text-sm text-text-secondary">See you at {rsvpEvent.title}.</p>
                  <button
                    onClick={() => { setRsvpEvent(null); setRsvpSent(false) }}
                    className="mt-4 text-[0.4rem] tracking-[0.2em] uppercase text-cyan-400 hover:text-cyan-300 transition-colors"
                  >
                    Close
                  </button>
                </div>
              ) : (
                <>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-sm font-bold font-display text-white">RSVP</h3>
                    <button onClick={() => setRsvpEvent(null)} className="text-white/30 hover:text-white transition-colors">
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                  <p className="text-xs text-text-secondary mb-4">
                    Let us know you're coming to <span className="text-cyan-400">{rsvpEvent.title}</span>
                  </p>
                  <div className="space-y-3">
                    <Input
                      placeholder="Your Name *"
                      value={rsvpForm.name}
                      onChange={e => setRsvpForm({...rsvpForm, name: e.target.value})}
                    />
                    <Input
                      type="email"
                      placeholder="Your Email *"
                      value={rsvpForm.email}
                      onChange={e => setRsvpForm({...rsvpForm, email: e.target.value})}
                    />
                    <Input
                      placeholder="Phone (optional)"
                      value={rsvpForm.phone}
                      onChange={e => setRsvpForm({...rsvpForm, phone: e.target.value})}
                    />
                    <div>
                      <label className="text-[0.3rem] tracking-[0.15em] uppercase text-text-muted block mb-1">Guests</label>
                      <select
                        value={rsvpForm.guests}
                        onChange={e => setRsvpForm({...rsvpForm, guests: e.target.value})}
                        className="w-full bg-[#0a192f]/80 border border-cyan-400/10 rounded-lg px-4 py-2.5 text-sm text-white/80 focus:outline-none focus:border-cyan-400/30"
                      >
                        {[1,2,3,4,5,6,7,8,9,10].map(n => (
                          <option key={n} value={n}>{n} {n === 1 ? 'Guest' : 'Guests'}</option>
                        ))}
                      </select>
                    </div>
                    {rsvpError && <p className="text-[0.35rem] text-red-400">{rsvpError}</p>}
                    <Button
                      variant="default"
                      size="sm"
                      disabled={submitting || !rsvpForm.name || !rsvpForm.email}
                      className="w-full flex items-center justify-center gap-2"
                      onClick={async () => {
                        if (!rsvpForm.name || !rsvpForm.email || !rsvpEvent) return
                        setSubmitting(true)
                        setRsvpError('')
                        try {
                          await createEventRsvp({
                            event_id: `event-${events.indexOf(rsvpEvent)}`,
                            event_title: rsvpEvent.title,
                            name: rsvpForm.name,
                            email: rsvpForm.email,
                            phone: rsvpForm.phone || undefined,
                            guests: parseInt(rsvpForm.guests),
                          })
                          setRsvpSent(true)
                        } catch (err: any) {
                          setRsvpError(err?.message || 'Failed to RSVP. Try again.')
                        }
                        setSubmitting(false)
                      }}
                    >
                      {submitting ? 'Sending...' : 'Confirm RSVP'}
                    </Button>
                  </div>
                </>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
