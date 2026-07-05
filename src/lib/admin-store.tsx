import React, { createContext, useContext, useReducer, useEffect, useCallback, type ReactNode } from 'react'

/* ─── Types ─── */

export interface BlogPost {
  id: string
  title: string
  slug: string
  content: string
  excerpt: string
  cover: string
  author: string
  published: boolean
  featured: boolean
  tags: string[]
  createdAt: string
  updatedAt: string
}

export interface Testimonial {
  id: string
  name: string
  role: string
  content: string
  rating: number
  avatar: string
  featured: boolean
  sortOrder: number
  createdAt: string
}

export interface Rsvp {
  id: string
  eventId: string
  eventTitle: string
  name: string
  email: string
  phone: string
  guests: number
  status: string
  createdAt: string
}

export interface NewsletterCampaign {
  id: string
  subject: string
  body: string
  sentAt: string | null
  recipientCount: number
  createdAt: string
}

export interface SeatSection {
  id: string
  name: string
  price: number
  color: string
  seats: number
  available: number
  rows: number
  cols: number
}

export interface Event {
  id: string
  title: string
  date: string
  fullDate: string
  time: string
  venue: string
  genre: string
  tickets: 'Available' | 'Limited' | 'Sold Out'
  image: string
  featured: boolean
  sections: SeatSection[]
  description?: string
}

export interface MediaItem {
  id: string
  src: string
  title: string
  isVideo?: boolean
  albumId: string
  addedAt: string
}

export interface Album {
  id: string
  name: string
  icon: string
  description: string
  cover: string
  items: MediaItem[]
  createdAt: string
}

export interface Track {
  id: string
  title: string
  duration: string
  feat?: string
  audioPreviewUrl?: string
}

export interface MusicAlbum {
  id: string
  title: string
  artist: string
  cover: string
  releaseDate: string
  genre: string
  type: 'Album' | 'EP' | 'Single'
  tracks: Track[]
  streamingLinks: { platform: string; url: string }[]
  description: string
  createdAt: string
}

export interface Booking {
  id: string
  name: string
  email: string
  phone: string
  event: string
  eventId: string
  date: string
  amount: number
  status: 'Confirmed' | 'Pending' | 'Cancelled'
  sections: string[]
  message?: string
  paymentMethod: 'card' | 'paypal' | 'bank_transfer' | 'cash'
  paymentDetails?: {
    lastFour?: string
    cardBrand?: string
    transactionId?: string
  }
  createdAt: string
}

export interface SiteSettings {
  siteName: string
  tagline: string
  contactEmail: string
  primaryColor: string
  darkMode: boolean
  animations: boolean
  twoFactor: boolean
  dataBackup: boolean
  privacyPolicyLink: string
  socialLinks: { platform: string; url: string }[]
}

/* ─── State ─── */

export interface AdminState {
  events: Event[]
  albums: Album[]
  musicAlbums: MusicAlbum[]
  bookings: Booking[]
  settings: SiteSettings
  blogPosts: BlogPost[]
  testimonials: Testimonial[]
  rsvps: Rsvp[]
  newsletterCampaigns: NewsletterCampaign[]
}

const DEFAULT_SETTINGS: SiteSettings = {
  siteName: 'Phelixyos',
  tagline: 'Ethio-House from Addis Ababa',
  contactEmail: 'hello@Phelixyos.com',
  primaryColor: '#00E5FF',
  darkMode: true,
  animations: true,
  twoFactor: false,
  dataBackup: true,
  privacyPolicyLink: '',
  socialLinks: [
    { platform: 'Instagram', url: 'https://instagram.com/Phelixyos' },
    { platform: 'YouTube', url: 'https://youtube.com/@Phelixyos' },
    { platform: 'SoundCloud', url: 'https://soundcloud.com/Phelixyos' },
    { platform: 'Spotify', url: '#' },
  ],
}

const DEFAULT_SECTIONS: SeatSection[] = [
  { id: 'vip', name: 'VIP Lounge', price: 150, color: 'from-yellow-500/30 to-yellow-600/20', seats: 12, available: 5, rows: 2, cols: 6 },
  { id: 'front', name: 'Front Row', price: 100, color: 'from-cyan-400/30 to-cyan-500/20', seats: 20, available: 12, rows: 4, cols: 5 },
  { id: 'main', name: 'Main Floor', price: 60, color: 'from-blue-400/20 to-blue-500/15', seats: 50, available: 35, rows: 5, cols: 10 },
  { id: 'balcony', name: 'Balcony', price: 80, color: 'from-purple-400/20 to-purple-500/15', seats: 16, available: 8, rows: 2, cols: 8 },
  { id: 'back', name: 'General', price: 40, color: 'from-green-400/15 to-green-500/10', seats: 40, available: 28, rows: 4, cols: 10 },
]

