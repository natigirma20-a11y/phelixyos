import { useState } from 'react'
import { Helmet } from 'react-helmet-async'
import { motion, AnimatePresence } from 'framer-motion'
import { Music, Monitor, Sunrise, Image, Video, X, ChevronLeft, Play } from 'lucide-react'
import { InteractiveImageAccordion } from '@/components/ui/interactive-image-accordion'
import { SkeletonCard } from '@/components/ui/skeleton-card'
import { useSupabaseData } from '@/lib/use-supabase-data'
import Lightbox from '@/components/ui/Lightbox'

const EASE = [0.25, 1, 0.5, 1]

/* ─── Types ─── */
interface MediaItem {
  src: string
  title: string
  isVideo?: boolean
}

interface Album {
  id: string
  name: string
  icon: typeof Music
  description: string
  count: { images?: number; videos?: number }
  cover: string
  items: MediaItem[]
}

/* ─── Album Data ─── */
const FALLBACK_ALBUMS: Album[] = [
  {
    id: 'zuret',
    name: 'Zuret Sessions',
    icon: Music,
    description: 'Night sessions, deep cuts, and the energy of the booth.',
    count: { images: 33, videos: 1 },
    cover: '/assets/images/gallery/zuret/3641749148688144925_3641749133034860852.jpg',
    items: [
      { src: '/assets/images/gallery/zuret/3641749148688144925_3641749133018152086.jpg', title: 'Booth Focus' },
      { src: '/assets/images/gallery/zuret/3641749148688144925_3641749133034860852.jpg', title: 'Zuret Nights' },
      { src: '/assets/images/gallery/zuret/3641767970476381960_3641767948942806269.jpg', title: 'Behind the Decks' },
      { src: '/assets/images/gallery/zuret/3641749148688144925_3641749133311629060.jpg', title: 'Crowd Pulse' },
      { src: '/assets/images/gallery/zuret/3642623034989622830.jpg', title: 'Mood' },
      { src: '/assets/images/gallery/zuret/3641767970476381960_3641767948950970444.jpg', title: 'Mix in Progress' },
      { src: '/assets/images/gallery/zuret/3641749148688144925_3641749133034905349.jpg', title: 'Vinyl Check' },
      { src: '/assets/images/gallery/zuret/3641767970476381960_3641767948934278767.jpg', title: 'Deck View' },
    ],
  },
  {
    id: 'live-performance',
    name: 'Live Performance',
    icon: Monitor,
    description: 'Stage energy, crowd movement, and raw live power.',
    count: { images: 2, videos: 11 },
    cover: '/assets/images/gallery/live performance/3472895352940632310_3472895340206676035.jpg',
    items: [
      { src: '/assets/images/gallery/live performance/3472895352940632310_3472895340206676035.jpg', title: 'Stage Takeover' },
      { src: '/assets/images/gallery/live performance/3482896441979110517_3482896428775410604.jpg', title: 'Crowd Control' },
      { src: '/assets/images/gallery/live performance/3482896441979110517_3482896428507038343.jpg', title: 'Live Energy' },
      { src: '/assets/images/gallery/live performance/3473719958165392664_3473716986291256220.mp4', title: 'Set Highlights', isVideo: true },
      { src: '/assets/images/gallery/live performance/3473719958165392664_3473716986685482381.mp4', title: 'Drop Moment', isVideo: true },
      { src: '/assets/images/gallery/live performance/3473719958165392664_3473716987281173054.mp4', title: 'Crowd React', isVideo: true },
    ],
  },
  {
    id: 'studio',
    name: 'Studio Flow',
    icon: Video,
    description: 'Production sessions and the creative process.',
    count: { images: 0, videos: 15 },
    cover: '/assets/images/gallery/studio/3049048106491705181.mp4',
    items: [
      { src: '/assets/images/gallery/studio/3049048106491705181.mp4', title: 'Beat Making', isVideo: true },
      { src: '/assets/images/gallery/studio/3073639290335428172.mp4', title: 'Sound Design', isVideo: true },
      { src: '/assets/images/gallery/studio/3045392605602113272.mp4', title: 'Production Flow', isVideo: true },
      { src: '/assets/images/gallery/studio/3097387188789203389.mp4', title: 'Track Building', isVideo: true },
      { src: '/assets/images/gallery/studio/3101990794716984556.mp4', title: 'Mix Session', isVideo: true },
      { src: '/assets/images/gallery/studio/3079489635049784527.mp4', title: 'Late Night Lab', isVideo: true },
    ],
  },
  {
    id: 'sunday-jam',
    name: 'Sunday Jam',
    icon: Sunrise,
    description: 'Freestyle sessions and Sunday vibes.',
    count: { images: 8, videos: 10 },
    cover: '/assets/images/gallery/sunday jam/3775223328769100599_3775223319558358263.jpg',
    items: [
      { src: '/assets/images/gallery/sunday jam/3775223328769100599_3775223319558358263.jpg', title: 'Sunday Vibes' },
      { src: '/assets/images/gallery/sunday jam/3775223328769100599_3775223319558359762.jpg', title: 'Chill Session' },
      { src: '/assets/images/gallery/sunday jam/3775223328769100599_3775223319558376975.jpg', title: 'Freestyle Flow' },
      { src: '/assets/images/gallery/sunday jam/3775223328769100599_3775223319558404164.jpg', title: 'Good Energy' },
      { src: '/assets/images/gallery/sunday jam/3777304393927130930_3777295785873003722.mp4', title: 'Jam Session', isVideo: true },
      { src: '/assets/images/gallery/sunday jam/3777304393927130930_3777296712369627447.mp4', title: 'Sunday Groove', isVideo: true },
    ],
  },
]

