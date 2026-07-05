import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, Edit, Trash2, Music, Disc3, ListMusic, GripVertical, ExternalLink } from 'lucide-react'
import { useAdmin, generateId, type MusicAlbum } from '@/lib/admin-store'
import { useMusicSync } from '@/lib/supabase-sync'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'

const EASE = [0.25, 1, 0.5, 1]

const EMPTY_FORM = {
  title: '', artist: 'Phelixyos', cover: '', releaseDate: '', genre: '',
  type: 'Single' as MusicAlbum['type'], description: '',
}

export default function AdminMusic() {
  const { state } = useAdmin()
  const { addAlbum, updateAlbum, removeAlbum } = useMusicSync()
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [tracks, setTracks] = useState<{ title: string; duration: string; feat?: string; audioPreviewUrl?: string }[]>([])
  const [links, setLinks] = useState<{ platform: string; url: string }[]>([])
  const [loading, setLoading] = useState(false)

  const openNew = () => {
    setForm(EMPTY_FORM)
    setTracks([])
    setLinks([])
    setEditingId(null)
    setShowForm(true)
  }

  const openEdit = (album: MusicAlbum) => {
    setForm({ title: album.title, artist: album.artist, cover: album.cover, releaseDate: album.releaseDate, genre: album.genre, type: album.type, description: album.description })
    setTracks(album.tracks.map(t => ({ title: t.title, duration: t.duration, feat: t.feat, audioPreviewUrl: t.audioPreviewUrl })))
    setLinks(album.streamingLinks.map(l => ({ platform: l.platform, url: l.url })))
    setEditingId(album.id)
    setShowForm(true)
  }

  const addTrack = () => {
    setTracks([...tracks, { title: '', duration: '', feat: '', audioPreviewUrl: '' }])
  }

  const updateTrack = (i: number, field: string, value: string) => {
    setTracks(tracks.map((t, idx) => idx === i ? { ...t, [field]: value } : t))
  }

  const removeTrack = (i: number) => {
    setTracks(tracks.filter((_, idx) => idx !== i))
  }

  const addLink = () => {
    setLinks([...links, { platform: '', url: '' }])
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    const trackObjects = tracks.filter(t => t.title).map(t => ({ id: generateId(), ...t }))
    const linkObjects = links.filter(l => l.platform && l.url)

    if (editingId) {
      const existing = state.musicAlbums.find(a => a.id === editingId)
      if (existing) {
        await updateAlbum({
          ...existing, ...form,
          tracks: trackObjects,
          streamingLinks: linkObjects,
        } as MusicAlbum)
      }
    } else {
      await addAlbum({
        id: generateId(), ...form,
        tracks: trackObjects,
        streamingLinks: linkObjects,
        createdAt: new Date().toISOString().split('T')[0],
      } as MusicAlbum)
    }
    setLoading(false)
    setShowForm(false)
  }

  const deleteAlbumAction = (id: string) => {
    if (window.confirm('Delete this music album?')) {
      removeAlbum(id)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold font-display text-white">Music Releases</h2>
          <p className="text-text-muted text-xs mt-1">{state.musicAlbums.length} releases · {state.musicAlbums.reduce((s, a) => s + a.tracks.length, 0)} tracks</p>
        </div>
        <Button onClick={openNew} size="sm"><Plus className="w-4 h-4 mr-1" /> New Release</Button>
      </div>

      <AnimatePresence>
        {showForm && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
            <Card className="border-cyan-400/20">
              <CardContent className="p-5">
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Input label="Title" value={form.title} onChange={e => setForm({...form, title: e.target.value})} required />
                    <Input label="Artist" value={form.artist} onChange={e => setForm({...form, artist: e.target.value})} required />
                    <Input label="Release Date" type="date" value={form.releaseDate} onChange={e => setForm({...form, releaseDate: e.target.value})} />
                    <Input label="Genre" value={form.genre} onChange={e => setForm({...form, genre: e.target.value})} />
                    <Input label="Cover Image Path" value={form.cover} onChange={e => setForm({...form, cover: e.target.value})} />
                    <Select label="Type" value={form.type} onChange={e => setForm({...form, type: e.target.value as any})}
                      options={[
                        { value: 'Album', label: 'Album' },
                        { value: 'EP', label: 'EP' },
                        { value: 'Single', label: 'Single' },
                      ]}
                    />
                    <div className="md:col-span-2">
                      <Input label="Description" value={form.description} onChange={e => setForm({...form, description: e.target.value})} />
                    </div>
                  </div>

                  {/* Tracks */}
                  <div className="pt-4 border-t border-[rgba(0,229,255,0.06)]">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-xs font-bold font-display text-cyan-400 tracking-[0.15em] uppercase">Tracks</span>
                      <Button type="button" variant="outline" size="sm" onClick={addTrack}>
                        <Plus className="w-3 h-3 mr-1" /> Add Track
                      </Button>
                    </div>
                    {tracks.length === 0 ? (
                      <p className="text-xs text-text-muted text-center py-4">No tracks added yet</p>
                    ) : (
                      <div className="space-y-2">
                        {tracks.map((track, i) => (
                          <div key={i} className="flex items-center gap-2">
                            <GripVertical className="w-3.5 h-3.5 text-text-muted shrink-0" />
                            <Input placeholder="Track title" value={track.title}
                              onChange={e => updateTrack(i, 'title', e.target.value)}
                              className="flex-1 h-9 text-xs" />
                            <Input placeholder="Duration" value={track.duration}
                              onChange={e => updateTrack(i, 'duration', e.target.value)}
                              className="w-20 h-9 text-xs" />
                            <Input placeholder="Feat." value={track.feat || ''}
                              onChange={e => updateTrack(i, 'feat', e.target.value)}
                              className="w-24 h-9 text-xs" />
                            <Input placeholder="Audio URL" value={track.audioPreviewUrl || ''}
                              onChange={e => updateTrack(i, 'audioPreviewUrl', e.target.value)}
                              className="w-32 h-9 text-[0.35rem]" />
                            <button type="button" onClick={() => removeTrack(i)}
                              className="p-2 rounded hover:bg-red-500/10 text-text-muted hover:text-red-400 transition-colors">
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Streaming Links */}
                  <div className="pt-4 border-t border-[rgba(0,229,255,0.06)]">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-xs font-bold font-display text-cyan-400 tracking-[0.15em] uppercase">Streaming Links</span>
                      <Button type="button" variant="outline" size="sm" onClick={addLink}>
                        <Plus className="w-3 h-3 mr-1" /> Add Link
                      </Button>
                    </div>
                    {links.map((link, i) => (
                      <div key={i} className="flex items-center gap-2 mb-2">
                        <Input placeholder="Platform (e.g. Spotify)" value={link.platform}
                          onChange={e => setLinks(links.map((l, idx) => idx === i ? {...l, platform: e.target.value} : l))}
                          className="flex-1 h-9 text-xs" />
                        <Input placeholder="URL" value={link.url}
                          onChange={e => setLinks(links.map((l, idx) => idx === i ? {...l, url: e.target.value} : l))}
                          className="flex-1 h-9 text-xs" />
                        <button type="button" onClick={() => setLinks(links.filter((_, idx) => idx !== i))}
                          className="p-2 rounded hover:bg-red-500/10 text-text-muted hover:text-red-400 transition-colors">
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>

                  <div className="flex gap-3">
                    <Button type="submit" disabled={loading}>
                      {loading ? 'Saving...' : editingId ? 'Update Release' : 'Create Release'}
                    </Button>
                    <Button type="button" variant="outline" onClick={() => setShowForm(false)}>Cancel</Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Music Albums List */}
      <div className="space-y-3">
        {state.musicAlbums.length === 0 ? (
          <div className="text-center py-12 text-text-muted">
            <Disc3 className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p className="text-sm">No music releases yet.</p>
          </div>
        ) : (
          state.musicAlbums.map((album, i) => (
            <motion.div key={album.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}>
              <Card className="border-[rgba(0,229,255,0.06)]">
                <div className="p-4">
                  <div className="flex items-start gap-4">
                    <div className="w-14 h-14 rounded-lg overflow-hidden bg-surface shrink-0 border border-[rgba(0,229,255,0.06)]">
                      {album.cover ? (
                        <img src={album.cover} alt={album.title} className="w-full h-full object-cover"
                          onError={e => { (e.target as HTMLImageElement).style.display = 'none' }} />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center"><Music className="w-6 h-6 text-text-muted" /></div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <h4 className="text-sm font-bold font-display text-white">{album.title}</h4>
                        <span className="px-1.5 py-0.5 rounded text-[0.35rem] uppercase tracking-wider font-medium
                          bg-cyan-400/10 text-cyan-400 border border-cyan-400/20">{album.type}</span>
                      </div>
                      <p className="text-xs text-text-secondary mt-0.5">{album.artist} · {album.releaseDate} · {album.genre}</p>
                      <div className="flex items-center gap-3 mt-1.5">
                        <span className="text-[0.45rem] text-text-muted">{album.tracks.length} tracks</span>
                        {album.streamingLinks.map(link => (
                          <a key={link.platform} href={link.url} target="_blank" rel="noopener noreferrer"
                            className="text-[0.45rem] text-cyan-400 hover:text-cyan-300 flex items-center gap-1">
                            {link.platform} <ExternalLink className="w-2.5 h-2.5" />
                          </a>
                        ))}
                      </div>
                      {album.tracks.length > 0 && (
                        <div className="mt-2 space-y-0.5">
                          {album.tracks.map((track, ti) => (
                            <div key={track.id} className="flex items-center gap-2 text-[0.5rem] text-text-muted">
                              <ListMusic className="w-3 h-3 shrink-0" />
                              <span>{ti + 1}. {track.title}{track.feat ? ` ft. ${track.feat}` : ''}</span>
                              <span className="ml-auto">{track.duration}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <Button variant="outline" size="sm" onClick={() => openEdit(album)}><Edit className="w-3.5 h-3.5" /></Button>
                      <Button variant="outline" size="sm" onClick={() => deleteAlbumAction(album.id)} className="hover:text-red-400"><Trash2 className="w-3.5 h-3.5" /></Button>
                    </div>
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
