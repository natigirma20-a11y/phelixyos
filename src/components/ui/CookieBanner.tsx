import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X } from 'lucide-react'

const STORAGE_KEY = 'philexios-cookie-consent'

export default function CookieBanner() {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const consent = localStorage.getItem(STORAGE_KEY)
    if (!consent) setVisible(true)
  }, [])

  const accept = () => {
    localStorage.setItem(STORAGE_KEY, 'accepted')
    setVisible(false)
  }

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ y: 80, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 80, opacity: 0 }}
          transition={{ duration: 0.4, ease: [0.25, 1, 0.5, 1] }}
          className="fixed bottom-20 md:bottom-4 left-4 right-4 z-[800] max-w-md mx-auto md:mx-0 md:left-4"
        >
          <div className="rounded-2xl border border-cyan-400/15 bg-[#0a192f]/95 backdrop-blur-xl p-4 shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <div className="flex-1 min-w-0">
                <p className="text-xs text-white/80 font-medium mb-1">🍪 Privacy Notice</p>
                <p className="text-[0.45rem] text-text-muted leading-relaxed">
                  This site uses cookies for analytics and to improve your experience. No personal data is sold or shared.
                </p>
              </div>
              <button
                onClick={() => setVisible(false)}
                className="w-6 h-6 rounded-full flex items-center justify-center text-text-muted hover:text-white hover:bg-white/5 transition-colors shrink-0"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
            <div className="mt-3 flex items-center gap-2">
              <button
                onClick={accept}
                className="flex-1 px-3 py-1.5 rounded-full bg-cyan-400/15 border border-cyan-400/30 text-cyan-400 text-[0.4rem] tracking-[0.2em] uppercase font-medium hover:bg-cyan-400/25 transition-all"
              >
                Accept
              </button>
              <button
                onClick={accept}
                className="px-3 py-1.5 rounded-full border border-white/10 text-text-muted text-[0.4rem] tracking-[0.2em] uppercase hover:text-white hover:border-white/20 transition-all"
              >
                Dismiss
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
