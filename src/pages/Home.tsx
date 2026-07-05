import { useEffect, useRef, useState } from 'react'
import { Helmet } from 'react-helmet-async'
import { motion, useScroll, useSpring, useTransform, useInView } from 'framer-motion'
import { MinimalistHero } from '@/components/ui/minimalist-hero'
import { Link } from 'react-router-dom'
import {
  Headphones, ArrowDown, Play, Calendar, MapPin,
  Disc3, ExternalLink, Radio, Quote, Music, Star,
  Instagram, Twitter, MessageCircle, Sparkles,
} from 'lucide-react'
import udoBg from '/assets/background/udo.png'
import { useSupabaseData } from '@/lib/use-supabase-data'

const EASE = [0.25, 1, 0.5, 1] as const

/* ─── Featured release ─── */
const FALLBACK_FEATURED = {
  title: 'Berlin Sessions',
  type: 'Album',
  year: '2023',
  cover: '/assets/images/gallery/3648384432541751432_3648384421460314113.jpg',
  tracks: [
    'Arrival', 'Concrete Jungle', 'Spätkauf Stories', 'Return to Addis',
  ],
}

/* ─── Next event ─── */
const FALLBACK_nextEvent = {
  date: 'JUN 28',
  title: 'Zuret Summer Sessions',
  venue: 'Zuret Lounge, Addis Ababa',
  genre: 'Ethio-House / Afro-Tech',
}

/* ─── Quick nav items ─── */
const QUICK_LINKS = [
  { to: '/music', label: 'Music', icon: Disc3, desc: 'Albums, EPs & tracks' },
  { to: '/events', label: 'Events', icon: Radio, desc: 'Upcoming shows & tours' },
  { to: '/gallery', label: 'Gallery', icon: Headphones, desc: 'Moments from the journey' },
  { to: '/booking', label: 'Booking', icon: Calendar, desc: 'Book Phelixyos for your event' },
]

/* ─── Press quotes ─── */
const FALLBACK_PRESS = [
  { quote: 'A sound that bridges continents — pentatonic tradition meets the 4/4 kick.',
    source: 'Resident Advisor', },
  { quote: 'Phelixyos is redefining what Ethiopian electronic music sounds like.',
    source: 'The Fader', },
  { quote: 'One of the most exciting live acts to come out of East Africa in years.',
    source: 'Mixmag', },
]

/* ─── Social feed mock ─── */
const SOCIAL_POSTS = [
  { platform: 'Instagram', handle: '@phelixyos', text: 'Studio late nights. New music loading...', icon: Instagram, time: '2h' },
  { platform: 'Twitter', handle: '@phelixyos', text: 'Addis — the energy last night was unreal. Thank you.', icon: Twitter, time: '6h' },
  { platform: 'Instagram', handle: '@phelixyos', text: 'Vinyl dig in Merkato. Found some gems.', icon: Instagram, time: '1d' },
  { platform: 'Twitter', handle: '@phelixyos', text: 'Berlin next week. See you on the dancefloor.', icon: Twitter, time: '2d' },
]

/* ─── Streaming platforms ─── */
const STREAM_PLATFORMS = [
  { name: 'Spotify', href: '#', color: 'text-green-400' },
  { name: 'SoundCloud', href: '#', color: 'text-orange-400' },
  { name: 'Apple Music', href: '#', color: 'text-pink-400' },
  { name: 'Bandcamp', href: '#', color: 'text-cyan-400' },
]

/* ─── Animated Counter ─── */
function AnimatedCounter({ value, suffix = '' }: { value: string; suffix?: string }) {
  const num = parseInt(value.replace(/[^0-9]/g, ''))
  const hasPlus = value.includes('+')
  const ref = useRef<HTMLSpanElement>(null)
  const isInView = useInView(ref, { once: true, margin: '-40px' })
  const [displayed, setDisplayed] = useState(0)

  useEffect(() => {
    if (!isInView) return
    let start = 0
    const duration = 1500
    const step = Math.ceil(num / (duration / 16))
    const timer = setInterval(() => {
      start += step
      if (start >= num) {
        setDisplayed(num)
        clearInterval(timer)
      } else {
        setDisplayed(start)
      }
    }, 16)
    return () => clearInterval(timer)
  }, [isInView, num])

  return (
    <span ref={ref} className="block font-display text-3xl font-bold tracking-tight text-white/90 md:text-4xl">
      {displayed}{hasPlus ? '+' : ''}{suffix}
    </span>
  )
}

