import { Routes, Route, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { HelmetProvider } from 'react-helmet-async'
import { AuthProvider } from '@/lib/auth-context'
import { AudioProvider } from '@/contexts/AudioContext'
import { ThemeProvider } from '@/contexts/ThemeContext'
import Nav from '@/components/Nav'
import Home from '@/pages/Home'
import About from '@/pages/About'
import GalleryPage from '@/pages/GalleryPage'
import EventsPage from '@/pages/EventsPage'
import BookingPage from '@/pages/BookingPage'
import FooterColumns from '@/components/ui/footer-columns'
import MusicPage from '@/pages/MusicPage'
import BlogPostPage from '@/pages/BlogPostPage'
import Admin from '@/pages/Admin'
import LoginPage from '@/pages/Login'
import DemoEthereal from '@/pages/DemoEthereal'
import NotFound from '@/pages/NotFound'
import MyBookings from '@/pages/MyBookings'
import ProtectedRoute from '@/components/ProtectedRoute'
import BackToTop from '@/components/ui/back-to-top'
import GlobalAudioPlayer from '@/components/ui/GlobalAudioPlayer'
import CookieBanner from '@/components/ui/CookieBanner'

function PageTransition({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4, ease: [0.25, 1, 0.5, 1] }}
      className="w-full"
    >
      {children}
    </motion.div>
  )
}

export default function App() {
  const location = useLocation()

  return (
    <HelmetProvider>
    <ThemeProvider>
    <AuthProvider>
      <AudioProvider>
        <div className="relative z-10 min-h-screen pb-16 md:pb-0">
          <Nav />
          <AnimatePresence mode="wait">
            <Routes location={location} key={location.pathname}>
              <Route path="/" element={<PageTransition><Home /></PageTransition>} />
              <Route path="/about" element={<PageTransition><About /></PageTransition>} />
              <Route path="/blog/:slug" element={<PageTransition><BlogPostPage /></PageTransition>} />
              <Route path="/gallery" element={<PageTransition><GalleryPage /></PageTransition>} />
              <Route path="/events" element={<PageTransition><EventsPage /></PageTransition>} />
              <Route path="/booking" element={<PageTransition><BookingPage /></PageTransition>} />
              <Route path="/my-bookings" element={<PageTransition><MyBookings /></PageTransition>} />
              <Route path="/music" element={<PageTransition><MusicPage /></PageTransition>} />
              <Route path="/login" element={<PageTransition><LoginPage /></PageTransition>} />
              <Route path="/admin" element={<PageTransition><ProtectedRoute><Admin /></ProtectedRoute></PageTransition>} />
              <Route path="/ethereal" element={<PageTransition><DemoEthereal /></PageTransition>} />
            <Route path="*" element={<PageTransition><NotFound /></PageTransition>} />
            </Routes>
          </AnimatePresence>
          <FooterColumns />
        </div>
        <BackToTop />
        <GlobalAudioPlayer />
        <CookieBanner />
      </AudioProvider>
    </AuthProvider>
    </ThemeProvider>
    </HelmetProvider>
  )
}