function initialState(): AdminState {
  return {
    blogPosts: [],
    testimonials: [],
    rsvps: [],
    newsletterCampaigns: [],
    events: [
      { id: '1', title: 'Zuret Summer Sessions', date: 'JUN 28', fullDate: 'June 28, 2025', time: '10:00 PM - 4:00 AM', venue: 'Zuret Lounge, Addis Ababa', genre: 'Ethio-House / Afro-Tech', tickets: 'Available', image: '/assets/images/gallery/zuret/3641749148688144925_3641749133034860852.jpg', featured: true, sections: DEFAULT_SECTIONS.map(s => ({...s})), description: 'Summer vibes at the iconic Zuret Lounge.' },
      { id: '2', title: 'Underground Frequencies', date: 'JUL 12', fullDate: 'July 12, 2025', time: '11:00 PM - 5:00 AM', venue: 'District 13, Addis Ababa', genre: 'Deep House / Minimal', tickets: 'Limited', image: '/assets/images/gallery/live performance/3472895352940632310_3472895340206676035.jpg', featured: false, sections: DEFAULT_SECTIONS.map(s => ({...s})), description: 'Deep minimal vibes at District 13.' },
      { id: '3', title: 'Ethiopian Music Festival', date: 'AUG 5', fullDate: 'August 5, 2025', time: '6:00 PM - 12:00 AM', venue: 'Millennium Hall, Addis Ababa', genre: 'Ethio-House / World Music', tickets: 'Available', image: '/assets/images/gallery/3474161247725883589.jpg', featured: true, sections: DEFAULT_SECTIONS.map(s => ({...s})) },
      { id: '4', title: 'Sunday Jam Session', date: 'AUG 19', fullDate: 'August 19, 2025', time: '4:00 PM - 10:00 PM', venue: 'The Jazz Lounge, Addis Ababa', genre: 'Live Jazz / Electronic Fusion', tickets: 'Available', image: '/assets/images/gallery/sunday jam/3775223328769100599_3775223319558358263.jpg', featured: false, sections: DEFAULT_SECTIONS.map(s => ({...s})) },
      { id: '5', title: 'Berlin Connect', date: 'SEP 3', fullDate: 'September 3, 2025', time: '11:00 PM - 6:00 AM', venue: '://about blank, Berlin', genre: 'Ethio-House / Techno', tickets: 'Sold Out', image: '/assets/images/gallery/studio/3073639290335428172.mp4', featured: false, sections: DEFAULT_SECTIONS.map(s => ({...s})) },
      { id: '6', title: 'Studio Showcase', date: 'SEP 17', fullDate: 'September 17, 2025', time: '7:00 PM - 12:00 AM', venue: 'Kazanchis Creative Hub, Addis', genre: 'New Material / Exclusive', tickets: 'Available', image: '/assets/images/gallery/3648384432541751432_3648384421460314113.jpg', featured: false, sections: DEFAULT_SECTIONS.map(s => ({...s})) },
    ],
    albums: [
      { id: 'a1', name: 'Zuret Sessions', icon: 'Music', description: 'Night sessions, deep cuts, and the energy of the booth.', cover: '/assets/images/gallery/zuret/3641749148688144925_3641749133034860852.jpg', items: [
        { id: 'm1', src: '/assets/images/gallery/zuret/3641749148688144925_3641749133018152086.jpg', title: 'Booth Focus', albumId: 'a1', addedAt: '2025-01-01' },
        { id: 'm2', src: '/assets/images/gallery/zuret/3641749148688144925_3641749133034860852.jpg', title: 'Zuret Nights', albumId: 'a1', addedAt: '2025-01-01' },
        { id: 'm3', src: '/assets/images/gallery/zuret/3641767970476381960_3641767948942806269.jpg', title: 'Behind the Decks', albumId: 'a1', addedAt: '2025-01-01' },
        { id: 'm4', src: '/assets/images/gallery/zuret/3641749148688144925_3641749133311629060.jpg', title: 'Crowd Pulse', albumId: 'a1', addedAt: '2025-01-01' },
      ], createdAt: '2025-01-01' },
      { id: 'a2', name: 'Live Performance', icon: 'Monitor', description: 'Stage energy and crowd movement.', cover: '/assets/images/gallery/live performance/3472895352940632310_3472895340206676035.jpg', items: [
        { id: 'm5', src: '/assets/images/gallery/live performance/3472895352940632310_3472895340206676035.jpg', title: 'Stage Takeover', albumId: 'a2', addedAt: '2025-02-01' },
        { id: 'm6', src: '/assets/images/gallery/live performance/3482896441979110517_3482896428775410604.jpg', title: 'Crowd Control', albumId: 'a2', addedAt: '2025-02-01' },
      ], createdAt: '2025-02-01' },
      { id: 'a3', name: 'Studio Flow', icon: 'Video', description: 'Production sessions and the creative process.', cover: '/assets/images/gallery/studio/3049048106491705181.mp4', items: [
        { id: 'm7', src: '/assets/images/gallery/studio/3049048106491705181.mp4', title: 'Beat Making', albumId: 'a3', addedAt: '2025-03-01', isVideo: true },
        { id: 'm8', src: '/assets/images/gallery/studio/3073639290335428172.mp4', title: 'Sound Design', albumId: 'a3', addedAt: '2025-03-01', isVideo: true },
      ], createdAt: '2025-03-01' },
      { id: 'a4', name: 'Sunday Jam', icon: 'Sunrise', description: 'Freestyle sessions and Sunday vibes.', cover: '/assets/images/gallery/sunday jam/3775223328769100599_3775223319558358263.jpg', items: [
        { id: 'm9', src: '/assets/images/gallery/sunday jam/3775223328769100599_3775223319558358263.jpg', title: 'Sunday Vibes', albumId: 'a4', addedAt: '2025-04-01' },
        { id: 'm10', src: '/assets/images/gallery/sunday jam/3775223328769100599_3775223319558359762.jpg', title: 'Chill Session', albumId: 'a4', addedAt: '2025-04-01' },
      ], createdAt: '2025-04-01' },
    ],
    musicAlbums: [
      { id: 'ma1', title: 'Ethio-House Vol.1', artist: 'Phelixyos', cover: '/assets/images/gallery/3474161247725883589.jpg', releaseDate: '2018-06-15', genre: 'Ethio-House', type: 'EP', tracks: [
        { id: 't1', title: 'Addis Dawn', duration: '6:32' },
        { id: 't2', title: 'Pentatonic Groove', duration: '5:48' },
        { id: 't3', title: 'Merkato Moves', duration: '7:12' },
      ], streamingLinks: [
        { platform: 'Spotify', url: '#' },
        { platform: 'SoundCloud', url: '#' },
      ], description: 'Debut EP that defined the Ethio-House sound.', createdAt: '2018-06-15' },
      { id: 'ma2', title: 'Berlin Sessions', artist: 'Phelixyos', cover: '/assets/images/gallery/3648384432541751432_3648384421460314113.jpg', releaseDate: '2023-09-01', genre: 'Ethio-House / Techno', type: 'Album', tracks: [
        { id: 't4', title: 'Arrival', duration: '4:20' },
        { id: 't5', title: 'Concrete Jungle', duration: '6:15' },
        { id: 't6', title: 'Spätkauf Stories', duration: '5:30' },
        { id: 't7', title: 'Return to Addis', duration: '7:45' },
      ], streamingLinks: [], description: 'Recorded live in Berlin.', createdAt: '2023-09-01' },
    ],
    bookings: [
      { id: 'b1', name: 'John Doe', email: 'john@example.com', phone: '+251 91 234 5678', event: 'Zuret Summer Sessions', eventId: '1', date: 'June 28, 2025', amount: 500, status: 'Confirmed', sections: ['front'], paymentMethod: 'card', paymentDetails: { lastFour: '4242', cardBrand: 'Visa' }, createdAt: '2025-06-01' },
      { id: 'b2', name: 'Jane Smith', email: 'jane@example.com', phone: '+251 91 234 5679', event: 'Underground Frequencies', eventId: '2', date: 'July 12, 2025', amount: 300, status: 'Pending', sections: ['vip'], paymentMethod: 'paypal', createdAt: '2025-06-05' },
      { id: 'b3', name: 'Alex Johnson', email: 'alex@example.com', phone: '+251 91 234 5680', event: 'Ethiopian Music Festival', eventId: '3', date: 'August 5, 2025', amount: 750, status: 'Confirmed', sections: ['front', 'main'], paymentMethod: 'cash', message: 'Looking forward to it!', createdAt: '2025-06-10' },
    ],
    settings: { ...DEFAULT_SETTINGS },
  }
}

