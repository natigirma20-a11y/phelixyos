import { useState, lazy, Suspense, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ShieldCheck, Calendar, Image, Users, Music, Settings, LayoutDashboard, LogOut, FileText, Star, BarChart3, Send } from 'lucide-react'
import { AdminProvider } from '@/lib/admin-store'
import { useAuth } from '@/lib/auth-context'
import { supabase } from '@/lib/supabase'
import { SupabaseSync } from '@/lib/supabase-sync'
import { Button } from '@/components/ui/button'
import AdminDashboard from '@/components/ui/admin/AdminDashboard'
import AdminEvents from '@/components/ui/admin/AdminEvents'
import AdminGallery from '@/components/ui/admin/AdminGallery'
import AdminMusic from '@/components/ui/admin/AdminMusic'
import AdminBookings from '@/components/ui/admin/AdminBookings'
import AdminSettings from '@/components/ui/admin/AdminSettings'
import AdminBlog from '@/components/ui/admin/AdminBlog'
import AdminTestimonials from '@/components/ui/admin/AdminTestimonials'
import AdminAnalytics from '@/components/ui/admin/AdminAnalytics'
import AdminNewsletter from '@/components/ui/admin/AdminNewsletter'

const EASE = [0.25, 1, 0.5, 1]

type Role = 'admin' | 'editor'

const TABS = [
  { id: 'dashboard' as const, label: 'Dashboard', icon: LayoutDashboard, minRole: 'editor' as Role },
  { id: 'blog' as const, label: 'Blog', icon: FileText, minRole: 'editor' as Role },
  { id: 'events' as const, label: 'Events', icon: Calendar, minRole: 'editor' as Role },
  { id: 'gallery' as const, label: 'Gallery', icon: Image, minRole: 'editor' as Role },
  { id: 'music' as const, label: 'Music', icon: Music, minRole: 'editor' as Role },
  { id: 'bookings' as const, label: 'Bookings', icon: Users, minRole: 'editor' as Role },
  { id: 'testimonials' as const, label: 'Testimonials', icon: Star, minRole: 'editor' as Role },
  { id: 'analytics' as const, label: 'Analytics', icon: BarChart3, minRole: 'editor' as Role },
  { id: 'newsletter' as const, label: 'Newsletter', icon: Send, minRole: 'admin' as Role },
  { id: 'settings' as const, label: 'Settings', icon: Settings, minRole: 'admin' as Role },
]

function AdminContent() {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'blog' | 'events' | 'gallery' | 'music' | 'bookings' | 'testimonials' | 'analytics' | 'newsletter' | 'settings'>('dashboard')
  const [userRole, setUserRole] = useState<Role>('admin')
  const { user, signOut } = useAuth()

  // Attempt to fetch role from Supabase profiles; default to 'admin' locally
  useEffect(() => {
    if (!supabase || !user?.id) return
    ;(async () => {
      try {
        const { data } = await supabase!.from('profiles').select('role').eq('id', user.id).single()
        if (data?.role) setUserRole(data.role as Role)
      } catch {}
    })()
  }, [user])

  const visibleTabs = TABS.filter(t => userRole === 'admin' || t.minRole === userRole)

  // If current tab is hidden by role, switch to dashboard
  const activeTabVisible = visibleTabs.some(t => t.id === activeTab)
  if (!activeTabVisible && visibleTabs.length > 0) {
    // Use setTimeout to avoid setState during render
    setTimeout(() => setActiveTab(visibleTabs[0].id), 0)
  }

  return (
    <SupabaseSync>
    <section className="relative z-10 min-h-screen bg-[#0a192f] pt-28 pb-20 px-6 md:px-10">
      {/* Ambient glow */}
      <div className="fixed top-0 left-1/4 w-[600px] h-[600px] bg-cyan-400/4 rounded-full blur-[150px] pointer-events-none" />
      <div className="fixed bottom-0 right-1/4 w-[500px] h-[500px] bg-blue-400/4 rounded-full blur-[120px] pointer-events-none" />

      <div className="relative z-10 max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: EASE }}
          className="mb-8"
        >
          <div className="flex items-center justify-between">
            <div>
              <span className="text-[0.6rem] tracking-[0.25em] uppercase text-cyan-400 font-medium block mb-2">
                [ Control Panel ]
              </span>
              <h1 className="text-3xl md:text-5xl font-bold font-display tracking-tight text-white">
                Admin<span className="text-cyan-400">.</span>
              </h1>
            </div>
            <div className="flex items-center gap-3">
              {user && (
                <span className="text-[0.4rem] text-white/30 tracking-wider hidden md:block">
                  {user.email} · <span className="text-cyan-400/40 uppercase">{userRole}</span>
                </span>
              )}
              <Button variant="outline" size="sm" onClick={signOut} className="flex items-center gap-2">
                <LogOut className="w-4 h-4" /> Sign Out
              </Button>
            </div>
          </div>
        </motion.div>

        {/* Tabs */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
          className="mb-8 flex flex-wrap gap-2"
        >
          {visibleTabs.map((tab) => {
            const Icon = tab.icon
            return (
              <Button
                key={tab.id}
                variant={activeTab === tab.id ? 'default' : 'outline'}
                size="sm"
                onClick={() => setActiveTab(tab.id)}
                className="flex items-center gap-2"
              >
                <Icon className="w-4 h-4" /> {tab.label}
              </Button>
            )
          })}
        </motion.div>

        {/* Content */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.35, ease: EASE }}
          >
            {activeTab === 'dashboard' && <AdminDashboard />}
            {activeTab === 'blog' && <AdminBlog />}
            {activeTab === 'events' && <AdminEvents />}
            {activeTab === 'gallery' && <AdminGallery />}
            {activeTab === 'music' && <AdminMusic />}
            {activeTab === 'bookings' && <AdminBookings />}
            {activeTab === 'testimonials' && <AdminTestimonials />}
            {activeTab === 'analytics' && <AdminAnalytics />}
            {activeTab === 'newsletter' && <AdminNewsletter />}
            {activeTab === 'settings' && <AdminSettings />}
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
    </SupabaseSync>
  )
}

export default function Admin() {
  return (
    <AdminProvider>
      <AdminContent />
    </AdminProvider>
  )
}
