import { Helmet } from 'react-helmet-async'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Headphones, Home } from 'lucide-react'

const EASE = [0.25, 1, 0.5, 1]

export default function NotFound() {
  const [glitch, setGlitch] = useState(false)

  useEffect(() => {
    const interval = setInterval(() => {
      setGlitch(true)
      setTimeout(() => setGlitch(false), 120)
    }, 3000)
    return () => clearInterval(interval)
  }, [])

  return (
    <div className="relative bg-[#0a192f] min-h-screen flex items-center justify-center overflow-hidden">
      <Helmet>
        <title>404 — Phelixyos | Lost in the Frequency</title>
        <meta name="description" content="This page doesn't exist. Lost in the frequency." />
      </Helmet>
      {/* Ambience */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-cyan-400/4 rounded-full blur-[150px]" />
        <div className="absolute bottom-1/4 right-1/4 w-[300px] h-[300px] bg-blue-400/3 rounded-full blur-[100px]" />
      </div>

      {/* Noise overlay */}
      <div className="fixed inset-0 pointer-events-none opacity-[0.03]" style={{
        backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E")`,
      }} />

      <div className="relative z-10 text-center px-6">
        {/* Glitch 404 */}
        <div className="relative inline-block mb-8">
          <motion.h1
            className={`text-[8rem] md:text-[12rem] font-bold font-display tracking-tight leading-none transition-all duration-100 ${
              glitch ? 'opacity-90' : 'opacity-100'
            }`}
          >
            <span className="text-transparent bg-clip-text bg-gradient-to-b from-cyan-300 via-cyan-400 to-blue-500">
              404
            </span>
          </motion.h1>
          {/* Glitch layers */}
          {glitch && (
            <>
              <span
                className="absolute inset-0 text-[8rem] md:text-[12rem] font-bold font-display tracking-tight leading-none text-red-400/60 pointer-events-none"
                style={{ clipPath: 'inset(20% 0 30% 0)', transform: 'translate(-6px, -4px)' }}
                aria-hidden
              >
                404
              </span>
              <span
                className="absolute inset-0 text-[8rem] md:text-[12rem] font-bold font-display tracking-tight leading-none text-cyan-400/60 pointer-events-none"
                style={{ clipPath: 'inset(45% 0 10% 0)', transform: 'translate(6px, 4px)' }}
                aria-hidden
              >
                404
              </span>
            </>
          )}
        </div>

        {/* Message */}
        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: EASE, delay: 0.2 }}
          className="text-lg md:text-xl text-text-secondary max-w-md mx-auto leading-relaxed font-light"
        >
          Lost in the frequency. This track doesn't exist in our setlist.
        </motion.p>

        {/* Ornament */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, ease: EASE, delay: 0.4 }}
          className="flex items-center justify-center gap-3 my-8"
        >
          <span className="h-px w-12 bg-cyan-400/20" />
          <Headphones className="w-5 h-5 text-cyan-400/40" />
          <span className="h-px w-12 bg-cyan-400/20" />
        </motion.div>

        {/* Back home */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: EASE, delay: 0.5 }}
        >
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full
              bg-cyan-400/10 border border-cyan-400/30 text-cyan-400
              text-xs tracking-[0.2em] uppercase font-semibold no-underline
              hover:bg-cyan-400 hover:text-[#0a192f]
              transition-all duration-500"
          >
            <Home className="w-3.5 h-3.5" />
            Back to the Mix
          </Link>
        </motion.div>
      </div>
    </div>
  )
}
