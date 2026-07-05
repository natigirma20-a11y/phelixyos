import { Helmet } from 'react-helmet-async'
import { motion, useScroll, useTransform } from 'framer-motion'
import { useRef, useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Calendar, ArrowRight } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import type { DbBlogPost } from '@/lib/supabase'
import { VerticalCutReveal } from '@/components/ui/vertical-cut-reveal'

const EASE = [0.25, 1, 0.5, 1]

const MILESTONES = [
  { year: '2018', title: 'First Release', desc: 'Debut EP "Ethio-House Vol.1" drops — a sound never heard before.' },
  { year: '2019', title: 'Club Tour', desc: '10-city tour across East Africa, packing underground clubs.' },
  { year: '2021', title: 'International', desc: 'First international booking in Berlin. The world takes notice.' },
  { year: '2023', title: 'Festival Circuit', desc: 'Headlining major festivals. Ethio-House goes global.' },
  { year: '2024', title: 'New Chapter', desc: 'Collaborations with global producers. Sound evolves.' },
]

export default function About() {
  const containerRef = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end'],
  })
  const [blogPosts, setBlogPosts] = useState<DbBlogPost[]>([])

  useEffect(() => {
    async function loadPosts() {
      try {
        if (!supabase) return
        const { data } = await supabase
          .from('blog_posts')
          .select('*')
          .eq('published', true)
          .order('created_at', { ascending: false })
          .limit(6)
        if (data) setBlogPosts(data)
      } catch {}
    }
    loadPosts()
  }, [])

  const bgOpacity = useTransform(scrollYProgress, [0, 0.15], [1, 0.6])
  const bgScale = useTransform(scrollYProgress, [0, 0.15], [1, 1.1])

  return (
    <div ref={containerRef} className="relative bg-[#0a192f] min-h-screen">
      <Helmet>
        <title>About — Phelixyos | From Addis to the World</title>
        <meta name="description" content="Born and based in Addis Ababa, Phelixyos is a DJ and producer crafting a sound at the intersection of Ethiopian tradition and global electronic music." />
        <meta property="og:title" content="About — Phelixyos | From Addis to the World" />
        <meta property="og:description" content="From Addis to the world — DJ and producer crafting Ethio-House." />
      </Helmet>
      {/* Hero Section */}
      <div className="relative h-screen flex items-center justify-center overflow-hidden">
        {/* Parallax BG */}
        <motion.div style={{ opacity: bgOpacity, scale: bgScale }} className="absolute inset-0">
          <video
            src="/assets/images/gallery/studio/3045392605602113272.mp4"
            autoPlay
            muted
            loop
            playsInline
            className="w-full h-full object-cover max-h-[50vh] md:max-h-full"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#0a192f]/60 via-[#0a192f]/40 to-[#0a192f]" />
        </motion.div>

        {/* Cyan gradient orbs */}
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-cyan-400/10 rounded-full blur-[120px]" />
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-blue-400/8 rounded-full blur-[100px]" />

        <div className="relative z-10 text-center px-6 max-w-4xl">
          <motion.span
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: EASE }}
            className="text-[0.6rem] tracking-[0.25em] uppercase text-cyan-400 font-medium block mb-4"
          >
            The Artist
          </motion.span>

          <h1 className="text-5xl md:text-8xl font-bold leading-[0.9] tracking-tight font-display">
            <VerticalCutReveal
              splitBy="words"
              staggerDuration={0.1}
              containerClassName="justify-center"
              transition={{ type: "spring", stiffness: 150, damping: 25 }}
            >
              About Phelixyos
            </VerticalCutReveal>
          </h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4, ease: EASE }}
            className="mt-8 text-text-secondary text-lg max-w-xl mx-auto font-light"
          >
            Pioneer &middot; Producer &middot; Storyteller &middot; Addis Ababa
          </motion.p>
        </div>

        {/* Bottom fade */}
        <div className="absolute bottom-0 left-0 right-0 h-48 bg-gradient-to-t from-background via-background/80 to-transparent pointer-events-none z-[5]" />
      </div>

      {/* Quote Block */}
      <section className="relative z-10 px-6 md:px-16 py-24 max-w-5xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-100px' }}
          transition={{ duration: 0.8, ease: EASE }}
          className="border-l-2 border-cyan-400/40 pl-8 md:pl-12"
        >
          <p className="text-2xl md:text-4xl font-light leading-relaxed text-text-primary font-display italic">
            "I don't see myself as a DJ who plays Ethiopian music.
            I see myself as an Ethiopian who <span className="text-cyan-400">speaks the language of the world</span>."
          </p>
          <div className="mt-6 text-text-muted text-xs tracking-[0.2em] uppercase">
            Phelixyos — Pioneer of Ethio-House
          </div>
        </motion.div>
      </section>

      {/* Bio Section */}
      <section className="relative z-10 px-6 md:px-16 pb-24">
        <div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.8, ease: EASE }}
          >
            <span className="text-[0.6rem] tracking-[0.25em] uppercase text-cyan-400 font-medium block mb-4">
              [ The Story ]
            </span>
            <div className="space-y-5 text-text-secondary leading-relaxed text-sm md:text-base">
              <p>
                Phelixyos is one of the founding voices of Ethio-House — a genre he helped define by layering
                pentatonic Ethiopian melodies over deep, rolling house grooves. Born and raised in Addis Ababa,
                he grew up between two worlds: the traditional sound of his grandmother's kitchen radio and the
                European club music seeping through pirated CDs and late-night internet cafés.
              </p>
              <p>
                By 2018, he had found his voice — a bridge between the ancient and the electronic.
                His debut release sent ripples through the underground, and he hasn't stopped since.
              </p>
              <p>
                Today, Phelixyos commands stages across the globe, bringing the spirit of Addis to every
                dancefloor he touches. Every set is a conversation between past and future, tradition and
                innovation, bass and soul.
              </p>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.8, delay: 0.15, ease: EASE }}
            className="relative max-w-xs md:max-w-none mx-auto w-full"
          >
            <div className="aspect-[3/4] rounded-xl overflow-hidden border border-[rgba(0,229,255,0.08)]">
              <img
                src="/assets/images/gallery/3474161247725883589.jpg"
                alt="Phelixyos in studio"
                loading="lazy"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="absolute -bottom-6 -left-6 w-32 h-32 border-l-2 border-t-2 border-cyan-400/30 rounded-tl-xl pointer-events-none" />
          </motion.div>
        </div>
      </section>

      {/* Stats Bar */}
      <section className="relative z-10 border-y border-[rgba(0,229,255,0.06)] py-16">
        <div className="max-w-6xl mx-auto px-6 md:px-16">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            {[
              { num: '50+', label: 'Tracks Released' },
              { num: '100+', label: 'Live Sets' },
              { num: '15+', label: 'Countries' },
              { num: '10M+', label: 'Streams' },
            ].map((stat, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.1, ease: EASE }}
              >
                <div className="text-4xl md:text-5xl font-bold font-display text-cyan-400 mb-1">
                  {stat.num}
                </div>
                <div className="text-[0.55rem] tracking-[0.25em] uppercase text-text-muted">
                  {stat.label}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Milestones Timeline */}
      <section className="relative z-10 px-6 md:px-16 py-24">
        <div className="max-w-4xl mx-auto">
          <motion.span
            className="text-[0.6rem] tracking-[0.25em] uppercase text-cyan-400 font-medium block mb-8 text-center"
          >
            [ Journey ]
          </motion.span>

          <div className="space-y-0">
            {MILESTONES.map((m, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{ duration: 0.6, delay: i * 0.12, ease: EASE }}
                className="relative flex items-start gap-8 pb-12 last:pb-0 group"
              >
                {/* Timeline line */}
                <div className="relative flex flex-col items-center">
                  <div className={`w-3 h-3 rounded-full border-2 border-cyan-400 bg-[#0a192f] z-10 transition-all duration-500 group-hover:bg-cyan-400 group-hover:shadow-[0_0_15px_rgba(0,229,255,0.4)]`} />
                  {i < MILESTONES.length - 1 && (
                    <div className="w-[1px] flex-1 bg-gradient-to-b from-cyan-400/30 to-transparent mt-2" />
                  )}
                </div>

                <div className="flex-1 pb-8">
                  <span className="text-[0.5rem] tracking-[0.3em] uppercase text-cyan-400/60 font-mono">
                    {m.year}
                  </span>
                  <h3 className="text-xl md:text-2xl font-bold mt-1 font-display text-text-primary group-hover:text-cyan-400 transition-colors duration-500">
                    {m.title}
                  </h3>
                  <p className="text-text-secondary text-sm mt-1 max-w-md">
                    {m.desc}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Blog Posts Section */}
      {blogPosts.length > 0 && (
        <section className="relative z-10 px-6 md:px-16 py-24">
          <div className="max-w-6xl mx-auto">
            <motion.span
              className="text-[0.6rem] tracking-[0.25em] uppercase text-cyan-400 font-medium block mb-2 text-center"
            >
              [ Latest ]
            </motion.span>
            <h2 className="text-3xl md:text-5xl font-bold font-display text-center mb-12">
              From the <span className="text-cyan-400">Journal</span>
            </h2>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {blogPosts.map((post, i) => (
                <motion.article
                  key={post.id}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-60px' }}
                  transition={{ duration: 0.6, delay: i * 0.1, ease: EASE }}
                >
                  <Link
                    to={`/blog/${post.slug}`}
                    className="group block rounded-xl overflow-hidden border border-[rgba(0,229,255,0.06)]
                      bg-[#0a192f]/60 backdrop-blur-sm
                      hover:border-cyan-400/20 transition-all duration-500
                      hover:shadow-[0_0_40px_rgba(0,229,255,0.06)]"
                  >
                    {post.cover_url && (
                      <div className="aspect-[16/9] overflow-hidden">
                        <img
                          src={post.cover_url}
                          alt={post.title}
                          loading="lazy"
                          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                        />
                      </div>
                    )}
                    <div className="p-5">
                      <div className="flex items-center gap-3 text-[0.5rem] tracking-[0.2em] uppercase text-text-muted mb-3">
                        <span className="flex items-center gap-1.5">
                          <Calendar className="w-3 h-3" />
                          {new Date(post.created_at).toLocaleDateString('en-US', {
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric',
                          })}
                        </span>
                        {post.tags && post.tags.length > 0 && (
                          <span className="text-cyan-400/60">
                            {post.tags.slice(0, 2).join(' · ')}
                          </span>
                        )}
                      </div>
                      <h3 className="text-lg font-bold font-display text-text-primary group-hover:text-cyan-400 transition-colors duration-300">
                        {post.title}
                      </h3>
                      {post.excerpt && (
                        <p className="text-sm text-text-secondary mt-2 line-clamp-2 leading-relaxed">
                          {post.excerpt}
                        </p>
                      )}
                      <span className="inline-flex items-center gap-1.5 text-[0.55rem] tracking-[0.2em] uppercase text-cyan-400 font-medium mt-4 group-hover:gap-2.5 transition-all duration-300">
                        Read More <ArrowRight className="w-3 h-3" />
                      </span>
                    </div>
                  </Link>
                </motion.article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* CTA */}
      <section className="relative z-10 px-6 md:px-16 py-20 text-center border-t border-[rgba(0,229,255,0.06)]">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, ease: EASE }}
        >
          <h2 className="text-3xl md:text-5xl font-bold font-display mb-8">
            Let's Make <span className="text-cyan-400">History</span>
          </h2>
          <div className="flex items-center justify-center gap-4 flex-wrap">
            <Link
              to="/booking"
              className="inline-flex items-center gap-3 px-8 py-4 rounded-full
                bg-cyan-400 text-[#0a192f] font-semibold
                text-xs tracking-[0.2em] uppercase no-underline
                hover:shadow-[0_0_40px_rgba(0,229,255,0.3)]
                transition-all duration-500"
            >
              Book Now
            </Link>
            <Link
              to="/events"
              className="inline-flex items-center gap-3 px-8 py-4 rounded-full
                border border-cyan-400/30 text-cyan-400
                text-xs tracking-[0.2em] uppercase no-underline font-medium
                hover:bg-cyan-400/10 transition-all duration-500"
            >
              Upcoming Events
            </Link>
          </div>
        </motion.div>
      </section>
    </div>
  )
}
