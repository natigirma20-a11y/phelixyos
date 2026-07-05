import { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import DynamicFrameLayout from '@/components/ui/dynamic-frame-layout';
import { motion } from 'framer-motion';
import { Headphones, Play, Disc3, ExternalLink, Camera, Music, Radio } from 'lucide-react';
import AudioPlayer from '@/components/ui/AudioPlayer';
import { SkeletonCard } from '@/components/ui/skeleton-card';
import { useSupabaseData } from '@/lib/use-supabase-data';
import { useAudioPlayer } from '@/contexts/AudioContext';

const EASE = [0.25, 1, 0.5, 1] as const;

/* ─── Music Album Data ─── */
const FALLBACK_ALBUMS = [
  {
    id: 'ma1',
    title: 'Ethio-House Vol.1',
    artist: 'Phelixyos',
    cover: '/assets/images/gallery/3474161247725883589.jpg',
    releaseDate: '2018',
    genre: 'Ethio-House',
    type: 'EP' as const,
    tracks: [
      { id: 't1', title: 'Addis Dawn', duration: '6:32' },
      { id: 't2', title: 'Pentatonic Groove', duration: '5:48' },
      { id: 't3', title: 'Merkato Moves', duration: '7:12' },
    ],
    description: 'Debut EP that defined the Ethio-House sound.',
  },
  {
    id: 'ma2',
    title: 'Berlin Sessions',
    artist: 'Phelixyos',
    cover: '/assets/images/gallery/3648384432541751432_3648384421460314113.jpg',
    releaseDate: '2023',
    genre: 'Ethio-House / Techno',
    type: 'Album' as const,
    tracks: [
      { id: 't4', title: 'Arrival', duration: '4:20' },
      { id: 't5', title: 'Concrete Jungle', duration: '6:15' },
      { id: 't6', title: 'Spätkauf Stories', duration: '5:30' },
      { id: 't7', title: 'Return to Addis', duration: '7:45' },
    ],
    description: 'Recorded live in Berlin.',
  },
];

/* ─── Video Sessions ─── */
const VIDEO_FRAMES = [
  { id: 1, video: '/assets/images/gallery/studio/3049048106491705181.mp4', title: 'Studio Session', subtitle: 'Ethio-House Vol.1', defaultPos: { x: 0, y: 0, w: 1, h: 1 } },
  { id: 2, video: '/assets/images/gallery/studio/3073639290335428172.mp4', title: 'In the Lab', subtitle: 'Production', defaultPos: { x: 1, y: 0, w: 1, h: 1 } },
  { id: 3, video: '/assets/images/gallery/studio/3045392605602113272.mp4', title: 'Beat Making', subtitle: 'Live Drums', defaultPos: { x: 2, y: 0, w: 1, h: 1 } },
  { id: 4, video: '/assets/images/gallery/live performance/3473719958165392664_3473716986291256220.mp4', title: 'Live at Berlin', subtitle: '2023 Tour', defaultPos: { x: 0, y: 1, w: 1, h: 1 } },
  { id: 5, video: '/assets/images/gallery/studio/3097387188789203389.mp4', title: 'Studio Vibes', subtitle: 'Late Night Session', defaultPos: { x: 1, y: 1, w: 1, h: 1 } },
  { id: 6, video: '/assets/images/gallery/live performance/3473719958165392664_3473716986685482381.mp4', title: 'Live at Addis', subtitle: 'Ethio-House Set', defaultPos: { x: 2, y: 1, w: 1, h: 1 } },
  { id: 7, video: '/assets/images/gallery/studio/3101990794716984556.mp4', title: 'Sound Design', subtitle: 'Analog Synths', defaultPos: { x: 0, y: 2, w: 1, h: 1 } },
  { id: 8, video: '/assets/images/gallery/live performance/3473719958165392664_3473716987281173054.mp4', title: 'Festival Set', subtitle: 'Main Stage', defaultPos: { x: 1, y: 2, w: 1, h: 1 } },
  { id: 9, video: '/assets/images/gallery/studio/3079489635049784527.mp4', title: 'The Process', subtitle: 'Track Breakdown', defaultPos: { x: 2, y: 2, w: 1, h: 1 } },
];

/* ─── Animated section wrapper ─── */
function Section({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-80px' }}
      transition={{ duration: 0.7, ease: EASE }}
      className={`relative z-10 ${className}`}
    >
      {children}
    </motion.section>
  );
}

/* ─── Page ─── */
const MusicPage = () => {
  const [musicFilter, setMusicFilter] = useState<'all' | 'Album' | 'EP' | 'Single'>('all')
  const { data: albums, loading } = useSupabaseData('releases', {
    fallback: FALLBACK_ALBUMS,
    deps: [],
  })
  const { playTrack } = useAudioPlayer()

  if (loading) {
    return (
      <div className="relative bg-[#0a192f] min-h-screen pt-32 pb-20">
        <div className="max-w-6xl mx-auto px-6 md:px-10">
          <div className="grid md:grid-cols-2 gap-6">
            {Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i} />)}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="relative bg-[#0a192f] min-h-screen">
      <Helmet>
        <title>Music — Phelixyos | Ethio-House Discography</title>
        <meta name="description" content="Explore the sound of Ethio-House — blending traditional Ethiopian pentatonic melodies with deep, rolling house grooves." />
        <meta property="og:title" content="Music — Phelixyos | Ethio-House Discography" />
        <meta property="og:description" content="Blending traditional Ethiopian pentatonic melodies with deep, rolling house grooves." />
      </Helmet>
      {/* ──────── Hero ──────── */}
      <section className="relative z-10 min-h-[70vh] flex items-center justify-center overflow-hidden">
        {/* Ambient background glow */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[600px] rounded-full bg-cyan-400/5 blur-[120px]" />
          <div className="absolute bottom-1/4 right-1/4 w-[300px] h-[300px] rounded-full bg-cyan-400/[0.03] blur-[80px]" />
        </div>

        <div className="relative px-6 py-28 md:py-36 text-center max-w-4xl mx-auto">
          {/* Pill badge */}
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: EASE }}
            className="inline-flex items-center gap-2 text-[0.45rem] tracking-[0.25em] uppercase text-cyan-400/70 font-medium border border-cyan-400/20 rounded-full px-4 py-1.5 mb-7 bg-cyan-400/[0.04]"
          >
            <Music size={10} /> Discography
          </motion.div>

          {/* Title */}
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: EASE, delay: 0.1 }}
            className="text-4xl sm:text-5xl md:text-7xl font-bold font-display tracking-tight text-white leading-[1.05]"
          >
            The Sound of{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 via-cyan-400 to-blue-400">
              Ethio-House
            </span>
          </motion.h1>

          {/* Subtitle */}
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: EASE, delay: 0.2 }}
            className="mt-6 text-base md:text-lg text-text-secondary max-w-2xl mx-auto leading-relaxed font-light"
          >
            Blending traditional Ethiopian pentatonic melodies with deep, rolling house grooves.
            Every track is a conversation between past and future, bass and soul.
          </motion.p>

          {/* Genre chips */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: EASE, delay: 0.35 }}
            className="mt-8 flex flex-wrap justify-center gap-3"
          >
            {['Ethio-House', 'Afro-Tech', 'Deep House'].map((g) => (
              <span
                key={g}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[0.4rem] tracking-[0.25em] uppercase border border-cyan-400/10 text-cyan-400/50 bg-cyan-400/[0.03]"
              >
                <span className="w-1 h-1 rounded-full bg-cyan-400/60" />
                {g}
              </span>
            ))}
          </motion.div>
        </div>

        {/* Bottom fade */}
        <div className="absolute bottom-0 left-0 right-0 h-48 bg-gradient-to-t from-background via-background/80 to-transparent pointer-events-none" />
      </section>

      {/* ──────── Sessions Showreel ──────── */}
      <Section className="px-6 md:px-10 py-20 md:py-28">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-10 md:mb-14">
            <div className="inline-flex items-center gap-2 text-[0.45rem] tracking-[0.25em] uppercase text-cyan-400/60 font-medium border border-cyan-400/15 rounded-full px-4 py-1.5 mb-5 bg-cyan-400/[0.04]">
              <Camera size={10} /> Sessions
            </div>
            <h2 className="text-2xl md:text-4xl font-bold font-display tracking-tight text-white">
              Visual <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 to-blue-400">Showreel</span>
            </h2>
            <p className="mt-4 text-sm md:text-base text-text-secondary max-w-xl mx-auto leading-relaxed font-light">
              Hover or tap any frame to watch studio moments, live performances, and behind-the-scenes footage.
            </p>
          </div>

          <DynamicFrameLayout
            frames={VIDEO_FRAMES}
            gapSize={0.8}
            hoverSize={4.5}
            accentColor="#00E5FF"
          />
        </div>
      </Section>

      {/* ──────── Releases ──────── */}
      <Section className="px-6 md:px-10 py-20 md:py-28">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-12">
            <div>
              <span className="text-[0.5rem] tracking-[0.25em] uppercase text-cyan-400/60 font-medium block mb-2">
                — Releases
              </span>
              <h2 className="text-2xl md:text-4xl font-bold font-display tracking-tight text-white">
                Featured Music
              </h2>
            </div>
            <Radio className="hidden md:block w-5 h-5 text-cyan-400/30" />
          </div>

          {/* Type filter */}
          <div className="flex flex-wrap items-center gap-2 mb-8">
            {(['all', 'Album', 'EP', 'Single'] as const).map((f) => (
              <button
                key={f}
                onClick={() => setMusicFilter(f)}
                className={`px-4 py-1.5 rounded-full text-[0.45rem] tracking-[0.2em] uppercase font-medium transition-all duration-300 ${
                  musicFilter === f
                    ? 'bg-cyan-400/15 border border-cyan-400/40 text-cyan-400'
                    : 'border border-[rgba(0,229,255,0.08)] text-text-muted hover:border-cyan-400/20 hover:text-cyan-400/70'
                }`}
              >
                {f === 'all' ? 'All' : f === 'EP' ? 'EPs' : f + 's'}
              </button>
            ))}
          </div>

          {/* Album cards */}
          <div className="grid md:grid-cols-2 gap-6 md:gap-8">
            {albums
              .filter((album) => musicFilter === 'all' || album.type === musicFilter)
              .map((album, i) => (
              <motion.div
                key={album.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{ duration: 0.6, delay: i * 0.1, ease: EASE }}
                className="group rounded-2xl overflow-hidden border border-cyan-400/10 bg-surface-card/50 hover:border-cyan-400/25 transition-all duration-500"
              >
                <div className="flex flex-col sm:flex-row">
                  {/* Cover */}
                  <div className="relative sm:w-48 shrink-0 aspect-square sm:aspect-auto overflow-hidden">
                    <img
                      src={album.cover}
                      alt={album.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0a192f]/70 to-transparent" />
                    <div className="absolute bottom-3 left-3 flex items-center gap-2">
                      <span className="text-[0.4rem] tracking-[0.2em] uppercase px-2 py-1 rounded-full bg-cyan-400/15 border border-cyan-400/30 text-cyan-400 font-medium">
                        {album.type}
                      </span>
                      <span className="text-[0.4rem] tracking-[0.15em] text-text-muted">
                        {album.releaseDate}
                      </span>
                    </div>
                  </div>

                  {/* Info */}
                  <div className="flex-1 p-5">
                    <h3 className="text-lg font-bold font-display text-white group-hover:text-cyan-400 transition-colors duration-300">
                      {album.title}
                    </h3>
                    <p className="text-[0.5rem] tracking-[0.2em] uppercase text-text-muted mt-0.5 mb-3">
                      {album.artist} · {album.genre}
                    </p>
                    <p className="text-xs text-text-secondary/70 mb-4 leading-relaxed">
                      {album.description}
                    </p>

                    {/* Tracklist */}
                    <div className="space-y-1">
                      {album.tracks.map((track, ti) => (
                        <div
                          key={track.id}
                          className="flex items-center justify-between py-1.5 px-3 rounded-lg hover:bg-cyan-400/[0.04] transition-colors duration-200 cursor-pointer group/track"
                        >
                          <div
                            className="flex items-center gap-3 flex-1 min-w-0"
                            onClick={() => {
                              if ((track as any).audioPreviewUrl) {
                                playTrack({
                                  src: (track as any).audioPreviewUrl,
                                  title: track.title,
                                  artist: album.artist,
                                  cover: album.cover,
                                  albumTitle: album.title,
                                })
                              }
                            }}
                          >
                            <span className="w-5 text-[0.5rem] text-text-muted font-mono text-right shrink-0">
                              {String(ti + 1).padStart(2, '0')}
                            </span>
                            <span className="text-sm text-white/80 group-hover/track:text-cyan-400 transition-colors duration-200 truncate">
                              {track.title}
                            </span>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <span className="text-[0.5rem] text-text-muted font-mono">{track.duration}</span>
                            {(track as any).audioPreviewUrl && (
                              <div onClick={e => e.stopPropagation()}>
                                <AudioPlayer
                                  src={(track as any).audioPreviewUrl}
                                  title={track.title}
                                  compact
                                />
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Streaming */}
                    <div className="mt-4 pt-3 border-t border-cyan-400/10 flex items-center gap-3">
                      <span className="text-[0.4rem] tracking-[0.2em] uppercase text-text-muted">Stream:</span>
                      <a href="https://open.spotify.com/artist/Phelixyos" target="_blank" rel="noopener noreferrer" className="group/link text-[0.45rem] tracking-[0.15em] uppercase text-cyan-400/50 hover:text-cyan-400 transition-colors flex items-center gap-1">
                        Spotify <ExternalLink className="w-2.5 h-2.5 transition-transform group-hover/link:translate-x-0.5" />
                      </a>
                      <a href="https://soundcloud.com/Phelixyos" target="_blank" rel="noopener noreferrer" className="group/link text-[0.45rem] tracking-[0.15em] uppercase text-cyan-400/50 hover:text-cyan-400 transition-colors flex items-center gap-1">
                        SoundCloud <ExternalLink className="w-2.5 h-2.5 transition-transform group-hover/link:translate-x-0.5" />
                      </a>
                      <a href="https://music.apple.com/artist/Phelixyos" target="_blank" rel="noopener noreferrer" className="group/link text-[0.45rem] tracking-[0.15em] uppercase text-cyan-400/50 hover:text-cyan-400 transition-colors flex items-center gap-1">
                        Apple Music <ExternalLink className="w-2.5 h-2.5 transition-transform group-hover/link:translate-x-0.5" />
                      </a>
                      <a href="https://phelixyos.bandcamp.com" target="_blank" rel="noopener noreferrer" className="group/link text-[0.45rem] tracking-[0.15em] uppercase text-cyan-400/50 hover:text-cyan-400 transition-colors flex items-center gap-1">
                        Bandcamp <ExternalLink className="w-2.5 h-2.5 transition-transform group-hover/link:translate-x-0.5" />
                      </a>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </Section>

      {/* ──────── Vibe ──────── */}
      <Section className="px-6 md:px-10 pb-28 md:pb-36">
        <div className="max-w-4xl mx-auto text-center">
          {/* Divider ornament */}
          <div className="flex items-center justify-center gap-3 mb-10">
            <span className="h-px w-12 bg-cyan-400/20" />
            <Headphones className="w-5 h-5 text-cyan-400/40" />
            <span className="h-px w-12 bg-cyan-400/20" />
          </div>

          <h2 className="text-3xl md:text-4xl font-bold font-display text-white mb-6">
            The <span className="text-cyan-400">Vibe</span>
          </h2>

          <div className="text-text-secondary max-w-2xl mx-auto space-y-5 leading-relaxed">
            <p>
              Exploring the depths of sound, mixing traditional Ethiopian rhythms with
              futuristic electronic beats to create a unique sonic journey.
            </p>
            <p>
              Each set is a story, a journey through time and space, where the past meets
              the future on the dancefloor. From Addis Ababa to the global stage — the
              frequencies are pushed, the boundaries are broken, and the energy is always elevated.
            </p>
          </div>

          {/* Genre tags */}
          <div className="mt-10 flex flex-wrap justify-center gap-3">
            {['Ethio-House', 'Afro-Tech', 'Deep House', 'Minimal', 'World Music'].map((genre) => (
              <span
                key={genre}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-[0.4rem] tracking-[0.2em] uppercase
                  border border-cyan-400/10 text-cyan-400/50 bg-cyan-400/[0.03]
                  hover:border-cyan-400/25 hover:text-cyan-400 hover:bg-cyan-400/[0.06] transition-all duration-300"
              >
                <Disc3 className="w-3 h-3" />
                {genre}
              </span>
            ))}
          </div>
        </div>
      </Section>
    </div>
  );
};

export default MusicPage;
