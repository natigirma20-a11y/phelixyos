import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { supabase } from '@/lib/supabase'
import type { DbBlogPost } from '@/lib/supabase'
import { Calendar, ArrowRight, Tag } from 'lucide-react'

const EASE = [0.25, 1, 0.5, 1]

const FALLBACK_POSTS = [
  { id: '1', title: 'Welcome to Phelixyos', slug: 'welcome', content: 'Welcome to the journey.', excerpt: 'The journey begins.', cover_url: '', author: 'Phelixyos', published: true, featured: true, tags: ['news'], created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
]

export default function BlogPage() {
  const [posts, setPosts] = useState<DbBlogPost[]>([])
  const [loading, setLoading] = useState(true)
  const [blogSearch, setBlogSearch] = useState('')
  const [visibleCount, setVisibleCount] = useState(6)

  useEffect(() => {
    async function load() {
      try {
        if (!supabase) { setPosts(FALLBACK_POSTS); return }
        const { data } = await supabase
          .from('blog_posts')
          .select('*')
          .eq('published', true)
          .order('created_at', { ascending: false })
        setPosts(data && data.length > 0 ? data : FALLBACK_POSTS)
      } catch { setPosts(FALLBACK_POSTS) }
      setLoading(false)
    }
    load()
  }, [])

  const filteredPosts = posts.filter(p =>
    !blogSearch || p.title.toLowerCase().includes(blogSearch.toLowerCase()) ||
    (p.excerpt && p.excerpt.toLowerCase().includes(blogSearch.toLowerCase())) ||
    (p.tags && p.tags.some(t => t.toLowerCase().includes(blogSearch.toLowerCase())))
  )

  const featured = filteredPosts.find(p => p.featured)
  const rest = filteredPosts.filter(p => !p.featured).slice(0, visibleCount)

  return (
    <section className="relative z-10 min-h-screen bg-[#0a192f] pt-32 pb-20 px-6 md:px-10">
      <div className="fixed top-0 left-1/4 w-[600px] h-[600px] bg-cyan-400/4 rounded-full blur-[150px] pointer-events-none" />

      <div className="relative max-w-5xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: EASE }}
          className="mb-12"
        >
          <span className="text-[0.5rem] tracking-[0.25em] uppercase text-cyan-400/80 font-medium block mb-3">
            [ Journal ]
          </span>
          <h1 className="text-4xl md:text-6xl font-bold font-display tracking-tight text-white">
            The <span className="text-cyan-400">Blog</span>
          </h1>
          <p className="mt-3 text-text-secondary max-w-lg text-sm font-light">
            News, releases, and stories from the Ethio-House movement.
          </p>
        </motion.div>

        {/* Search */}
        <div className="relative max-w-xs mb-10">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted text-xs">🔍</span>
          <input
            type="text"
            placeholder="Search posts..."
            value={blogSearch}
            onChange={(e) => setBlogSearch(e.target.value)}
            className="w-full bg-[rgba(0,229,255,0.04)] border border-[rgba(0,229,255,0.1)] rounded-full pl-8 pr-4 py-2 text-xs text-white/80 placeholder:text-text-muted focus:outline-none focus:border-cyan-400/30 transition-colors"
          />
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="w-6 h-6 border-2 border-cyan-400/30 border-t-cyan-400 rounded-full animate-spin" />
          </div>
        ) : (
          <>
            {/* Featured Post */}
            {featured && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.1, ease: EASE }}
              >
                <Link to={`/blog/${featured.slug}`} className="group block mb-12">
                  <div className="relative rounded-2xl border border-cyan-400/10 bg-surface-card/30 overflow-hidden hover:border-cyan-400/25 transition-all duration-500">
                    {featured.cover_url && (
                      <div className="h-48 md:h-64 overflow-hidden">
                        <img src={featured.cover_url} alt={featured.title}
                          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
                      </div>
                    )}
                    <div className="p-6 md:p-8">
                      <div className="flex items-center gap-2 mb-3">
                        <span className="text-[0.35rem] tracking-[0.2em] uppercase text-cyan-400 bg-cyan-400/10 rounded-full px-2.5 py-1">Featured</span>
                        <span className="text-[0.35rem] text-text-muted flex items-center gap-1"><Calendar className="w-3 h-3" /> {new Date(featured.created_at).toLocaleDateString()}</span>
                      </div>
                      <h2 className="text-2xl md:text-3xl font-bold font-display text-white group-hover:text-cyan-400 transition-colors duration-300">{featured.title}</h2>
                      {featured.excerpt && <p className="mt-2 text-sm text-text-secondary">{featured.excerpt}</p>}
                      <div className="mt-4 flex items-center gap-2 text-[0.4rem] tracking-[0.15em] uppercase text-cyan-400 group-hover:gap-3 transition-all">
                        Read More <ArrowRight className="w-3.5 h-3.5" />
                      </div>
                    </div>
                  </div>
                </Link>
              </motion.div>
            )}

            {/* Post Grid */}
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
              {rest.map((post, i) => (
                <motion.div
                  key={post.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.1 + i * 0.05, ease: EASE }}
                >
                  <Link to={`/blog/${post.slug}`} className="group block h-full">
                    <div className="rounded-xl border border-cyan-400/10 bg-surface-card/30 p-5 h-full hover:border-cyan-400/20 transition-all duration-300 flex flex-col">
                      {post.cover_url && (
                        <div className="h-32 -mx-5 -mt-5 mb-4 overflow-hidden rounded-t-xl">
                          <img src={post.cover_url} alt={post.title}
                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                        </div>
                      )}
                      <div className="flex items-center gap-2 mb-2 text-[0.3rem] text-text-muted">
                        <Calendar className="w-3 h-3" />
                        <span>{new Date(post.created_at).toLocaleDateString()}</span>
                        {post.author && <span>· {post.author}</span>}
                      </div>
                      <h3 className="text-sm font-bold font-display text-white group-hover:text-cyan-400 transition-colors duration-300">{post.title}</h3>
                      {post.excerpt && <p className="mt-1 text-xs text-text-secondary flex-1">{post.excerpt}</p>}
                      {post.tags && post.tags.length > 0 && (
                        <div className="flex items-center gap-1.5 mt-3 flex-wrap">
                          {post.tags.map(t => (
                            <span key={t} className="text-[0.3rem] tracking-[0.1em] uppercase text-cyan-400/60 bg-cyan-400/8 rounded-full px-2 py-0.5 flex items-center gap-1">
                              <Tag className="w-2 h-2" /> {t}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>

            {/* Load More */}
            {rest.length >= visibleCount && filteredPosts.length > visibleCount && (
              <div className="text-center mt-10">
                <button
                  onClick={() => setVisibleCount(prev => prev + 6)}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-cyan-400/20 text-cyan-400/70 text-[0.45rem] tracking-[0.2em] uppercase font-medium hover:border-cyan-400/40 hover:text-cyan-400 transition-all duration-300"
                >
                  Load More
                </button>
              </div>
            )}

            {filteredPosts.length === 0 && !loading && (
              <div className="text-center py-20">
                <p className="text-text-muted text-sm">
                  {blogSearch ? `No posts matching "${blogSearch}".` : 'No posts yet. Check back soon!'}
                </p>
                {blogSearch && (
                  <button onClick={() => setBlogSearch('')} className="mt-3 text-[0.4rem] tracking-[0.2em] uppercase text-cyan-400/50 hover:text-cyan-400 transition-colors">
                    Clear search
                  </button>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </section>
  )
}
