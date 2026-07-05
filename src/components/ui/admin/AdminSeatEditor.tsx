import { useState } from 'react'
import { motion } from 'framer-motion'
import { Plus, Trash2, GripVertical } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent } from '@/components/ui/card'
import type { SeatSection } from '@/lib/admin-store'

interface Props {
  sections: SeatSection[]
  onChange: (sections: SeatSection[]) => void
}

const SECTION_COLORS = [
  'from-yellow-500/30 to-yellow-600/20',
  'from-cyan-400/30 to-cyan-500/20',
  'from-blue-400/20 to-blue-500/15',
  'from-purple-400/20 to-purple-500/15',
  'from-green-400/15 to-green-500/10',
  'from-pink-400/20 to-pink-500/15',
  'from-orange-400/20 to-orange-500/15',
  'from-red-400/20 to-red-500/15',
]

export default function AdminSeatEditor({ sections, onChange }: Props) {
  const [editingSection, setEditingSection] = useState<string | null>(null)

  const updateSection = (id: string, field: keyof SeatSection, value: string | number) => {
    onChange(sections.map(s => s.id === id ? { ...s, [field]: value } : s))
  }

  const addSection = () => {
    const id = `sec-${Date.now()}`
    const newSection: SeatSection = {
      id, name: 'New Section', price: 50, color: SECTION_COLORS[sections.length % SECTION_COLORS.length],
      seats: 20, available: 20, rows: 4, cols: 5,
    }
    onChange([...sections, newSection])
    setEditingSection(id)
  }

  const deleteSection = (id: string) => {
    onChange(sections.filter(s => s.id !== id))
    if (editingSection === id) setEditingSection(null)
  }

  const totalCapacity = sections.reduce((s, sec) => s + sec.seats, 0)
  const totalAvailable = sections.reduce((s, sec) => s + sec.available, 0)

  return (
    <div className="space-y-4">
      {/* Summary */}
      <div className="flex items-center justify-between text-xs text-text-muted">
        <span>{totalCapacity} total seats · {totalAvailable} available</span>
        <Button size="sm" variant="outline" onClick={addSection}>
          <Plus className="w-3 h-3 mr-1" /> Add Section
        </Button>
      </div>

      {/* Section List */}
      <div className="space-y-3">
        {sections.map((section) => (
          <Card key={section.id} className={`border-[rgba(0,229,255,0.06)] overflow-hidden ${editingSection === section.id ? 'border-cyan-400/30' : ''}`}>
            <div className="p-4">
              {/* Header */}
              <div className="flex items-center gap-3 mb-3">
                <GripVertical className="w-4 h-4 text-text-muted cursor-grab shrink-0" />
                <div className="flex-1">
                  {editingSection === section.id ? (
                    <Input
                      value={section.name}
                      onChange={e => updateSection(section.id, 'name', e.target.value)}
                      className="text-sm font-bold font-display h-8"
                    />
                  ) : (
                    <h4 className="text-sm font-bold font-display text-white cursor-pointer hover:text-cyan-400 transition-colors"
                      onClick={() => setEditingSection(section.id)}>
                      {section.name}
                    </h4>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-cyan-400 font-bold">${section.price}</span>
                  <button onClick={() => deleteSection(section.id)} className="p-1 rounded hover:bg-red-500/10 text-text-muted hover:text-red-400 transition-colors">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Fields */}
              <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                <div>
                  <label className="text-[0.45rem] tracking-[0.15em] uppercase text-text-muted block mb-1">Price ($)</label>
                  <Input type="number" value={section.price} onChange={e => updateSection(section.id, 'price', parseInt(e.target.value) || 0)} className="h-8 text-xs" />
                </div>
                <div>
                  <label className="text-[0.45rem] tracking-[0.15em] uppercase text-text-muted block mb-1">Rows</label>
                  <Input type="number" value={section.rows} onChange={e => updateSection(section.id, 'rows', parseInt(e.target.value) || 1)} className="h-8 text-xs" />
                </div>
                <div>
                  <label className="text-[0.45rem] tracking-[0.15em] uppercase text-text-muted block mb-1">Cols</label>
                  <Input type="number" value={section.cols} onChange={e => updateSection(section.id, 'cols', parseInt(e.target.value) || 1)} className="h-8 text-xs" />
                </div>
                <div>
                  <label className="text-[0.45rem] tracking-[0.15em] uppercase text-text-muted block mb-1">Total Seats</label>
                  <Input type="number" value={section.seats} onChange={e => updateSection(section.id, 'seats', parseInt(e.target.value) || 0)} className="h-8 text-xs" />
                </div>
                <div>
                  <label className="text-[0.45rem] tracking-[0.15em] uppercase text-text-muted block mb-1">Available</label>
                  <Input type="number" value={section.available} onChange={e => updateSection(section.id, 'available', Math.min(parseInt(e.target.value) || 0, section.seats))} className="h-8 text-xs" />
                </div>
              </div>

              {/* Mini seat map */}
              <div className="mt-3 flex flex-wrap gap-0.5">
                {Array.from({ length: Math.min(section.seats, 30) }).map((_, si) => (
                  <div key={si} className={`w-2 h-2 rounded-sm ${si < section.available ? 'bg-cyan-400/50' : 'bg-red-500/40'}`} />
                ))}
                {section.seats > 30 && <span className="text-[0.45rem] text-text-muted ml-1 self-center">+{section.seats - 30} more</span>}
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  )
}
