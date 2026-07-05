import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, Edit, Trash2, Star, StarHalf } from 'lucide-react'
import { useAdmin, generateId, type Testimonial } from '@/lib/admin-store'
import { useTestimonialSync } from '@/lib/supabase-sync'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Input } from '@/components/ui/input'

const EASE = [0.25, 1, 0.5, 1]

const TESTIMONIAL_DEFAULTS: Omit<Testimonial, 'id' | 'createdAt'> = {
  name: '', role: '', content: '', rating: 5, avatar: '', featured: false, sortOrder: 0,
}

export default function AdminTestimonials() {
  const { state, dispatch } = useAdmin()
  const { addTestimonial, updateTestimonial, removeTestimonial } = useTestimonialSync()
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState<Omit<Testimonial, 'id' | 'createdAt'>>(TESTIMONIAL_DEFAULTS)

  const openNew = () => {
    setForm({ ...TESTIMONIAL_DEFAULTS, sortOrder: state.testimonials.length })
    setEditingId(null)
    setShowForm(true)
  }

  const openEdit = (t: Testimonial) => {
    setForm({ name: t.name, role: t.role, content: t.content, rating: t.rating, avatar: t.avatar, featured: t.featured, sortOrder: t.sortOrder })
    setEditingId(t.id)
    setShowForm(true)
  }

  const handleSave = async () => {
    if (!form.name || !form.content) return
    if (editingId) {
      await updateTestimonial({
        ...form, id: editingId, createdAt: state.testimonials.find(t => t.id === editingId)?.createdAt || new Date().toISOString(),
      } as Testimonial)
    } else {
      await addTestimonial({
        ...form, id: generateId(), createdAt: new Date().toISOString(),
      } as Testimonial)
    }
    setShowForm(false)
  }

  const moveUp = (index: number) => {
    if (index <= 0) return
    const items = [...state.testimonials];
    [items[index - 1], items[index]] = [items[index], items[index - 1]]
    items.forEach((t, i) => dispatch({ type: 'UPDATE_TESTIMONIAL', payload: { ...t, sortOrder: i } }))
  }

  const moveDown = (index: number) => {
    if (index >= state.testimonials.length - 1) return
    const items = [...state.testimonials];
    [items[index], items[index + 1]] = [items[index + 1], items[index]]
    items.forEach((t, i) => dispatch({ type: 'UPDATE_TESTIMONIAL', payload: { ...t, sortOrder: i } }))
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-bold font-display text-white">Testimonials</h2>
          <p className="text-[0.5rem] tracking-[0.2em] uppercase text-text-muted mt-1">
            {state.testimonials.length} testimonials
          </p>
        </div>
        <Button variant="default" size="sm" onClick={openNew} className="flex items-center gap-2">
          <Plus className="w-4 h-4" /> New Testimonial
        </Button>
      </div>

      <AnimatePresence>
        {showForm && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="mb-8 rounded-2xl border border-cyan-400/10 bg-surface-card/60 p-6 space-y-4"
          >
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="text-[0.4rem] tracking-[0.2em] uppercase text-text-muted block mb-1.5">Name *</label>
                <Input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Client name" />
              </div>
              <div>
                <label className="text-[0.4rem] tracking-[0.2em] uppercase text-text-muted block mb-1.5">Role / Venue</label>
                <Input value={form.role} onChange={e => setForm({ ...form, role: e.target.value })} placeholder="Zuret Lounge, Addis Ababa" />
              </div>
            </div>
            <div>
              <label className="text-[0.4rem] tracking-[0.2em] uppercase text-text-muted block mb-1.5">Testimonial *</label>
              <textarea
                value={form.content}
                onChange={e => setForm({ ...form, content: e.target.value })}
                className="w-full h-24 bg-[#0a192f]/80 border border-cyan-400/10 rounded-lg px-4 py-3 text-sm text-white/80 placeholder:text-text-muted focus:outline-none focus:border-cyan-400/30 transition-colors resize-y"
                placeholder="What they said..."
              />
            </div>
            <div>
              <label className="text-[0.4rem] tracking-[0.2em] uppercase text-text-muted block mb-1.5">Avatar URL</label>
              <Input value={form.avatar} onChange={e => setForm({ ...form, avatar: e.target.value })} placeholder="https://example.com/avatar.jpg" />
            </div>
            <div className="flex items-center gap-6">
              <div>
                <label className="text-[0.4rem] tracking-[0.2em] uppercase text-text-muted block mb-1.5">Rating</label>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map(r => (
                    <button key={r} onClick={() => setForm({ ...form, rating: r })} className="transition-colors">
                      <Star className={`w-4 h-4 ${r <= form.rating ? 'text-yellow-400 fill-yellow-400' : 'text-white/20'}`} />
                    </button>
                  ))}
                </div>
              </div>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.featured}
                  onChange={e => setForm({ ...form, featured: e.target.checked })}
                  className="rounded border-cyan-400/30 bg-[#0a192f] text-cyan-400 focus:ring-cyan-400/30"
                />
                <span className="text-[0.4rem] tracking-[0.15em] uppercase text-white/70">Featured</span>
              </label>
            </div>
            <div className="flex gap-2 pt-2">
              <Button variant="default" size="sm" onClick={handleSave}>
                {editingId ? 'Update' : 'Create'} Testimonial
              </Button>
              <Button variant="outline" size="sm" onClick={() => setShowForm(false)}>Cancel</Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="space-y-3">
        {state.testimonials.length === 0 && !showForm && (
          <p className="text-text-muted text-sm text-center py-12">No testimonials yet.</p>
        )}
        {state.testimonials.map((t, i) => (
          <motion.div
            key={t.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: i * 0.03 }}
            className="rounded-xl border border-cyan-400/10 bg-surface-card/30 p-4 hover:border-cyan-400/20 transition-all duration-300"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <div className="w-6 h-6 rounded-full bg-cyan-400/10 border border-cyan-400/20 flex items-center justify-center text-[0.4rem] font-bold text-cyan-400/70">
                    {t.name.charAt(0)}
                  </div>
                  <div>
                    <span className="text-sm font-semibold text-white">{t.name}</span>
                    {t.role && <span className="text-text-muted text-[0.35rem] ml-2 uppercase tracking-wider">{t.role}</span>}
                  </div>
                  <div className="flex items-center gap-0.5 ml-2">
                    {Array.from({ length: t.rating }).map((_, ri) => (
                      <Star key={ri} className="w-2.5 h-2.5 text-yellow-400 fill-yellow-400" />
                    ))}
                  </div>
                  {t.featured && <span className="text-[0.35rem] tracking-[0.15em] uppercase text-cyan-400 ml-2">Featured</span>}
                </div>
                <p className="text-sm text-text-secondary italic">&ldquo;{t.content}&rdquo;</p>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <Button variant="outline" size="sm" onClick={() => moveUp(i)} disabled={i === 0} className="!p-1 !text-[0.35rem]">↑</Button>
                <Button variant="outline" size="sm" onClick={() => moveDown(i)} disabled={i === state.testimonials.length - 1} className="!p-1 !text-[0.35rem]">↓</Button>
                <Button variant="outline" size="sm" onClick={() => openEdit(t)} className="!p-1.5">
                  <Edit className="w-3.5 h-3.5" />
                </Button>
                <Button variant="outline" size="sm" onClick={() => removeTestimonial(t.id)} className="!p-1.5 !border-red-400/20 !text-red-400/50 hover:!text-red-400">
                  <Trash2 className="w-3.5 h-3.5" />
                </Button>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  )
}
