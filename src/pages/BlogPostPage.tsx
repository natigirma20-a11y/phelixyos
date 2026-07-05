import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { useParams, Link } from 'react-router-dom'
import { supabase } from '@/lib/supabase'
import type { DbBlogPost } from '@/lib/supabase'
import { Calendar, ArrowLeft, Tag, User } from 'lucide-react'

const EASE = [0.25, 1, 0.5, 1]

export default function BlogPostPage() {
  const { slug } = useParams()
  const [post, setPost] = useState<DbBlogPost | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      if (!slug) return
      try {
        if (!supabase) { setLoading(false); return }
        const { data } = await supabase
          .from('blog_posts')
          .select('*')
          .eq('slug', slug)
          .eq('published', true)
          .single()
        setPost(data)
      } catch { setPost(null) }
      setLoading(false)
    }
    load()
  }, [slug])

  if (loading) {
    return (
      <section className="relative z-10 min-h-screen bg-[#0a192f] pt-32 pb-20 px-6 md:px-10">
        <div className="max-w-3xl mx-auto flex items-center justify-center py-20">
          <div className="w-6 h-6 border-2 border-cyan-400/30 border-t-cyan-400 rounded-full animate-spin" />
        </div>
      </section>
    )
  }

  if (!post) {
    return (
      <section className="relative z-10 min-h-screen bg-[#0a192f] pt-32 pb-20 px-6 md:px-10">
        <div className="fixed top-0 left-1/4 w-[600px] h-[600px] bg-cyan-400/4 rounded-full blur-[150px] pointer-events-none" />
        <div className="max-w-3xl mx-auto text-center py-20">
          <h1 className="text-2xl font-bold font-display text-white mb-4">Post Not Found</h1>
          <p className="text-text-muted text-sm mb-6">The post you're looking for doesn't exist or has been removed.</p>
          <Link to="/blog" className="text-[0.4rem] tracking-[0.2em] uppercase text-cyan-400 hover:text-cyan-300 transition-colors inline-flex items-center gap-2">
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Blog
          </Link>
        </div>
      </section>
    )
  }

  return (
    <section className="relative z-10 min-h-screen bg-[#0a192f] pt-32 pb-20 px-6 md:px-10">
      <div className="fixed top-0 left-1/4 w-[600px] h-[600px] bg-cyan-400/4 rounded-full blur-[150px] pointer-events-none" />

      <div className="relative max-w-3xl mx-auto">
        {/* Back link */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mb-8">
          <Link to="/blog" className="text-[0.4rem] tracking-[0.2em] uppercase text-cyan-400 hover:text-cyan-300 transition-colors inline-flex items-center gap-2">
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Blog
          </Link>
        </motion.div>

        {/* Cover */}
        {post.cover_url && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: EASE }}
            className="rounded-2xl overflow-hidden mb-8"
          >
            <img src={post.cover_url} alt={post.title} className="w-full h-64 md:h-80 object-cover" />
          </motion.div>
        )}

        {/* Meta */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1, ease: EASE }}
          className="flex items-center gap-4 mb-4 text-[0.35rem] text-text-muted"
        >
          <span className="flex items-center gap-1"><Calendar className="w-3 h-3" /> {new Date(post.created_at).toLocaleDateString()}</span>
          {post.author && <span className="flex items-center gap-1"><User className="w-3 h-3" /> {post.author}</span>}
          {post.tags && post.tags.map(t => (
            <span key={t} className="flex items-center gap-1 text-cyan-400/60"><Tag className="w-3 h-3" /> {t}</span>
          ))}
        </motion.div>

        {/* Title */}
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.15, ease: EASE }}
          className="text-3xl md:text-5xl font-bold font-display tracking-tight text-white mb-6"
        >
          {post.title}
        </motion.h1>

        {/* Content */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2, ease: EASE }}
          className="prose prose-invert max-w-none"
        >
          {post.content ? (
            <div className="text-sm text-text-secondary leading-relaxed space-y-4 whitespace-pre-wrap">
              {post.content}
            </div>
          ) : (
            <p className="text-text-muted italic">No content yet.</p>
          )}
        </motion.div>
      </div>
    </section>
  )
}