/* ─── Album Tile — phone-gallery style with stack effect ─── */
function AlbumTile({ album, index, onOpen }: { album: Album; index: number; onOpen: () => void }) {
  const Icon = album.icon
  const isVideoCover = album.cover.endsWith('.mp4')

  return (
    <motion.button
      onClick={onOpen}
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: index * 0.1, ease: EASE }}
      className="relative w-full text-left group focus:outline-none"
    >
      {/* Stacked preview effect */}
      <div className="relative aspect-square rounded-2xl overflow-hidden
        border border-[rgba(0,229,255,0.08)]
        bg-[#0A1628] shadow-xl
        transition-all duration-500
        group-hover:border-cyan-400/30
        group-hover:shadow-cyan-400/10
        group-active:scale-[0.97]"
      >
        {/* Stack layers */}
        <div className="absolute inset-0 rounded-2xl border border-[rgba(0,229,255,0.04)] translate-y-1.5 scale-[0.96] bg-[#0A1628]/60" />
        <div className="absolute inset-0 rounded-2xl border border-[rgba(0,229,255,0.02)] translate-y-3 scale-[0.92] bg-[#0A1628]/40" />

        {/* Cover image */}
        <div className="absolute inset-0 rounded-2xl overflow-hidden">
          {isVideoCover ? (
            <video
              src={album.cover}
              muted
              loop
              playsInline
              autoPlay
              className="w-full h-full object-cover"
            />
          ) : (
            <img src={album.cover} alt={album.name} loading="lazy" className="w-full h-full object-cover" />
          )}
        </div>

        {/* Dark gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#0a192f]/90 via-[#0a192f]/30 to-transparent" />

        {/* Album info overlaid */}
        <div className="absolute bottom-0 left-0 right-0 p-4">
          <div className="flex items-center gap-2 mb-1">
            <Icon className="w-3.5 h-3.5 text-cyan-400" />
            <span className="text-[0.45rem] tracking-[0.2em] uppercase text-cyan-400/70 font-medium">
              Album {String(index + 1).padStart(2, '0')}
            </span>
          </div>
          <h3 className="text-lg md:text-xl font-bold font-display text-white">{album.name}</h3>
          <div className="flex items-center gap-3 mt-1">
            {album.count.images ? (
              <span className="text-[0.5rem] tracking-[0.15em] uppercase text-text-muted flex items-center gap-1">
                <Image className="w-3 h-3" /> {album.count.images}
              </span>
            ) : null}
            {album.count.videos ? (
              <span className="text-[0.5rem] tracking-[0.15em] uppercase text-text-muted flex items-center gap-1">
                <Video className="w-3 h-3" /> {album.count.videos}
              </span>
            ) : null}
          </div>
        </div>
      </div>
    </motion.button>
  )
}

