import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

const isConfigured = supabaseUrl && supabaseUrl !== 'your_supabase_project_url' && supabaseAnonKey && supabaseAnonKey !== 'your_supabase_anon_key'

if (!isConfigured) {
  console.warn(
    '⚠️ Supabase not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env\n' +
    'Create a free project at https://supabase.com\n' +
    'For now, the app will run without backend features.'
  )
}

// Create a no-op or real client based on configuration
export const supabase = isConfigured
  ? createClient(supabaseUrl!, supabaseAnonKey!)
  : null

// ─── Database types matching our schema ───

export interface DbRelease {
  id: string
  title: string
  artist: string
  cover_url: string | null
  release_date: string | null
  genre: string | null
  type: 'Album' | 'EP' | 'Single'
  description: string | null
  featured: boolean
  created_at: string
  updated_at: string
  tracks?: DbTrack[]
  streaming_links?: DbStreamingLink[]
}

export interface DbTrack {
  id: string
  release_id: string
  title: string
  duration: string | null
  feat: string | null
  track_number: number
  audio_preview_url: string | null
  created_at: string
}

export interface DbStreamingLink {
  id: string
  release_id: string
  platform: string
  url: string
  created_at: string
}

export interface DbEvent {
  id: string
  title: string
  date: string
  time: string | null
  venue: string | null
  city: string | null
  genre: string | null
  ticket_status: 'Available' | 'Limited' | 'Sold Out'
  flyer_url: string | null
  description: string | null
  featured: boolean
  created_at: string
  updated_at: string
  seat_sections?: DbSeatSection[]
}

export interface DbSeatSection {
  id: string
  event_id: string
  name: string
  price: number
  color: string | null
  seats: number
  available: number
  rows: number
  cols: number
}

export interface DbInquiry {
  id: string
  name: string
  email: string
  phone: string
  event_type: 'dj_booking' | 'ticket_purchase'
  plan_name: string | null
  event_id: string | null
  message: string | null
  payment_method: string | null
  amount: number | null
  status: 'new' | 'read' | 'replied' | 'archived'
  agreed_to_terms: boolean
  created_at: string
}

export interface DbAlbum {
  id: string
  name: string
  icon: string | null
  description: string | null
  cover_url: string | null
  created_at: string
  media_items?: DbMediaItem[]
}

export interface DbMediaItem {
  id: string
  album_id: string
  src: string
  title: string | null
  is_video: boolean
  added_at: string
}

export interface DbSubscriber {
  id: string
  email: string
  name: string | null
  source: string | null
  subscribed_at: string
}

export interface DbBlogPost {
  id: string
  title: string
  slug: string
  content: string
  excerpt: string | null
  cover_url: string | null
  author: string | null
  published: boolean
  featured: boolean
  tags: string[] | null
  created_at: string
  updated_at: string
}

export interface DbTestimonial {
  id: string
  name: string
  role: string | null
  content: string
  rating: number
  avatar_url: string | null
  featured: boolean
  sort_order: number
  created_at: string
}

export interface DbEventRsvp {
  id: string
  event_id: string
  event_title: string | null
  name: string
  email: string
  phone: string | null
  guests: number
  status: string
  created_at: string
}

export interface DbNewsletterCampaign {
  id: string
  subject: string
  body: string
  sent_at: string | null
  recipient_count: number
  created_at: string
}