/* ─── Section wrapper ─── */
function Section({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-80px' }}
      transition={{ duration: 0.7, ease: EASE }}
      className={`relative z-10 px-6 md:px-10 ${className}`}
    >
      {children}
    </motion.section>
  )
}

export default function Home() {
  const { data: releases } = useSupabaseData('releases', { fallback: [], deps: [] })
  const { data: events } = useSupabaseData('events', { fallback: [], deps: [] })
  const featured = releases.length > 0 ? releases[0] : FALLBACK_FEATURED
  const nextEvent = events.length > 0 ? events[0] : FALLBACK_nextEvent
  const pressQuotes = FALLBACK_PRESS
  const { scrollYProgress, scrollY } = useScroll()
  const scaleX = useSpring(scrollYProgress, { stiffness: 200, damping: 30 })
  const heroOpacity = useTransform(scrollY, [0, 400], [1, 0.3])
  const heroParallax = useTransform(scrollY, [0, 400], [0, 80])

  return (
    <div className="relative z-10">
      <Helmet>
        <title>Phelixyos — Ethio-House DJ / Producer | Addis Ababa</title>
        <meta name="description" content="Phelixyos blends traditional Ethiopian pentatonic melodies with deep house, techno, and Afro-tech. From Addis Ababa to the world." />
        <meta property="og:title" content="Phelixyos — Ethio-House DJ / Producer" />
        <meta property="og:description" content="Pushing frequencies and breaking boundaries. Every set is a journey." />
        <meta property="og:type" content="website" />
        <meta property="og:image" content="/assets/logo/og-image.png" />
      </Helmet>
      {/* ═══ SCROLL PROGRESS BAR ═══ */}
      <motion.div
        style={{ scaleX }}
        className="fixed top-0 left-0 right-0 z-50 h-[2px] origin-left bg-gradient-to-r from-cyan-400 to-blue-400"
      />

      {/* ═══ HERO ═══ */}
      <MinimalistHero
        logoText="Phelixyos"
        mainText="Pushing frequencies and breaking boundaries. Every set is a journey — every track, a statement."
        readMoreLink="/about"
        imageSrc={udoBg}
        imageAlt="Phelixyos — DJ / Producer, Addis Ababa"
        overlayText={{ part1: 'Push the', part2: 'Frequency.' }}
        hideHeader
        useShaderBackground
      />

      {/* ═══ TAGLINE + CTA ═══ */}
      <motion.section
        style={{ opacity: heroOpacity, y: heroParallax }}
        className="relative z-10 -mt-32 flex flex-col items-center px-6 pb-16 pt-48 text-center"
      >
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, ease: EASE, delay: 0.4 }}
          className="mb-12 flex flex-col items-center gap-3"
        >
          <motion.div
            animate={{ y: [0, 6, 0] }}
            transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-cyan-400/20 text-cyan-400/60"
          >
            <ArrowDown className="h-4 w-4" />
          </motion.div>
        </motion.div>

        <motion.p
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, ease: EASE }}
          className="max-w-2xl text-balance text-lg leading-relaxed tracking-wide text-text-secondary md:text-xl"
        >
          Ethio-House from Addis Ababa — blending tradition with the future,
          one frequency at a time.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, scaleX: 0 }}
          whileInView={{ opacity: 1, scaleX: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, ease: EASE, delay: 0.2 }}
          className="my-12 h-px w-16 origin-center bg-cyan-400/40"
        />

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, ease: EASE, delay: 0.4 }}
        >
          <Link
            to="/about"
            className="group inline-flex items-center gap-3 rounded-full border border-cyan-400/30 px-7 py-3 text-[0.65rem] font-semibold uppercase tracking-[0.25em] text-cyan-400 transition-all duration-500 hover:border-cyan-400/60 hover:bg-cyan-400/10 hover:shadow-[0_0_40px_rgba(0,229,255,0.12)]"
          >
            <Headphones className="h-3.5 w-3.5 transition-transform duration-300 group-hover:rotate-12" />
            <span>Experience the sound</span>
          </Link>
        </motion.div>
      </motion.section>

      {/* ═══ QUICK NAV — 4 cards ═══ */}
      <Section className="pb-8 md:pb-12">
        <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
          {QUICK_LINKS.map((link, i) => {
            const Icon = link.icon
            return (
              <Link
                key={link.to}
                to={link.to}
                className="group rounded-2xl border border-cyan-400/10 bg-surface-card/40 p-5 md:p-6 text-center hover:border-cyan-400/25 hover:bg-surface-card/70 transition-all duration-500"
              >
                <Icon className="w-6 h-6 mx-auto text-cyan-400/60 group-hover:text-cyan-400 transition-colors duration-300" />
                <h3 className="mt-3 text-sm font-bold font-display text-white/90 group-hover:text-cyan-400 transition-colors duration-300">
                  {link.label}
                </h3>
                <p className="mt-1 text-[0.4rem] tracking-[0.2em] uppercase text-text-muted">
                  {link.desc}
                </p>
              </Link>
            )
          })}
        </div>
      </Section>

      {/* ═══ featured RELEASE + NEXT EVENT ═══ */}
      <Section className="pb-16 md:pb-20">
        <div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-6 md:gap-8">
          {/* Featured Release */}
          <div className="group rounded-2xl border border-cyan-400/10 bg-surface-card/40 overflow-hidden hover:border-cyan-400/25 transition-all duration-500">
            <div className="flex flex-col sm:flex-row">
              <div className="relative sm:w-40 shrink-0 aspect-square sm:aspect-auto overflow-hidden">
                <img
                  src={featured.cover}
                  alt={featured.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0a192f]/70 to-transparent" />
                <div className="absolute bottom-2 left-2">
                  <span className="text-[0.4rem] tracking-[0.2em] uppercase px-2 py-1 rounded-full bg-cyan-400/15 border border-cyan-400/30 text-cyan-400 font-medium">
                    {featured.type}
                  </span>
                </div>
              </div>
              <div className="flex-1 p-4 md:p-5">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-base font-bold font-display text-white group-hover:text-cyan-400 transition-colors duration-300">
                    {featured.title}
                  </h3>
                  <span className="text-[0.4rem] text-text-muted">{featured.year}</span>
                </div>
                <div className="space-y-1">
                  {featured.tracks.map((track, ti) => (
                    <div key={ti} className="flex items-center gap-2 py-1 px-2 rounded-lg hover:bg-cyan-400/[0.04] transition-colors cursor-pointer group/track">
                      <span className="w-4 text-[0.45rem] text-text-muted font-mono text-right">{String(ti + 1).padStart(2, '0')}</span>
                      <span className="text-xs text-white/70 group-hover/track:text-cyan-400 transition-colors">{track}</span>
                      <Play className="w-2.5 h-2.5 ml-auto text-text-muted group-hover/track:text-cyan-400 transition-colors" />
                    </div>
                  ))}
                </div>
                <Link
                  to="/music"
                  className="mt-3 inline-flex items-center gap-1.5 text-[0.45rem] tracking-[0.15em] uppercase text-cyan-400/50 hover:text-cyan-400 transition-colors"
                >
                  Full discography <ExternalLink className="w-2.5 h-2.5" />
                </Link>
              </div>
            </div>
          </div>

          {/* Next Event */}
          <div className="group rounded-2xl border border-cyan-400/10 bg-surface-card/40 p-5 md:p-6 hover:border-cyan-400/25 transition-all duration-500 flex flex-col justify-between">
            <div>
              <div className="inline-flex items-center gap-2 text-[0.45rem] tracking-[0.25em] uppercase text-cyan-400/50 font-medium border border-cyan-400/15 rounded-full px-3 py-1 mb-4 bg-cyan-400/[0.04]">
                <Calendar size={10} /> Next Show
              </div>
              <span className="block text-[0.55rem] tracking-[0.2em] uppercase text-cyan-400/70 font-medium mb-1">
                {nextEvent.date}
              </span>
              <h3 className="text-lg font-bold font-display text-white group-hover:text-cyan-400 transition-colors duration-300">
                {nextEvent.title}
              </h3>
              <div className="mt-3 space-y-2">
                <div className="flex items-center gap-2 text-text-muted">
                  <MapPin className="w-3 h-3" />
                  <span className="text-xs">{nextEvent.venue}</span>
                </div>
                <div className="flex items-center gap-2 text-text-muted">
                  <Disc3 className="w-3 h-3" />
                  <span className="text-xs">{nextEvent.genre}</span>
                </div>
              </div>
            </div>
            <Link
              to="/events"
              className="mt-5 inline-flex items-center gap-1.5 text-[0.45rem] tracking-[0.15em] uppercase text-cyan-400/50 hover:text-cyan-400 transition-colors"
            >
              All events <ExternalLink className="w-2.5 h-2.5" />
            </Link>
          </div>
        </div>
      </Section>

      {/* ═══ STATS ═══ */}
      <Section className="pb-16 md:pb-20">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, ease: EASE }}
            className="flex flex-wrap justify-center gap-x-14 gap-y-6"
          >
            {[
              { label: 'Tracks', value: '50+' },
              { label: 'Live Sets', value: '100+' },
              { label: 'Countries', value: '15+' },
              { label: 'Albums & EPs', value: '2' },
            ].map(({ label, value }) => (
              <div key={label} className="text-center">
                <AnimatedCounter value={value} />
                <span className="mt-1 block text-[0.55rem] uppercase tracking-[0.2em] text-text-muted">
                  {label}
                </span>
              </div>
            ))}
          </motion.div>
        </div>
      </Section>

      {/* ═══ ARTIST BIO ═══ */}
      <Section className="pb-16 md:pb-20">
        <div className="max-w-6xl mx-auto">
          <div className="grid md:grid-cols-2 gap-10 md:gap-16 items-center">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7, ease: EASE }}
            >
              <span className="text-[0.5rem] tracking-[0.25em] uppercase text-cyan-400/60 font-medium block mb-3">
                — The Story
              </span>
              <h2 className="text-2xl md:text-4xl font-bold font-display tracking-tight text-white mb-6">
                From Addis to the{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 to-blue-400">World</span>
              </h2>
              <div className="space-y-4 text-text-secondary leading-relaxed text-sm md:text-base">
                <p>
                  Born and based in Addis Ababa, Phelixyos is a DJ and producer
                  crafting a sound that sits at the intersection of Ethiopian tradition
                  and global electronic music. Drawing from the ancient pentatonic
                  scales of the Ethiopian highlands and the rolling grooves of house
                  and techno, every track is a conversation between past and future.
                </p>
                <p>
                  From underground clubs in Addis to festival stages in Berlin and
                  beyond, the mission is simple: push frequencies, break boundaries,
                  and make people move.
                </p>
              </div>
              <Link
                to="/about"
                className="mt-6 inline-flex items-center gap-2 text-[0.5rem] tracking-[0.2em] uppercase text-cyan-400/50 hover:text-cyan-400 transition-colors"
              >
                Read the full story <ExternalLink className="w-3 h-3" />
              </Link>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7, ease: EASE, delay: 0.15 }}
              className="relative aspect-[4/3] rounded-2xl overflow-hidden border border-cyan-400/10"
            >
              <img
                src="/assets/images/gallery/live performance/3472895352940632310_3472895340206676035.jpg"
                alt="Phelixyos Live"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0a192f]/60 to-transparent" />
              <div className="absolute bottom-4 left-4 flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
                <span className="text-[0.4rem] tracking-[0.2em] uppercase text-white/70">Live energy</span>
              </div>
            </motion.div>
          </div>
        </div>
      </Section>

      {/* ═══ LISTEN / STREAMING ═══ */}
      <Section className="pb-16 md:pb-20">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-10">
            <span className="text-[0.5rem] tracking-[0.25em] uppercase text-cyan-400/60 font-medium block mb-3">
              — Listen
            </span>
            <h2 className="text-2xl md:text-4xl font-bold font-display tracking-tight text-white">
              Find the <span className="text-cyan-400">Music</span>
            </h2>
          </div>

          {/* Streaming platform badges */}
          <div className="flex flex-wrap justify-center gap-4">
            {STREAM_PLATFORMS.map((platform) => (
              <a
                key={platform.name}
                href={platform.href}
                className="group flex items-center gap-3 rounded-xl border border-cyan-400/10 bg-surface-card/40 px-6 py-4 hover:border-cyan-400/25 hover:bg-surface-card/70 transition-all duration-500"
              >
                <Music className={`w-5 h-5 ${platform.color} transition-transform duration-300 group-hover:scale-110`} />
                <span className="text-sm font-medium text-white/80 group-hover:text-white transition-colors">
                  {platform.name}
                </span>
                <ExternalLink className="w-3 h-3 text-text-muted group-hover:text-cyan-400 transition-colors" />
              </a>
            ))}
          </div>
        </div>
      </Section>

      {/* ═══ pressQuotes QUOTES ═══ */}
      <Section className="pb-16 md:pb-20">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-10">
            <span className="text-[0.5rem] tracking-[0.25em] uppercase text-cyan-400/60 font-medium block mb-3">
              — Press
            </span>
            <h2 className="text-2xl md:text-4xl font-bold font-display tracking-tight text-white">
              What They're <span className="text-cyan-400">Saying</span>
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-5 md:gap-6">
            {pressQuotes.map((item, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ duration: 0.6, delay: i * 0.1, ease: EASE }}
                className="rounded-2xl border border-cyan-400/10 bg-surface-card/40 p-6 hover:border-cyan-400/25 transition-all duration-500"
              >
                <Quote className="w-6 h-6 text-cyan-400/30 mb-4" />
                <p className="text-sm text-text-secondary leading-relaxed italic mb-4">
                  &ldquo;{item.quote}&rdquo;
                </p>
                <span className="text-[0.4rem] tracking-[0.2em] uppercase text-cyan-400/50 font-medium">
                  — {item.source}
                </span>
              </motion.div>
            ))}
          </div>
        </div>
      </Section>

      {/* ═══ SOCIAL FEED ═══ */}
      <Section className="pb-16 md:pb-20">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center justify-between mb-8">
            <div>
              <span className="text-[0.5rem] tracking-[0.25em] uppercase text-cyan-400/60 font-medium block mb-2">
                — Latest
              </span>
              <h2 className="text-xl md:text-3xl font-bold font-display tracking-tight text-white">
                From the <span className="text-cyan-400">Feed</span>
              </h2>
            </div>
            <a
              href="https://instagram.com/Phelixyos"
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:inline-flex items-center gap-2 text-[0.45rem] tracking-[0.2em] uppercase text-cyan-400/50 hover:text-cyan-400 transition-colors"
            >
              Follow <ExternalLink className="w-2.5 h-2.5" />
            </a>
          </div>

          <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-4">
            {SOCIAL_POSTS.map((post, i) => {
              const Icon = post.icon
              return (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-40px' }}
                  transition={{ duration: 0.5, delay: i * 0.08, ease: EASE }}
                  className="rounded-2xl border border-cyan-400/10 bg-surface-card/40 p-5 hover:border-cyan-400/25 transition-all duration-500 group"
                >
                  <div className="flex items-center gap-2 mb-3">
                    <Icon className="w-3.5 h-3.5 text-cyan-400/60" />
                    <span className="text-[0.4rem] tracking-[0.15em] uppercase text-text-muted">{post.platform}</span>
                    <span className="ml-auto text-[0.4rem] text-text-muted">{post.time}</span>
                  </div>
                  <p className="text-xs text-text-secondary leading-relaxed group-hover:text-white/80 transition-colors">
                    {post.text}
                  </p>
                  <div className="mt-3 flex items-center gap-2 text-text-muted">
                    <span className="text-[0.4rem]">{post.handle}</span>
                    <Sparkles className="w-2.5 h-2.5 text-cyan-400/30" />
                  </div>
                </motion.div>
              )
            })}
          </div>

          <div className="mt-6 text-center sm:hidden">
            <a
              href="https://instagram.com/Phelixyos"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-[0.45rem] tracking-[0.2em] uppercase text-cyan-400/50 hover:text-cyan-400 transition-colors"
            >
              Follow on Instagram <ExternalLink className="w-2.5 h-2.5" />
            </a>
          </div>
        </div>
      </Section>

      {/* ═══ CLOSING ═══ */}
      <Section className="pb-28 md:pb-36">
        <div className="max-w-4xl mx-auto text-center">
          <div className="flex items-center justify-center gap-3 mb-8">
            <span className="h-px w-12 bg-cyan-400/20" />
            <Headphones className="w-5 h-5 text-cyan-400/40" />
            <span className="h-px w-12 bg-cyan-400/20" />
          </div>
          <motion.p
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 1, ease: EASE }}
            className="text-xs tracking-[0.3em] uppercase text-text-muted/50"
          >
            Every frequency tells a story
          </motion.p>
        </div>
      </Section>
    </div>
  )
}