/* ─── Album Modal — fullscreen phone-gallery viewer ─── */
function AlbumModal({ album, onClose }: { album: Album; onClose: () => void }) {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null)

  return (
    <>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.3 }}
        className="fixed inset-0 z-[9999] bg-[#0a192f]/98 backdrop-blur-2xl flex flex-col"
      >
      {/* Top bar */}
      <div className="flex items-center justify-between px-4 py-4 border-b border-[rgba(0,229,255,0.06)]">
        <button
          onClick={onClose}
          className="flex items-center gap-2 text-text-secondary hover:text-cyan-400 transition-colors text-sm"
        >
          <ChevronLeft className="w-5 h-5" />
          <span className="text-[0.6rem] tracking-[0.2em] uppercase font-medium">Albums</span>
        </button>
        <div className="text-center">
          <h2 className="text-base font-bold font-display text-white">{album.name}</h2>
          <p className="text-[0.5rem] tracking-[0.15em] uppercase text-text-muted">
            {album.count.images || 0} Photos · {album.count.videos || 0} Videos
          </p>
        </div>
        <button
          onClick={onClose}
          className="w-8 h-8 rounded-full bg-[rgba(0,229,255,0.1)] border border-[rgba(0,229,255,0.15)] flex items-center justify-center hover:bg-cyan-400/20 transition-colors"
        >
          <X className="w-4 h-4 text-cyan-400" />
        </button>
      </div>

      {/* Grid */}
      <div className="flex-1 overflow-y-auto p-4">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2 md:gap-3 max-w-6xl mx-auto">
          {album.items.map((item, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: i * 0.03, ease: EASE }}
              onClick={() => setLightboxIndex(i)}
              className="relative aspect-square rounded-xl overflow-hidden
                border border-[rgba(0,229,255,0.06)]
                hover:border-[rgba(0,229,255,0.3)]
                transition-all duration-500
                group cursor-pointer bg-[#0A1628]"
            >
              {item.isVideo ? (
                <>
                  <video
                    src={item.src}
                    muted
                    loop
                    playsInline
                    onMouseEnter={(e) => (e.target as HTMLVideoElement).play()}
                    onMouseLeave={(e) => {
                      const v = e.target as HTMLVideoElement
                      v.pause()
                      v.currentTime = 0
                    }}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <div className="w-10 h-10 rounded-full bg-[#0a192f]/70 border border-cyan-400/30 flex items-center justify-center">
                      <Play className="w-4 h-4 text-cyan-400 ml-0.5" />
                    </div>
                  </div>
                </>
              ) : (
                <img src={item.src} alt={item.title} loading="lazy" className="w-full h-full object-cover" />
              )}

              {/* Hover label */}
              <div className="absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-[#0a192f]/80 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 translate-y-2 group-hover:translate-y-0 pointer-events-none">
                <p className="text-[0.55rem] tracking-[0.15em] uppercase text-white font-medium">{item.title}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </motion.div>

      {/* Lightbox */}
      <AnimatePresence>
        {lightboxIndex !== null && (
          <Lightbox
            items={album.items}
            currentIndex={lightboxIndex}
            albumName={album.name}
            onClose={() => setLightboxIndex(null)}
            onNavigate={setLightboxIndex}
          />
        )}
      </AnimatePresence>
    </>
  )
}

