import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, Edit, Trash2, Image, Video, Music, Monitor, Sunrise, X, Upload } from 'lucide-react'
import { useAdmin, generateId, type Album } from '@/lib/admin-store'
import { useGallerySync } from '@/lib/supabase-sync'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'

const EASE = [0.25, 1, 0.5, 1]
const ALBUM_ICONS = [
  { value: 'Music', label: 'Music', icon: Music },
  { value: 'Monitor', label: 'Monitor', icon: Monitor },
  { value: 'Sunrise', label: 'Sunrise', icon: Sunrise },
  { value: 'Image', label: 'Image', icon: Image },
  { value: 'Video', label: 'Video', icon: Video },
]

export default function AdminGallery() {
  const { state } = useAdmin()
  const { addAlbum, updateAlbum, removeAlbum, addMedia, removeMedia } = useGallerySync()
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState({ name: '', description: '', cover: '', icon: 'Music' })
  const [loading, setLoading] = useState(false)

  const [newMediaUrls, setNewMediaUrls] = useState('')

  const openNew = () => {
    setForm({ name: '', description: '', cover: '', icon: 'Music' })
    setEditingId(null)
    setShowForm(true)
    setNewMediaUrls('')
  }

  const openEdit = (album: Album) => {
    setForm({ name: album.name, description: album.description, cover: album.cover, icon: album.icon })
    setEditingId(album.id)
    setShowForm(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    const albumData = { name: form.name, description: form.description, cover: form.cover, icon: form.icon }

    if (editingId) {
      const existing = state.albums.find(a => a.id === editingId)
      if (existing) {
        await updateAlbum({ ...existing, ...albumData } as Album)
      }
    } else {
      const newAlbum: Album = {
        id: generateId(), ...albumData, items: [],
        createdAt: new Date().toISOString().split('T')[0],
      }
      await addAlbum(newAlbum)

      // Add initial media if provided
      if (newMediaUrls.trim()) {
        const urls = newMediaUrls.split('\n').filter(u => u.trim())
        const mediaItems = urls.map(url => ({
          id: generateId(), src: url.trim(), title: url.trim().split('/').pop() || 'Media',
          albumId: newAlbum.id, addedAt: new Date().toISOString().split('T')[0],
          isVideo: url.trim().endsWith('.mp4'),
        }))
        if (mediaItems.length > 0) {
          await addMedia(newAlbum.id, mediaItems)
        }
      }
    }

    setLoading(false)
    setShowForm(false)
  }

  const handleDeleteAlbum = (id: string) => {
    if (window.confirm('Delete this album and all its media?')) {
      removeAlbum(id)
    }
  }

  const handleDeleteMedia = (albumId: string, mediaId: string) => {
    removeMedia(albumId, mediaId)
  }

  const totalMedia = state.albums.reduce((s, a) => s + a.items.length, 0)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold font-display text-white">Gallery Albums</h2>
          <p className="text-text-muted text-xs mt-1">{state.albums.length} albums · {totalMedia} media items</p>
        </div>
        <Button onClick={openNew} size="sm"><Plus className="w-4 h-4 mr-1" /> New Album</Button>
      </div>

      <AnimatePresence>
        {showForm && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
            <Card className="border-cyan-400/20">
              <CardContent className="p-5">
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Input label="Album Name" value={form.name} onChange={e => setForm({...form, name: e.target.value})} required />
                    <Input label="Cover Image Path" value={form.cover} onChange={e => setForm({...form, cover: e.target.value})} />
                    <div className="md:col-span-2">
                      <Input label="Description" value={form.description} onChange={e => setForm({...form, description: e.target.value})} />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs tracking-wider uppercase text-text-muted font-medium">Icon</label>
                      <div className="flex gap-2">
                        {ALBUM_ICONS.map(ic => {
                          const IconComp = ic.icon
                          return (
                            <button key={ic.value} type="button"
                              onClick={() => setForm({...form, icon: ic.value })}
                              className={`p-2 rounded-lg border transition-all ${
                                form.icon === ic.value
                                  ? 'border-cyan-400 bg-cyan-400/10 text-cyan-400'
                                  : 'border-[rgba(0,229,255,0.1)] text-text-muted hover:border-cyan-400/30'
                              }`}
                              title={ic.label}
                            >
                              <IconComp className="w-4 h-4" />
                            </button>
                          )
                        })}
                      </div>
                    </div>
                  </div>

                  {/* Initial media URLs */}
                  {!editingId && (
                    <div>
                      <label className="text-xs tracking-wider uppercase text-text-muted font-medium block mb-1">
                        Initial Media URLs (one per line)
                      </label>
                      <textarea
                        value={newMediaUrls}
                        onChange={e => setNewMediaUrls(e.target.value)}
                        placeholder="/assets/images/gallery/your-image.jpg"
                        className="w-full h-20 rounded-lg border border-[rgba(0,229,255,0.1)] bg-surface/50 px-3 py-2 text-xs text-text-primary placeholder:text-text-muted/60 focus:border-cyan-400/50 focus:outline-none focus:ring-2 focus:ring-cyan-400/20 resize-none"
                      />
                    </div>
                  )}

                  <div className="flex gap-3">
                    <Button type="submit" disabled={loading}>
                      {loading ? 'Saving...' : editingId ? 'Update Album' : 'Create Album'}
                    </Button>
                    <Button type="button" variant="outline" onClick={() => setShowForm(false)}>Cancel</Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Albums Grid */}
      <div className="space-y-4">
        {state.albums.length === 0 ? (
          <div className="text-center py-12 text-text-muted">
            <Image className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p className="text-sm">No albums yet.</p>
          </div>
        ) : (
          state.albums.map((album, i) => {
            const IconComp = ALBUM_ICONS.find(ic => ic.value === album.icon)?.icon || Music
            const albumTotalMedia = album.items.length
            const imageCount = album.items.filter(m => !m.isVideo).length
            const videoCount = album.items.filter(m => m.isVideo).length

            return (
              <motion.div key={album.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}>
                <Card className="border-[rgba(0,229,255,0.06)] overflow-hidden">
                  <div className="p-4">
                    {/* Header */}
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-10 h-10 rounded-lg bg-cyan-400/10 flex items-center justify-center shrink-0">
                        <IconComp className="w-5 h-5 text-cyan-400" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="text-sm font-bold font-display text-white">{album.name}</h4>
                        <p className="text-[0.5rem] text-text-muted">{imageCount} images · {videoCount} videos · {album.createdAt}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button variant="outline" size="sm" onClick={() => openEdit(album)}><Edit className="w-3.5 h-3.5" /></Button>
                        <Button variant="outline" size="sm" onClick={() => handleDeleteAlbum(album.id)} className="hover:text-red-400"><Trash2 className="w-3.5 h-3.5" /></Button>
                      </div>
                    </div>

                    {/* Media grid */}
                    {album.items.length > 0 ? (
                      <div className="grid grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-2">
                        {album.items.map((media) => (
                          <div key={media.id} className="relative group aspect-square rounded-lg overflow-hidden bg-surface border border-[rgba(0,229,255,0.04)]">
                            {media.isVideo ? (
                              <div className="w-full h-full flex items-center justify-center bg-surface">
                                <Video className="w-5 h-5 text-cyan-400/40" />
                              </div>
                            ) : (
                              <img src={media.src} alt={media.title} className="w-full h-full object-cover"
                                onError={e => { (e.target as HTMLImageElement).style.display = 'none' }} />
                            )}
                            <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                              <button onClick={() => handleDeleteMedia(album.id, media.id)}
                                className="p-1.5 rounded-full bg-red-500/80 text-white hover:bg-red-500 transition-colors">
                                <X className="w-3 h-3" />
                              </button>
                            </div>
                            {media.isVideo && (
                              <div className="absolute bottom-1 left-1 px-1 py-0.5 bg-black/60 rounded text-[0.35rem] text-cyan-400 uppercase tracking-wider">Video</div>
                            )}
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-center py-4 text-text-muted text-xs">No media items yet</p>
                    )}
                  </div>
                </Card>
              </motion.div>
            )
          })
        )}
      </div>
    </div>
  )
}
