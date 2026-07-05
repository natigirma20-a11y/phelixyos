import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, Edit, Trash2, Image, Star, StarOff, MapPin, Clock } from 'lucide-react'
import { useAdmin, generateId, type Event, type SeatSection } from '@/lib/admin-store'
import { useEventSync } from '@/lib/supabase-sync'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import AdminSeatEditor from './AdminSeatEditor'

const EASE = [0.25, 1, 0.5, 1]

const EVENT_DEFAULTS = {
  title: '', date: '', fullDate: '', time: '', venue: '', genre: '',
  tickets: 'Available' as 'Available' | 'Limited' | 'Sold Out', image: '', featured: false, description: '',
}

type EventForm = typeof EVENT_DEFAULTS

export default function AdminEvents() {
  const { state } = useAdmin()
  const { addEvent, updateEvent, removeEvent } = useEventSync()
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState<EventForm>(EVENT_DEFAULTS)
  const [sections, setSections] = useState<SeatSection[]>([])
  const [loading, setLoading] = useState(false)

  const openNew = () => {
    setForm(EVENT_DEFAULTS)
    const defaultSections = [
      { id: 'vip', name: 'VIP Lounge', price: 150, color: 'from-yellow-500/30 to-yellow-600/20', seats: 12, available: 5, rows: 2, cols: 6 },
      { id: 'front', name: 'Front Row', price: 100, color: 'from-cyan-400/30 to-cyan-500/20', seats: 20, available: 12, rows: 4, cols: 5 },
      { id: 'main', name: 'Main Floor', price: 60, color: 'from-blue-400/20 to-blue-500/15', seats: 50, available: 35, rows: 5, cols: 10 },
      { id: 'balcony', name: 'Balcony', price: 80, color: 'from-purple-400/20 to-purple-500/15', seats: 16, available: 8, rows: 2, cols: 8 },
      { id: 'back', name: 'General', price: 40, color: 'from-green-400/15 to-green-500/10', seats: 40, available: 28, rows: 4, cols: 10 },
    ]
    setSections(defaultSections)
    setEditingId(null)
    setShowForm(true)
  }

  const openEdit = (event: Event) => {
    setForm({
      title: event.title, date: event.date, fullDate: event.fullDate, time: event.time,
      venue: event.venue, genre: event.genre, tickets: event.tickets,
      image: event.image, featured: event.featured, description: event.description || '',
    })
    setSections(event.sections.map(s => ({ ...s })))
    setEditingId(event.id)
    setShowForm(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    if (editingId) {
      await updateEvent({ id: editingId, ...form, sections } as Event)
    } else {
      await addEvent({ id: generateId(), ...form, sections } as Event)
    }
    setLoading(false)
    setShowForm(false)
    setForm(EVENT_DEFAULTS)
  }

  const handleDeleteEvent = (id: string) => {
    if (window.confirm('Delete this event?')) {
      removeEvent(id)
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold font-display text-white">Events Management</h2>
          <p className="text-text-muted text-xs mt-1">{state.events.length} events</p>
        </div>
        <Button onClick={openNew} size="sm">
          <Plus className="w-4 h-4 mr-1" /> New Event
        </Button>
      </div>

      {/* Form */}
      <AnimatePresence>
        {showForm && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
            <Card className="border-cyan-400/20">
              <CardContent className="p-5">
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Input label="Event Title" value={form.title} onChange={e => setForm({...form, title: e.target.value})} required />
                    <Input label="Venue" value={form.venue} onChange={e => setForm({...form, venue: e.target.value})} required />
                    <Input label="Date (e.g. JUN 28)" value={form.date} onChange={e => setForm({...form, date: e.target.value})} required />
                    <Input label="Full Date" value={form.fullDate} onChange={e => setForm({...form, fullDate: e.target.value})} required />
                    <Input label="Time" value={form.time} onChange={e => setForm({...form, time: e.target.value})} required />
                    <Input label="Genre" value={form.genre} onChange={e => setForm({...form, genre: e.target.value})} required />
                    <Input label="Image Path" value={form.image} onChange={e => setForm({...form, image: e.target.value})} />
                    <Input label="Description" value={form.description} onChange={e => setForm({...form, description: e.target.value})} />
                    <Select label="Ticket Status" value={form.tickets}
                      onChange={e => setForm({...form, tickets: e.target.value as any})}
                      options={[
                        { value: 'Available', label: 'Available' },
                        { value: 'Limited', label: 'Limited' },
                        { value: 'Sold Out', label: 'Sold Out' },
                      ]}
                    />
                    <div className="flex items-center gap-3 self-end pb-2">
                      <input type="checkbox" id="ev-featured" checked={form.featured}
                        onChange={e => setForm({...form, featured: e.target.checked})} className="h-4 w-4 accent-cyan-400" />
                      <label htmlFor="ev-featured" className="text-xs text-text-secondary">Featured Event</label>
                    </div>
                  </div>

                  {/* Seat Sections */}
                  <div className="pt-4 border-t border-[rgba(0,229,255,0.06)]">
                    <h4 className="text-xs font-bold font-display text-cyan-400 mb-3 tracking-[0.15em] uppercase">Seat Sections</h4>
                    <AdminSeatEditor sections={sections} onChange={setSections} />
                  </div>

                  <div className="flex items-center gap-3 pt-2">
                    <Button type="submit" disabled={loading}>
                      {loading ? 'Saving...' : editingId ? 'Update Event' : 'Create Event'}
                    </Button>
                    <Button type="button" variant="outline" onClick={() => setShowForm(false)}>Cancel</Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Events List */}
      <div className="space-y-3">
        {state.events.length === 0 ? (
          <div className="text-center py-12 text-text-muted">
            <CalendarIcon className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p className="text-sm">No events yet. Create your first one!</p>
          </div>
        ) : (
          state.events.map((event, i) => (
            <motion.div key={event.id}
              initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.03, ease: EASE }}
            >
              <Card className={`border-[rgba(0,229,255,0.06)] hover:border-cyan-400/20 transition-all duration-300 ${event.featured ? 'border-cyan-400/30' : ''}`}>
                <div className="p-4 flex items-center gap-4">
                  {/* Image thumb */}
                  <div className="w-16 h-16 rounded-lg overflow-hidden bg-surface shrink-0 border border-[rgba(0,229,255,0.06)]">
                    {event.image ? (
                      <img src={event.image} alt={event.title} className="w-full h-full object-cover"
                        onError={e => { (e.target as HTMLImageElement).style.display = 'none' }} />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center"><Image className="w-6 h-6 text-text-muted" /></div>
                    )}
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h4 className="text-sm font-bold font-display text-white truncate">{event.title}</h4>
                      {event.featured && <Star className="w-3 h-3 text-cyan-400 fill-cyan-400 shrink-0" />}
                    </div>
                    <p className="text-xs text-text-secondary flex items-center gap-1 mt-0.5">
                      <MapPin className="w-3 h-3 shrink-0" /> {event.venue}
                    </p>
                    <div className="flex items-center gap-3 mt-1.5">
                      <span className="text-[0.45rem] text-text-muted flex items-center gap-1">
                        <Clock className="w-3 h-3" /> {event.date}
                      </span>
                      <span className={`px-1.5 py-0.5 rounded text-[0.4rem] font-medium uppercase ${
                        event.tickets === 'Available' ? 'bg-green-500/15 text-green-400'
                        : event.tickets === 'Limited' ? 'bg-yellow-500/15 text-yellow-400'
                        : 'bg-red-500/15 text-red-400'
                      }`}>{event.tickets}</span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 shrink-0">
                    <Button variant="outline" size="sm" onClick={() => openEdit(event)}>
                      <Edit className="w-3.5 h-3.5" />
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => handleDeleteEvent(event.id)} className="hover:text-red-400">
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </div>
              </Card>
            </motion.div>
          ))
        )}
      </div>
    </div>
  )
}

function CalendarIcon({ className }: { className?: string }) {
  return <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><rect x="3" y="4" width="18" height="18" rx="2" /><path d="M16 2v4M8 2v4M3 10h18" /></svg>
}
