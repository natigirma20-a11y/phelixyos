import { useState } from 'react'
import { motion } from 'framer-motion'
import { Users, Check, X, Mail, Phone, MapPin, MessageSquare, Eye, Trash2, Filter } from 'lucide-react'
import { useAdmin, type Booking } from '@/lib/admin-store'
import { useBookingSync } from '@/lib/supabase-sync'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'

const EASE = [0.25, 1, 0.5, 1]

export default function AdminBookings() {
  const { state } = useAdmin()
  const { updateBookingStatus, removeBooking } = useBookingSync()
  const [filter, setFilter] = useState<'All' | 'Pending' | 'Confirmed' | 'Cancelled'>('All')
  const [expandedId, setExpandedId] = useState<string | null>(null)

  const filtered = filter === 'All'
    ? state.bookings
    : state.bookings.filter(b => b.status === filter)

  const handleUpdateStatus = (id: string, status: Booking['status']) => {
    updateBookingStatus(id, status)
  }

  const handleDeleteBooking = (id: string) => {
    if (window.confirm('Delete this booking?')) {
      removeBooking(id)
    }
  }

  const counts = {
    All: state.bookings.length,
    Pending: state.bookings.filter(b => b.status === 'Pending').length,
    Confirmed: state.bookings.filter(b => b.status === 'Confirmed').length,
    Cancelled: state.bookings.filter(b => b.status === 'Cancelled').length,
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold font-display text-white">Bookings</h2>
          <p className="text-text-muted text-xs mt-1">{counts.Confirmed} confirmed · {counts.Pending} pending · {counts.All} total</p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex gap-2 flex-wrap">
        {(['All', 'Pending', 'Confirmed', 'Cancelled'] as const).map(f => (
          <button key={f} onClick={() => setFilter(f)}
            className={`px-3 py-1.5 rounded-lg text-[0.5rem] tracking-[0.15em] uppercase font-medium transition-all duration-300 border ${
              filter === f
                ? 'bg-cyan-400/10 border-cyan-400/30 text-cyan-400'
                : 'border-[rgba(0,229,255,0.06)] text-text-muted hover:border-cyan-400/20 hover:text-text-primary'
            }`}
          >
            {f} ({counts[f]})
          </button>
        ))}
      </div>

      {/* List */}
      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="text-center py-12 text-text-muted">
            <Users className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p className="text-sm">No bookings match this filter.</p>
          </div>
        ) : (
          filtered.map((booking, i) => (
            <motion.div key={booking.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}>
              <Card className={`border-[rgba(0,229,255,0.06)] transition-all duration-300 ${
                booking.status === 'Pending' ? 'border-yellow-500/20' :
                booking.status === 'Confirmed' ? 'border-green-500/20' : ''
              }`}>
                <div className="p-4">
                  <div className="flex items-center gap-4">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
                      booking.status === 'Confirmed' ? 'bg-green-500/10' :
                      booking.status === 'Pending' ? 'bg-yellow-500/10' : 'bg-red-500/10'
                    }`}>
                      <Users className={`w-5 h-5 ${
                        booking.status === 'Confirmed' ? 'text-green-400' :
                        booking.status === 'Pending' ? 'text-yellow-400' : 'text-red-400'
                      }`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <h4 className="text-sm font-bold font-display text-white">{booking.name}</h4>
                        <span className={`px-1.5 py-0.5 rounded text-[0.35rem] font-medium uppercase tracking-wider ${
                          booking.status === 'Confirmed' ? 'bg-green-500/15 text-green-400' :
                          booking.status === 'Pending' ? 'bg-yellow-500/15 text-yellow-400' :
                          'bg-red-500/15 text-red-400'
                        }`}>{booking.status}</span>
                      </div>
                      <p className="text-xs text-text-secondary">{booking.event} · ${booking.amount}</p>
                    </div>
                    <div className="flex items-center gap-1">
                      {booking.status === 'Pending' && (
                        <>
                          <button onClick={() => handleUpdateStatus(booking.id, 'Confirmed')}
                            className="p-2 rounded-lg bg-green-500/10 text-green-400 hover:bg-green-500/20 transition-colors"
                            title="Confirm">
                            <Check className="w-4 h-4" />
                          </button>
                          <button onClick={() => handleUpdateStatus(booking.id, 'Cancelled')}
                            className="p-2 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-colors"
                            title="Cancel">
                            <X className="w-4 h-4" />
                          </button>
                        </>
                      )}
                      <button onClick={() => setExpandedId(expandedId === booking.id ? null : booking.id)}
                        className="p-2 rounded-lg bg-cyan-400/10 text-cyan-400 hover:bg-cyan-400/20 transition-colors">
                        <Eye className="w-4 h-4" />
                      </button>
                      <button onClick={() => handleDeleteBooking(booking.id)}
                        className="p-2 rounded-lg bg-red-500/5 text-text-muted hover:text-red-400 hover:bg-red-500/10 transition-colors">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Expanded details */}
                  {expandedId === booking.id && (
                    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}
                      className="mt-4 pt-4 border-t border-[rgba(0,229,255,0.06)]">
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-3 text-xs">
                        <div><span className="text-text-muted block text-[0.45rem] uppercase tracking-wider">Email</span><span className="text-text-secondary">{booking.email}</span></div>
                        <div><span className="text-text-muted block text-[0.45rem] uppercase tracking-wider">Phone</span><span className="text-text-secondary">{booking.phone}</span></div>
                        <div><span className="text-text-muted block text-[0.45rem] uppercase tracking-wider">Sections</span><span className="text-text-secondary">{booking.sections.join(', ')}</span></div>
                        <div><span className="text-text-muted block text-[0.45rem] uppercase tracking-wider">Booked On</span><span className="text-text-secondary">{booking.createdAt}</span></div>
                        <div><span className="text-text-muted block text-[0.45rem] uppercase tracking-wider">Amount</span><span className="text-cyan-400 font-bold">${booking.amount}</span></div>
                      </div>
                      {booking.message && (
                        <div className="mt-3 p-3 rounded-lg bg-surface/30 border border-[rgba(0,229,255,0.04)]">
                          <span className="text-text-muted text-[0.45rem] uppercase tracking-wider block mb-1">Message</span>
                          <p className="text-xs text-text-secondary">{booking.message}</p>
                        </div>
                      )}
                    </motion.div>
                  )}
                </div>
              </Card>
            </motion.div>
          ))
        )}
      </div>
    </div>
  )
}