/* ─── Page ─── */
export default function GalleryPage() {
  const { data: albums, loading } = useSupabaseData('albums', {
    fallback: FALLBACK_ALBUMS,
    deps: [],
  })
  const [openAlbum, setOpenAlbum] = useState<Album | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [mediaFilter, setMediaFilter] = useState<'all' | 'photos' | 'videos'>('all')

  const filteredAlbums = albums.filter((album) => {
    const matchesSearch = album.name.toLowerCase().includes(searchQuery.toLowerCase())
    if (!matchesSearch) return false
    if (mediaFilter === 'all') return true
    if (mediaFilter === 'photos') return (album.count.images ?? 0) > 0
    if (mediaFilter === 'videos') return (album.count.videos ?? 0) > 0
    return true
  })

  if (loading) {
    return (
      <div className="relative bg-[#0a192f] min-h-screen pt-32 pb-20">
        <div className="max-w-5xl mx-auto px-6 md:px-10">
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 md:gap-6">
            {Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="relative bg-[#0a192f] min-h-screen pt-24 pb-20">
      <Helmet>
        <title>Gallery — Phelixyos | Visual Archive</title>
        <meta name="description" content="Browse the visual archive — moments from the booth, the stage, and the studio." />
        <meta property="og:title" content="Gallery — Phelixyos | Visual Archive" />
        <meta property="og:description" content="Moments from the booth, the stage, and the studio." />
      </Helmet>
      {/* Ambient glow */}
      <div className="fixed top-0 left-1/2 -translate-x-1/2 w-[800px] h-[800px] bg-cyan-400/5 rounded-full blur-[150px] pointer-events-none" />

      <div className="relative z-10 max-w-5xl mx-auto px-6 md:px-10">
        {/* Page Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: EASE }}
          className="mb-10"
        >
          <span className="text-[0.6rem] tracking-[0.25em] uppercase text-cyan-400 font-medium block mb-2">
            [ Visual Archive ]
          </span>
          <h1 className="text-3xl md:text-6xl font-bold font-display tracking-tight">
            Gallery<span className="text-cyan-400">.</span>
          </h1>
          <p className="mt-3 text-text-secondary max-w-xl text-sm font-light">
            Tap an album to browse — every moment from the booth, the stage, and the studio.
          </p>
        </motion.div>

        {/* Accordion — from original prompt */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.2, ease: EASE }}
          className="mb-16"
        >
          <InteractiveImageAccordion />
        </motion.div>

        {/* Search & filters */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 mb-8">
          <div className="relative flex-1 max-w-xs">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted text-xs">🔍</span>
            <input
              type="text"
              placeholder="Search albums..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-[rgba(0,229,255,0.04)] border border-[rgba(0,229,255,0.1)] rounded-full pl-8 pr-4 py-2 text-xs text-white/80 placeholder:text-text-muted focus:outline-none focus:border-cyan-400/30 transition-colors"
            />
          </div>
          <div className="flex items-center gap-2">
            {(['all', 'photos', 'videos'] as const).map((f) => (
              <button
                key={f}
                onClick={() => setMediaFilter(f)}
                className={`px-3 py-1.5 rounded-full text-[0.4rem] tracking-[0.2em] uppercase font-medium transition-all duration-300 ${
                  mediaFilter === f
                    ? 'bg-cyan-400/15 border border-cyan-400/40 text-cyan-400'
                    : 'border border-[rgba(0,229,255,0.08)] text-text-muted hover:border-cyan-400/20 hover:text-cyan-400/70'
                }`}
              >
                {f === 'all' ? 'All' : f === 'photos' ? '📷 Photos' : '🎥 Videos'}
              </button>
            ))}
          </div>
        </div>

        {/* Album Grid — phone gallery style */}
        {filteredAlbums.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-text-muted text-sm">No albums match your search.</p>
            <button
              onClick={() => { setSearchQuery(''); setMediaFilter('all') }}
              className="mt-3 text-[0.4rem] tracking-[0.2em] uppercase text-cyan-400/50 hover:text-cyan-400 transition-colors"
            >
              Clear filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-5">
            {filteredAlbums.map((album, i) => (
              <AlbumTile key={album.id} album={album} index={i} onOpen={() => setOpenAlbum(album)} />
            ))}
          </div>
        )}
      </div>

      {/* Album Modal */}
      <AnimatePresence>
        {openAlbum && (
          <AlbumModal album={openAlbum} onClose={() => setOpenAlbum(null)} />
        )}
      </AnimatePresence>
    </div>
  )
}
