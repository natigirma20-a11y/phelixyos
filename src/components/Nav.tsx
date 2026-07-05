import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { InteractiveMenu, type InteractiveMenuItem } from '@/components/ui/modern-mobile-menu'

const NAV_LINKS: { path: string; label: string; imgSrc: string; useIcon?: boolean }[] = [
  { path: '/', label: 'Home', imgSrc: '/assets/logo/letter_1.png' },
  { path: '/about', label: 'About', imgSrc: '/assets/logo/letter_2.png' },
  { path: '/gallery', label: 'Gallery', imgSrc: '/assets/logo/letter_3.png' },
  { path: '/events', label: 'Events', imgSrc: '/assets/logo/letter_4.png' },
  { path: '/music', label: 'Music', imgSrc: '/assets/logo/letter_5.png' },
  { path: '/booking', label: 'Booking', imgSrc: '/assets/logo/letter_6.png' },
]

const MOBILE_MENU_ITEMS: InteractiveMenuItem[] = NAV_LINKS.map((link) => ({
  label: link.label,
  icon: link.imgSrc,
}))

export default function Nav() {
  const [scrolled, setScrolled] = useState(false)
  const location = useLocation()
  const navigate = useNavigate()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const activeIndex = NAV_LINKS.findIndex((link) => link.path === location.pathname)

  const handleMobileNav = (index: number) => {
    navigate(NAV_LINKS[index].path)
  }

  return (
    <>
      <motion.nav
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.8, ease: [0.25, 1, 0.5, 1], delay: 0.2 }}
        className={`fixed top-0 left-0 right-0 z-[1000] flex items-center justify-between px-6 md:px-10 py-3 transition-all duration-500 ${
          scrolled
            ? 'bg-[#0a192f]/90 backdrop-blur-xl border-b border-cyan-400/20 shadow-[0_0_30px_rgba(0,229,255,0.08)]'
            : 'bg-transparent'
        }`}
      >
        {/* Desktop Nav - centered */}
        <ul className="hidden md:flex items-center justify-center gap-10 list-none absolute left-1/2 -translate-x-1/2">
          {NAV_LINKS.map((link, i) => (
            <motion.li
              key={link.path}
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.4 + i * 0.1, ease: [0.25, 1, 0.5, 1] }}
            >
              <Link
                to={link.path}
                className={`relative group flex items-center justify-center w-12 h-12 rounded-full transition-all duration-300 ${
                  location.pathname === link.path
                    ? 'text-cyan-400 bg-cyan-400/10'
                    : 'text-text-secondary hover:text-cyan-400 hover:bg-cyan-400/5'
                }`}
              >
                <img
                  src={link.imgSrc}
                  alt={link.label}
                  className="w-7 h-7 object-contain transition-all duration-300 group-hover:scale-110 group-hover:brightness-125 group-hover:drop-shadow-[0_0_8px_rgba(0,229,255,0.6)]"
                />
                {/* Animated tooltip */}
                <span className="absolute -bottom-10 left-1/2 -translate-x-1/2 text-[10px] font-bold tracking-[0.15em] uppercase text-cyan-400 whitespace-nowrap
                  opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0
                  transition-all duration-300 ease-out pointer-events-none
                  drop-shadow-[0_0_6px_rgba(0,229,255,0.3)]">
                  <span className="relative">
                    <span className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-1.5 h-1.5 bg-cyan-400/40 rotate-45" />
                    {link.label}
                  </span>
                </span>
              </Link>
            </motion.li>
          ))}
        </ul>

        {/* Book Now - right side */}
        <div className="hidden md:block ml-auto">
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.9, ease: [0.25, 1, 0.5, 1] }}
          >
            <Link
              to="/booking"
              className="relative overflow-hidden group inline-flex items-center gap-2 px-5 py-2 rounded-full
                bg-cyan-400/10 border border-cyan-400/30 text-cyan-400
                text-[0.65rem] font-semibold tracking-[0.2em] uppercase no-underline
                hover:bg-cyan-400 hover:text-[#0a192f] transition-all duration-400"
            >
              <span className="relative z-10">Book Now</span>
              <span className="relative z-10 group-hover:translate-x-0.5 transition-transform duration-300">→</span>
            </Link>
          </motion.div>
        </div>
      </motion.nav>

      {/* Mobile Bottom Navigation Bar */}
      <div className="fixed bottom-0 left-0 right-0 z-[1000] md:hidden bg-[#0a192f]/90 backdrop-blur-xl border-t border-cyan-400/10 shadow-[0_-4px_30px_rgba(0,0,0,0.3)] pb-safe">
        <InteractiveMenu
          items={MOBILE_MENU_ITEMS}
          accentColor="var(--cyan-400)"
          activeIndex={activeIndex >= 0 ? activeIndex : 0}
          onItemClick={handleMobileNav}
        />
      </div>
    </>
  )
}