/* ─── Actions ─── */

export type AdminAction =
  | { type: 'SET_EVENTS'; payload: Event[] }
  | { type: 'ADD_EVENT'; payload: Event }
  | { type: 'UPDATE_EVENT'; payload: Event }
  | { type: 'DELETE_EVENT'; payload: string }
  | { type: 'UPDATE_EVENT_SECTIONS'; payload: { eventId: string; sections: SeatSection[] } }
  | { type: 'ADD_ALBUM'; payload: Album }
  | { type: 'UPDATE_ALBUM'; payload: Album }
  | { type: 'DELETE_ALBUM'; payload: string }
  | { type: 'ADD_MEDIA'; payload: { albumId: string; items: MediaItem[] } }
  | { type: 'DELETE_MEDIA'; payload: { albumId: string; mediaId: string } }
  | { type: 'ADD_MUSIC_ALBUM'; payload: MusicAlbum }
  | { type: 'UPDATE_MUSIC_ALBUM'; payload: MusicAlbum }
  | { type: 'DELETE_MUSIC_ALBUM'; payload: string }
  | { type: 'ADD_TRACK'; payload: { albumId: string; track: Track } }
  | { type: 'DELETE_TRACK'; payload: { albumId: string; trackId: string } }
  | { type: 'ADD_BOOKING'; payload: Booking }
  | { type: 'UPDATE_BOOKING_STATUS'; payload: { id: string; status: Booking['status'] } }
  | { type: 'DELETE_BOOKING'; payload: string }
  | { type: 'UPDATE_SETTINGS'; payload: Partial<SiteSettings> }
  | { type: 'LOAD_STATE'; payload: AdminState }
  | { type: 'SET_BLOG_POSTS'; payload: BlogPost[] }
  | { type: 'ADD_BLOG_POST'; payload: BlogPost }
  | { type: 'UPDATE_BLOG_POST'; payload: BlogPost }
  | { type: 'DELETE_BLOG_POST'; payload: string }
  | { type: 'SET_TESTIMONIALS'; payload: Testimonial[] }
  | { type: 'ADD_TESTIMONIAL'; payload: Testimonial }
  | { type: 'UPDATE_TESTIMONIAL'; payload: Testimonial }
  | { type: 'DELETE_TESTIMONIAL'; payload: string }
  | { type: 'SET_RSVPS'; payload: Rsvp[] }
  | { type: 'ADD_RSVP'; payload: Rsvp }
  | { type: 'DELETE_RSVP'; payload: string }
  | { type: 'SET_NEWSLETTER_CAMPAIGNS'; payload: NewsletterCampaign[] }
  | { type: 'ADD_NEWSLETTER_CAMPAIGN'; payload: NewsletterCampaign }

