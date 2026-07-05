import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useTheme } from '@/contexts/ThemeContext'
import {
  Instagram,
  Youtube,
  Music2,
  Globe,
  Mail,
  MapPin,
  Phone,
  Headphones,
} from 'lucide-react'
import { supabase } from '@/lib/supabase'

const PLATFORM_ICONS: Record<string, any> = {
  Instagram, Youtube: Youtube, SoundCloud: Music2, Spotify: Globe,
}

const DEFAULT_SOCIAL_LINKS = [
  { icon: Instagram, label: 'Instagram', href: 'https://instagram.com/Phelixyos' },
  { icon: Youtube, label: 'YouTube', href: 'https://youtube.com/@Phelixyos' },
  { icon: Music2, label: 'SoundCloud', href: 'https://soundcloud.com/Phelixyos' },
  { icon: Globe, label: 'Spotify', href: '#' },
]

const exploreLinks = [
  { text: 'About', href: '/about' },
  { text: 'Gallery', href: '/gallery' },
  { text: 'Events', href: '/events' },
  { text: 'Booking', href: '/booking' },
]

const musicLinks = [
  { text: 'Discography', href: '/music' },
  { text: 'Singles', href: '/music' },
  { text: 'Sets & Mixes', href: '/gallery' },
  { text: 'Live Recordings', href: '/gallery' },
]

const supportLinks = [
  { text: 'FAQs', href: '#' },
  { text: 'Contact', href: '/booking' },
  { text: 'Tech Rider', href: '#' },
  { text: 'Press Kit', href: '#' },
]

const contactInfo = [
  { icon: Mail, text: 'Phelixyos@ethio-house.com' },
  { icon: Phone, text: '+251 91 234 5678' },
  { icon: MapPin, text: 'Addis Ababa, Ethiopia' },
]

export default function FooterColumns() {
  const [socialLinks, setSocialLinks] = useState(DEFAULT_SOCIAL_LINKS)
  const { toggle, mode } = useTheme()

  useEffect(() => {
    async function loadSocialLinks() {
      try {
        if (!supabase) return
        const { data } = await supabase
          .from('site_settings')
          .select('value')
          .eq('key', 'social_links')
          .single()
        if (data?.value?.links && data.value.links.length > 0) {
          setSocialLinks(data.value.links.map((l: { platform: string; url: string }) => {
            const Icon = PLATFORM_ICONS[l.platform] || Globe
            return { icon: Icon, label: l.platform, href: l.url }
          }))
        }
      } catch {}
    }
    loadSocialLinks()
  }, [])

  return (
    <footer className="mt-16 w-full border-t border-[rgba(0,229,255,0.06)] bg-[#0a192f]">
      <div className="mx-auto max-w-screen-xl px-6 pt-16 pb-6 md:px-10 lg:pt-24">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-3">
          {/* Brand Column */}
          <div>
            <Link to="/" className="inline-flex items-center gap-3">
              <img
                src="/assets/logo/logo.png"
                alt="Phelixyos"
                className="h-10 w-auto"
              />
            </Link>

            <p className="mt-5 max-w-sm text-sm leading-relaxed text-text-secondary">
              Pushing frequencies and breaking boundaries. Ethio-House from
              Addis Ababa — every set is a journey, every track a statement.
            </p>

            <ul className="mt-6 flex gap-5">
              {socialLinks.map(({ icon: Icon, label, href }) => (
                <li key={label}>
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex h-10 w-10 items-center justify-center rounded-full
                      border border-[rgba(0,229,255,0.1)] text-text-secondary
                      transition-all duration-300 hover:border-cyan-400/40 hover:text-cyan-400
                      hover:bg-cyan-400/5"
                  >
                    <span className="sr-only">{label}</span>
                    <Icon className="h-4 w-4" />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Links Columns */}
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-2">
            <div>
              <h4 className="text-xs font-semibold tracking-[0.2em] uppercase text-cyan-400">
                Explore
              </h4>
              <ul className="mt-6 space-y-3">
                {exploreLinks.map(({ text, href }) => (
                  <li key={text}>
                    <Link
                      to={href}
                      className="text-sm text-text-secondary transition-colors duration-200 hover:text-cyan-400"
                    >
                      {text}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-semibold tracking-[0.2em] uppercase text-cyan-400">
                Music
              </h4>
              <ul className="mt-6 space-y-3">
                {musicLinks.map(({ text, href }) => (
                  <li key={text}>
                    <Link
                      to={href}
                      className="text-sm text-text-secondary transition-colors duration-200 hover:text-cyan-400"
                    >
                      {text}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-semibold tracking-[0.2em] uppercase text-cyan-400">
                Support
              </h4>
              <ul className="mt-6 space-y-3">
                {supportLinks.map(({ text, href }) => (
                  <li key={text}>
                    <Link
                      to={href}
                      className="text-sm text-text-secondary transition-colors duration-200 hover:text-cyan-400"
                    >
                      {text}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Contact Row */}
        <div className="mt-12 flex flex-wrap gap-x-8 gap-y-3 border-t border-[rgba(0,229,255,0.06)] pt-6">
          {contactInfo.map(({ icon: Icon, text }) => (
            <div key={text} className="flex items-center gap-2 text-xs text-text-muted">
              <Icon className="h-3.5 w-3.5 text-cyan-400/60" />
              <span>{text}</span>
            </div>
          ))}
        </div>

        {/* Bottom Bar */}
        <div className="mt-6 flex flex-col items-center justify-between gap-3 border-t border-[rgba(0,229,255,0.06)] pt-6 sm:flex-row">
          <p className="text-xs text-text-muted">
            &copy; {new Date().getFullYear()} Phelixyos. All rights reserved.
          </p>
          <div className="flex items-center gap-4">
            <button
              id="theme-toggle"
              onClick={toggle}
              className="text-[0.35rem] tracking-[0.2em] uppercase text-text-muted hover:text-cyan-400 transition-colors"
              title={`Theme: ${mode}`}
            >
              {mode === 'deep' ? '🌙' : mode === 'cyan-shift' ? '💠' : '🌑'} {mode}
            </button>
            <p className="flex items-center gap-1 text-xs text-text-muted">
              <Headphones className="h-3 w-3 text-cyan-400/60" />
              Addis Ababa — Ethio-House
            </p>
          </div>
        </div>
      </div>
    </footer>
  )
}
