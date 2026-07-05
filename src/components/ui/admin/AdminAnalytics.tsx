import { useMemo, useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { useAdmin } from '@/lib/admin-store'
import { fetchSubscribers } from '@/lib/db'
import { BarChart3, Users, Music, Calendar, Mail, TrendingUp, DollarSign } from 'lucide-react'

const EASE = [0.25, 1, 0.5, 1]

function StatCard({ icon: Icon, label, value, sub, color }: { icon: any; label: string; value: string | number; sub?: string; color: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-xl border border-cyan-400/10 bg-surface-card/40 p-5 hover:border-cyan-400/20 transition-all duration-300"
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-[0.4rem] tracking-[0.2em] uppercase text-text-muted mb-1">{label}</p>
          <p className={`text-2xl font-bold font-display ${color}`}>{value}</p>
          {sub && <p className="text-[0.35rem] text-text-muted mt-1">{sub}</p>}
        </div>
        <Icon className={`w-5 h-5 ${color} opacity-60`} />
      </div>
    </motion.div>
  )
}

function SimpleBarChart({ data, height = 120 }: { data: { label: string; value: number; color?: string }[]; height?: number }) {
  const max = Math.max(...data.map(d => d.value), 1)
  const w = 100 / data.length
  return (
    <div className="flex items-end gap-1" style={{ height }}>
      {data.map((d, i) => (
        <div key={i} className="flex-1 flex flex-col items-center gap-1 group">
          <span className="text-[0.3rem] text-text-muted opacity-0 group-hover:opacity-100 transition-opacity">{d.value}</span>
          <div
            className="w-full rounded-t-sm transition-all duration-500 group-hover:opacity-80"
            style={{
              height: `${(d.value / max) * 100}%`,
              background: d.color || 'linear-gradient(to top, rgba(0,229,255,0.3), rgba(0,229,255,0.6))',
              minHeight: d.value > 0 ? 4 : 0,
            }}
          />
          <span className="text-[0.3rem] text-text-muted truncate w-full text-center">{d.label}</span>
        </div>
      ))}
    </div>
  )
}

export default function AdminAnalytics() {
  const { state, getStats } = useAdmin()
  const stats = useMemo(() => getStats(), [getStats])

  // Booking trends by month
  const bookingTrends = useMemo(() => {
    const months: Record<string, number> = {}
    state.bookings.forEach(b => {
      const m = b.createdAt ? new Date(b.createdAt).toLocaleDateString('en-US', { month: 'short' }) : 'N/A'
      months[m] = (months[m] || 0) + 1
    })
    return Object.entries(months).map(([label, value]) => ({ label, value }))
  }, [state.bookings])

  // Event popularity
  const eventPopularity = useMemo(() => {
    const events: Record<string, number> = {}
    state.events.forEach(e => { events[e.title] = 0 })
    state.bookings.forEach(b => { if (events[b.event] !== undefined) events[b.event]++ })
    return Object.entries(events).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([label, value]) => ({ label: label.length > 15 ? label.slice(0, 15) + '...' : label, value }))
  }, [state.events, state.bookings])

  // Revenue by month
  const revenueByMonth = useMemo(() => {
    const months: Record<string, number> = {}
    state.bookings.forEach(b => {
      const m = b.createdAt ? new Date(b.createdAt).toLocaleDateString('en-US', { month: 'short' }) : 'N/A'
      months[m] = (months[m] || 0) + b.amount
    })
    return Object.entries(months).map(([label, value]) => ({ label, value }))
  }, [state.bookings])

  const [subscriberCount, setSubscriberCount] = useState(0)

  useEffect(() => {
    fetchSubscribers().then(s => setSubscriberCount(s.length)).catch(() => {})
  }, [])

  const cards = [
    { icon: Calendar, label: 'Events', value: stats.totalEvents, sub: `${stats.totalEvents} total`, color: 'text-cyan-400' },
    { icon: Music, label: 'Music Releases', value: stats.totalMusicAlbums, sub: `${stats.totalTracks} tracks`, color: 'text-emerald-400' },
    { icon: Users, label: 'Bookings', value: stats.totalBookings, sub: `${stats.pendingBookings} pending · ${stats.confirmedBookings} confirmed`, color: 'text-purple-400' },
    { icon: DollarSign, label: 'Revenue (est.)', value: `$${state.bookings.reduce((s, b) => s + b.amount, 0).toLocaleString()}`, color: 'text-yellow-400' },
    { icon: BarChart3, label: 'Blog Posts', value: stats.totalBlogPosts, sub: `${stats.publishedBlogPosts} published`, color: 'text-blue-400' },
    { icon: Users, label: 'RSVPs', value: stats.totalRsvps, color: 'text-pink-400' },
    { icon: Mail, label: 'Subscribers', value: subscriberCount, color: 'text-orange-400' },
    { icon: TrendingUp, label: 'Campaigns', value: stats.totalNewsletterCampaigns, color: 'text-rose-400' },
  ]

  return (
    <div>
      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-8">
        {cards.map((card, i) => (
          <motion.div
            key={card.label}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: i * 0.05, ease: EASE }}
          >
            <StatCard {...card} />
          </motion.div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Booking Trends */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="rounded-2xl border border-cyan-400/10 bg-surface-card/40 p-6"
        >
          <h3 className="text-xs font-bold font-display text-white mb-1">Booking Trends</h3>
          <p className="text-[0.35rem] text-text-muted mb-4">Bookings per month</p>
          {bookingTrends.length > 0 ? (
            <SimpleBarChart data={bookingTrends} height={140} />
          ) : (
            <p className="text-text-muted text-sm text-center py-8">No booking data yet</p>
          )}
        </motion.div>

        {/* Event Popularity */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.25 }}
          className="rounded-2xl border border-cyan-400/10 bg-surface-card/40 p-6"
        >
          <h3 className="text-xs font-bold font-display text-white mb-1">Event Popularity</h3>
          <p className="text-[0.35rem] text-text-muted mb-4">Most booked events</p>
          {eventPopularity.length > 0 ? (
            <SimpleBarChart data={eventPopularity} height={140} />
          ) : (
            <p className="text-text-muted text-sm text-center py-8">No event data yet</p>
          )}
        </motion.div>

        {/* Revenue */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="rounded-2xl border border-cyan-400/10 bg-surface-card/40 p-6"
        >
          <h3 className="text-xs font-bold font-display text-white mb-1">Revenue</h3>
          <p className="text-[0.35rem] text-text-muted mb-4">Estimated revenue per month</p>
          {revenueByMonth.length > 0 ? (
            <SimpleBarChart
              data={revenueByMonth.map(d => ({ ...d, color: 'linear-gradient(to top, rgba(250,204,21,0.3), rgba(250,204,21,0.6))' }))}
              height={140}
            />
          ) : (
            <p className="text-text-muted text-sm text-center py-8">No revenue data yet</p>
          )}
        </motion.div>

        {/* Quick summary */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.35 }}
          className="rounded-2xl border border-cyan-400/10 bg-surface-card/40 p-6"
        >
          <h3 className="text-xs font-bold font-display text-white mb-4">Content Summary</h3>
          <div className="space-y-3">
            {[
              { label: 'Gallery Albums', value: stats.totalAlbums, icon: '🖼️' },
              { label: 'Media Items', value: stats.totalMedia, icon: '📸' },
              { label: 'Testimonials', value: stats.totalTestimonials, icon: '⭐' },
              { label: 'Published Posts', value: stats.publishedBlogPosts, icon: '📝' },
              { label: 'Active Subscribers', value: subscriberCount, icon: '📧' },
              { label: 'Total RSVPs', value: stats.totalRsvps, icon: '🎟️' },
            ].map((item, i) => (
              <div key={i} className="flex items-center justify-between py-1.5 border-b border-cyan-400/5 last:border-0">
                <span className="text-sm text-text-secondary flex items-center gap-2">
                  <span>{item.icon}</span> {item.label}
                </span>
                <span className="text-sm font-semibold text-white">{item.value}</span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  )
}