function reducer(state: AdminState, action: AdminAction): AdminState {
  switch (action.type) {
    case 'SET_EVENTS': return { ...state, events: action.payload }
    case 'ADD_EVENT': return { ...state, events: [action.payload, ...state.events] }
    case 'UPDATE_EVENT':
      return { ...state, events: state.events.map(e => e.id === action.payload.id ? action.payload : e) }
    case 'DELETE_EVENT':
      return { ...state, events: state.events.filter(e => e.id !== action.payload) }
    case 'UPDATE_EVENT_SECTIONS':
      return { ...state, events: state.events.map(e => e.id === action.payload.eventId ? { ...e, sections: action.payload.sections } : e) }
    case 'ADD_ALBUM': return { ...state, albums: [action.payload, ...state.albums] }
    case 'UPDATE_ALBUM':
      return { ...state, albums: state.albums.map(a => a.id === action.payload.id ? action.payload : a) }
    case 'DELETE_ALBUM':
      return { ...state, albums: state.albums.filter(a => a.id !== action.payload) }
    case 'ADD_MEDIA':
      return { ...state, albums: state.albums.map(a => a.id === action.payload.albumId ? { ...a, items: [...a.items, ...action.payload.items] } : a) }
    case 'DELETE_MEDIA':
      return { ...state, albums: state.albums.map(a => a.id === action.payload.albumId ? { ...a, items: a.items.filter(m => m.id !== action.payload.mediaId) } : a) }
    case 'ADD_MUSIC_ALBUM': return { ...state, musicAlbums: [action.payload, ...state.musicAlbums] }
    case 'UPDATE_MUSIC_ALBUM':
      return { ...state, musicAlbums: state.musicAlbums.map(a => a.id === action.payload.id ? action.payload : a) }
    case 'DELETE_MUSIC_ALBUM':
      return { ...state, musicAlbums: state.musicAlbums.filter(a => a.id !== action.payload) }
    case 'ADD_TRACK':
      return { ...state, musicAlbums: state.musicAlbums.map(a => a.id === action.payload.albumId ? { ...a, tracks: [...a.tracks, action.payload.track] } : a) }
    case 'DELETE_TRACK':
      return { ...state, musicAlbums: state.musicAlbums.map(a => a.id === action.payload.albumId ? { ...a, tracks: a.tracks.filter(t => t.id !== action.payload.trackId) } : a) }
    case 'ADD_BOOKING': return { ...state, bookings: [action.payload, ...state.bookings] }
    case 'UPDATE_BOOKING_STATUS':
      return { ...state, bookings: state.bookings.map(b => b.id === action.payload.id ? { ...b, status: action.payload.status } : b) }
    case 'DELETE_BOOKING':
      return { ...state, bookings: state.bookings.filter(b => b.id !== action.payload) }
    case 'UPDATE_SETTINGS':
      return { ...state, settings: { ...state.settings, ...action.payload } }
    case 'SET_BLOG_POSTS':
      return { ...state, blogPosts: action.payload }
    case 'ADD_BLOG_POST':
      return { ...state, blogPosts: [action.payload, ...state.blogPosts] }
    case 'UPDATE_BLOG_POST':
      return { ...state, blogPosts: state.blogPosts.map(p => p.id === action.payload.id ? action.payload : p) }
    case 'DELETE_BLOG_POST':
      return { ...state, blogPosts: state.blogPosts.filter(p => p.id !== action.payload) }
    case 'SET_TESTIMONIALS':
      return { ...state, testimonials: action.payload }
    case 'ADD_TESTIMONIAL':
      return { ...state, testimonials: [action.payload, ...state.testimonials] }
    case 'UPDATE_TESTIMONIAL':
      return { ...state, testimonials: state.testimonials.map(t => t.id === action.payload.id ? action.payload : t) }
    case 'DELETE_TESTIMONIAL':
      return { ...state, testimonials: state.testimonials.filter(t => t.id !== action.payload) }
    case 'SET_RSVPS':
      return { ...state, rsvps: action.payload }
    case 'ADD_RSVP':
      return { ...state, rsvps: [action.payload, ...state.rsvps] }
    case 'DELETE_RSVP':
      return { ...state, rsvps: state.rsvps.filter(r => r.id !== action.payload) }
    case 'SET_NEWSLETTER_CAMPAIGNS':
      return { ...state, newsletterCampaigns: action.payload }
    case 'ADD_NEWSLETTER_CAMPAIGN':
      return { ...state, newsletterCampaigns: [action.payload, ...state.newsletterCampaigns] }
    case 'LOAD_STATE': return action.payload
    default: return state
  }
}

