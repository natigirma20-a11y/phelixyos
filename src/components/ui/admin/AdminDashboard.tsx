import { motion } from 'framer-motion'
import { Calendar, Image, Music, Users, TrendingUp, Clock, CheckCircle, AlertCircle } from 'lucide-react'
import { useAdmin } from '@/lib/admin-store'
import { Card, CardContent, CardHeader } from '@/components/ui/card'

const EASE = [0.25, 1, 0.5, 1]

export default function AdminDashboard() {
  const { state, getStats } = useAdmin()
  const stats = getStats()

  const statCards = [
    { icon: Calendar, label: 'Events', value: stats.totalEvents, color: 'text-cyan-400', bg: 'bg-cyan-400/10' },
    { icon: Image, label: 'Gallery Albums', value: stats.totalAlbums, sub: `${stats.totalMedia} media`, color: 'text-blue-400', bg: 'bg-blue-400/10' },
    { icon: Music, label: 'Music Albums', value: stats.totalMusicAlbums, sub: `${stats.totalTracks} tracks`, color: 'text-purple-400', bg: 'bg-purple-400/10' },
    { icon: Users, label: 'Total Bookings', value: stats.totalBookings, color: 'text-green-400', bg: 'bg-green-400/10' },
    { icon: CheckCircle, label: 'Confirmed', value: stats.confirmedBookings, color: 'text-emerald-400', bg: 'bg-emerald-400/10' },
    { icon: AlertCircle, label: 'Pending', value: stats.pendingBookings, color: 'text-yellow-400', bg: 'bg-yellow-400/10' },
  ]

  return (
    <div className="space-y-8">
      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {statCards.map((s, i) => (
          <motion.div
            key={s.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: i * 0.06, ease: EASE }}
          >
            <Card className="p-4 border-[rgba(0,229,255,0.06)] hover:border-cyan-400/20 transition-all duration-300">
              <div className={`w-10 h-10 rounded-lg ${s.bg} flex items-center justify-center mb-3`}>
                <s.icon className={`w-5 h-5 ${s.color}`} />
              </div>
              <div className="text-2xl font-bold font-display text-white">{s.value}</div>
              <div className="text-[0.5rem] tracking-[0.2em] uppercase text-text-muted mt-1">{s.label}</div>
              {s.sub && <div className="text-[0.45rem] text-text-muted mt-0.5">{s.sub}</div>}
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Recent Bookings */}
      <Card className="border-[rgba(0,229,255,0.06)]">
        <CardHeader className="flex flex-row items-center justify-between p-5 pb-3">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-cyan-400" />
            <h3 className="text-sm font-bold font-display text-white">Recent Bookings</h3>
          </div>
          <span className="text-[0.45rem] tracking-[0.2em] uppercase text-text-muted">
            {state.bookings.length} total
          </span>
        </CardHeader>
        <CardContent className="p-5 pt-2">
          {state.bookings.length === 0 ? (
            <p className="text-center py-8 text-text-muted text-sm">No bookings yet</p>
          ) : (
            <div className="space-y-2">
              {state.bookings.slice(0, 5).map((b) => (
                <div key={b.id} className="flex items-center gap-3 p-3 rounded-lg bg-surface/30 border border-[rgba(0,229,255,0.04)]">
                  <div className="w-8 h-8 rounded-full bg-cyan-400/10 flex items-center justify-center">
                    <Users className="w-4 h-4 text-cyan-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-white truncate">{b.name}</p>
                    <p className="text-[0.5rem] text-text-muted truncate">{b.event} · ${b.amount}</p>
                  </div>
                  <span className={`px-2 py-0.5 rounded text-[0.45rem] font-medium uppercase tracking-wider ${
                    b.status === 'Confirmed' ? 'bg-green-500/20 text-green-400'
                    : b.status === 'Pending' ? 'bg-yellow-500/20 text-yellow-400'
                    : 'bg-red-500/20 text-red-400'
                  }`}>
                    {b.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Quick Stats Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Upcoming Events', value: state.events.filter(e => e.tickets !== 'Sold Out').length, total: state.events.length },
          { label: 'Total Tracks', value: stats.totalTracks, total: stats.totalTracks },
          { label: 'Gallery Media', value: stats.totalMedia, total: stats.totalMedia },
          { label: 'Music Releases', value: stats.totalMusicAlbums, total: stats.totalMusicAlbums },
        ].map((item, i) => (
          <motion.div
            key={item.label}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 + i * 0.05 }}
            className="text-center p-4 rounded-lg bg-surface/20 border border-[rgba(0,229,255,0.04)]"
          >
            <div className="text-lg font-bold text-cyan-400 font-display">{item.value}</div>
            <div className="text-[0.45rem] tracking-[0.2em] uppercase text-text-muted mt-1">{item.label}</div>
          </motion.div>
        ))}
      </div>
    </div>
  )
}
