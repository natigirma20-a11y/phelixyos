import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, Edit, Trash2, FileText, Eye, EyeOff, Star, Tag } from 'lucide-react'
import { useAdmin, generateId, type BlogPost } from '@/lib/admin-store'
import { useBlogSync } from '@/lib/supabase-sync'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Input } from '@/components/ui/input'

const EASE = [0.25, 1, 0.5, 1]

const POST_DEFAULTS: Omit<BlogPost, 'id' | 'createdAt'> = {
  title: '', slug: '', content: '', excerpt: '', cover: '',
  author: 'Phelixyos', published: false, featured: false, tags: [], updatedAt: '',
}

export default function AdminBlog() {
  const { state } = useAdmin()
  const { addPost, updatePost, removePost } = useBlogSync()
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState<Omit<BlogPost, 'id' | 'createdAt'>>(POST_DEFAULTS)
  const [tagInput, setTagInput] = useState('')

  const openNew = () => {
    setForm(POST_DEFAULTS)
    setEditingId(null)
    setShowForm(true)
    setTagInput('')
  }

  const openEdit = (post: BlogPost) => {
    setForm({
      title: post.title, slug: post.slug, content: post.content, excerpt: post.excerpt,
      cover: post.cover, author: post.author, published: post.published,
      featured: post.featured, tags: post.tags, updatedAt: post.updatedAt,
    })
    setEditingId(post.id)
    setShowForm(true)
  }

  const generateSlug = (title: string) =>
    title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

  const handleSave = async () => {
    if (!form.title || !form.slug) return
    const slug = form.slug || generateSlug(form.title)
    const now = new Date().toISOString()

    if (editingId) {
      await updatePost({
        ...form, id: editingId, slug, createdAt: state.blogPosts.find(p => p.id === editingId)?.createdAt || now, updatedAt: now,
      } as BlogPost)
    } else {
      await addPost({
        ...form, id: generateId(), slug, createdAt: now, updatedAt: now,
      } as BlogPost)
    }
    setShowForm(false)
  }

  const addTag = () => {
    const t = tagInput.trim()
    if (t && !form.tags.includes(t)) {
      setForm({ ...form, tags: [...form.tags, t] })
    }
    setTagInput('')
  }

  const removeTag = (tag: string) => {
    setForm({ ...form, tags: form.tags.filter(t => t !== tag) })
  }

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-bold font-display text-white">Blog Posts</h2>
          <p className="text-[0.5rem] tracking-[0.2em] uppercase text-text-muted mt-1">
            {state.blogPosts.length} posts ({state.blogPosts.filter(p => p.published).length} published)
          </p>
        </div>
        <Button variant="default" size="sm" onClick={openNew} className="flex items-center gap-2">
          <Plus className="w-4 h-4" /> New Post
        </Button>
      </div>

      {/* Form Modal */}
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
                <label className="text-[0.4rem] tracking-[0.2em] uppercase text-text-muted block mb-1.5">Title *</label>
                <Input
                  value={form.title}
                  onChange={e => setForm({ ...form, title: e.target.value, slug: editingId ? form.slug : generateSlug(e.target.value) })}
                  placeholder="Post title"
                />
              </div>
              <div>
                <label className="text-[0.4rem] tracking-[0.2em] uppercase text-text-muted block mb-1.5">Slug</label>
                <Input
                  value={form.slug}
                  onChange={e => setForm({ ...form, slug: generateSlug(e.target.value) })}
                  placeholder="post-url-slug"
                />
              </div>
            </div>
            <div>
              <label className="text-[0.4rem] tracking-[0.2em] uppercase text-text-muted block mb-1.5">Excerpt</label>
              <Input
                value={form.excerpt}
                onChange={e => setForm({ ...form, excerpt: e.target.value })}
                placeholder="Brief description for card preview"
              />
            </div>
            <div>
              <label className="text-[0.4rem] tracking-[0.2em] uppercase text-text-muted block mb-1.5">Cover Image URL</label>
              <Input
                value={form.cover}
                onChange={e => setForm({ ...form, cover: e.target.value })}
                placeholder="https://example.com/image.jpg"
              />
            </div>
            <div>
              <label className="text-[0.4rem] tracking-[0.2em] uppercase text-text-muted block mb-1.5">Content (Markdown)</label>
              <textarea
                value={form.content}
                onChange={e => setForm({ ...form, content: e.target.value })}
                className="w-full h-40 bg-[#0a192f]/80 border border-cyan-400/10 rounded-lg px-4 py-3 text-sm text-white/80 placeholder:text-text-muted focus:outline-none focus:border-cyan-400/30 transition-colors resize-y"
                placeholder="Write your post content here..."
              />
            </div>
            <div>
              <label className="text-[0.4rem] tracking-[0.2em] uppercase text-text-muted block mb-1.5">Tags</label>
              <div className="flex items-center gap-2 mb-2 flex-wrap">
                {form.tags.map(tag => (
                  <span key={tag} className="text-[0.4rem] tracking-[0.1em] uppercase text-cyan-400 bg-cyan-400/10 rounded-full px-3 py-1 flex items-center gap-1">
                    {tag}
                    <button onClick={() => removeTag(tag)} className="hover:text-white transition-colors">×</button>
                  </span>
                ))}
              </div>
              <div className="flex gap-2">
                <Input
                  value={tagInput}
                  onChange={e => setTagInput(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addTag())}
                  placeholder="Add tag..."
                  className="flex-1"
                />
                <Button variant="outline" size="sm" onClick={addTag}><Tag className="w-3 h-3" /></Button>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.published}
                  onChange={e => setForm({ ...form, published: e.target.checked })}
                  className="rounded border-cyan-400/30 bg-[#0a192f] text-cyan-400 focus:ring-cyan-400/30"
                />
                <span className="text-[0.4rem] tracking-[0.15em] uppercase text-white/70">Published</span>
              </label>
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
                {editingId ? 'Update' : 'Create'} Post
              </Button>
              <Button variant="outline" size="sm" onClick={() => setShowForm(false)}>Cancel</Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Posts List */}
      <div className="space-y-3">
        {state.blogPosts.length === 0 && !showForm && (
          <p className="text-text-muted text-sm text-center py-12">No blog posts yet. Create your first one!</p>
        )}
        {state.blogPosts.map((post, i) => (
          <motion.div
            key={post.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: i * 0.03 }}
            className="rounded-xl border border-cyan-400/10 bg-surface-card/30 p-4 hover:border-cyan-400/20 transition-all duration-300"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  {post.featured && <Star className="w-3 h-3 text-yellow-400 fill-yellow-400" />}
                  <h3 className="text-sm font-semibold text-white truncate">{post.title}</h3>
                </div>
                <p className="text-[0.4rem] text-text-muted mb-1">
                  /blog/{post.slug}
                  {post.excerpt && <span className="ml-3 truncate">{post.excerpt}</span>}
                </p>
                <div className="flex items-center gap-2 flex-wrap">
                  {post.tags.map(t => (
                    <span key={t} className="text-[0.35rem] tracking-[0.1em] uppercase text-cyan-400/60 bg-cyan-400/8 rounded-full px-2 py-0.5">{t}</span>
                  ))}
                  <span className="text-[0.35rem] text-text-muted ml-auto">{new Date(post.createdAt).toLocaleDateString()}</span>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className={`text-[0.35rem] tracking-[0.15em] uppercase ${post.published ? 'text-green-400' : 'text-text-muted'}`}>
                  {post.published ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                </span>
                <Button variant="outline" size="sm" onClick={() => openEdit(post)} className="!p-1.5">
                  <Edit className="w-3.5 h-3.5" />
                </Button>
                <Button variant="outline" size="sm" onClick={() => removePost(post.id)} className="!p-1.5 !border-red-400/20 !text-red-400/50 hover:!text-red-400">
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