/* ─── Context ─── */

interface AdminContextType {
  state: AdminState
  dispatch: React.Dispatch<AdminAction>
  getStats: () => { totalEvents: number; totalAlbums: number; totalMusicAlbums: number; totalBookings: number; pendingBookings: number; confirmedBookings: number; totalTracks: number; totalMedia: number; totalBlogPosts: number; publishedBlogPosts: number; totalTestimonials: number; totalRsvps: number; totalNewsletterCampaigns: number }
}

const AdminContext = createContext<AdminContextType | null>(null)

const STORAGE_KEY = 'philexios-admin-state'

export function AdminProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, null, () => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      if (saved) {
        const parsed = JSON.parse(saved)
        // Merge with defaults in case new fields were added
        const defaults = initialState()
        return { ...defaults, ...parsed, settings: { ...defaults.settings, ...parsed.settings } }
      }
    } catch {}
    return initialState()
  })

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch {}
  }, [state])

  const getStats = useCallback(() => ({
    totalEvents: state.events.length,
    totalAlbums: state.albums.length,
    totalMusicAlbums: state.musicAlbums.length,
    totalBookings: state.bookings.length,
    pendingBookings: state.bookings.filter(b => b.status === 'Pending').length,
    confirmedBookings: state.bookings.filter(b => b.status === 'Confirmed').length,
    totalTracks: state.musicAlbums.reduce((s, a) => s + a.tracks.length, 0),
    totalMedia: state.albums.reduce((s, a) => s + a.items.length, 0),
    totalBlogPosts: state.blogPosts.length,
    publishedBlogPosts: state.blogPosts.filter(p => p.published).length,
    totalTestimonials: state.testimonials.length,
    totalRsvps: state.rsvps.length,
    totalNewsletterCampaigns: state.newsletterCampaigns.length,
  }), [state])

  return (
    <AdminContext.Provider value={{ state, dispatch, getStats }}>
      {children}
    </AdminContext.Provider>
  )
}

export function useAdmin() {
  const ctx = useContext(AdminContext)
  if (!ctx) throw new Error('useAdmin must be inside AdminProvider')
  return ctx
}

/* ─── Helpers ─── */

let _idCounter = Date.now()
export function generateId(): string {
  return String(++_idCounter)
}
