import { useEffect, useRef, useCallback } from 'react'
import { useAdmin, type AdminAction, type Event, type SeatSection, type MusicAlbum, type Track, type Album, type MediaItem, type BlogPost, type Testimonial, type Booking, type NewsletterCampaign, type Rsvp } from './admin-store'
import { useAuth } from './auth-context'
import {
  fetchReleases, fetchEvents, fetchAlbums, fetchInquiries, fetchBlogPosts, fetchTestimonials, fetchEventRsvps,
  createRelease as dbCreateRelease, updateRelease as dbUpdateRelease, deleteRelease as dbDeleteRelease,
  createEvent as dbCreateEvent, updateEvent as dbUpdateEvent, deleteEvent as dbDeleteEvent, saveSeatSections as dbSaveSeatSections,
  addTrack as dbAddTrack, deleteTrack as dbDeleteTrack,
  createAlbum as dbCreateAlbum, updateAlbum as dbUpdateAlbum, deleteAlbum as dbDeleteAlbum,
  addMediaItems as dbAddMediaItems, deleteMediaItem as dbDeleteMediaItem,
  createBlogPost as dbCreateBlogPost, updateBlogPost as dbUpdateBlogPost, deleteBlogPost as dbDeleteBlogPost,
  createTestimonial as dbCreateTestimonial, updateTestimonial as dbUpdateTestimonial, deleteTestimonial as dbDeleteTestimonial,
  updateInquiryStatus as dbUpdateInquiryStatus, deleteInquiry as dbDeleteInquiry,
  createNewsletterCampaign as dbCreateNewsletterCampaign,
  updateSiteSetting as dbUpdateSiteSetting,
} from './db'

/* ═══════════════════════════════════════════════════════
   TRANSFORM HELPERS: Local Store format → Supabase DB format
   Used when writing admin changes back to Supabase
   ═══════════════════════════════════════════════════════ */

function toDbDate(localDate: string, fullDate?: string): string {
  // If we have "June 28, 2025" use that; otherwise parse the short format
  if (fullDate) {
    const d = new Date(fullDate)
    if (!isNaN(d.getTime())) return d.toISOString().split('T')[0]
  }
  // Try parsing "JUN 28" by assuming current year
  const months: Record<string, number> = { JAN: 0, FEB: 1, MAR: 2, APR: 3, MAY: 4, JUN: 5, JUL: 6, AUG: 7, SEP: 8, OCT: 9, NOV: 10, DEC: 11 }
  const parts = localDate.split(' ')
  if (parts.length === 2 && months[parts[0].toUpperCase()] !== undefined) {
    const year = new Date().getFullYear()
    const month = months[parts[0].toUpperCase()]
    const day = parseInt(parts[1])
    return new Date(year, month, day).toISOString().split('T')[0]
  }
  return localDate || new Date().toISOString().split('T')[0]
}

function eventToDb(event: Event) {
  return {
    title: event.title,
    date: toDbDate(event.date, event.fullDate),
    time: event.time || undefined,
    venue: event.venue || undefined,
    city: event.venue?.split(',').pop()?.trim() || undefined,
    genre: event.genre || undefined,
    ticket_status: event.tickets,
    flyer_url: event.image || undefined,
    description: event.description || undefined,
    featured: event.featured,
  }
}

function seatSectionsToDb(eventId: string, sections: SeatSection[]) {
  return sections.map(s => ({
    name: s.name,
    price: s.price,
    color: s.color || null,
    seats: s.seats,
    available: s.available,
    rows: s.rows,
    cols: s.cols,
  }))
}

function musicAlbumToDb(album: MusicAlbum) {
  return {
    title: album.title,
    artist: album.artist || 'Phelixyos',
    cover_url: album.cover || undefined,
    release_date: album.releaseDate || undefined,
    genre: album.genre || undefined,
    type: album.type,
    description: album.description || undefined,
    featured: false,
  }
}

function trackToDb(releaseId: string, track: Track, idx: number) {
  return {
    release_id: releaseId,
    title: track.title,
    duration: track.duration || undefined,
    feat: track.feat || undefined,
    track_number: idx + 1,
    audio_preview_url: track.audioPreviewUrl || undefined,
  }
}

function albumToDb(album: Album) {
  return {
    name: album.name,
    icon: album.icon || 'Image',
    description: album.description || undefined,
    cover_url: album.cover || undefined,
  }
}

function mediaItemsToDb(albumId: string, items: MediaItem[]) {
  return items.map(m => ({
    album_id: albumId,
    src: m.src,
    title: m.title || undefined,
    is_video: m.isVideo || false,
  }))
}

function blogPostToDb(post: BlogPost) {
  return {
    title: post.title,
    slug: post.slug,
    content: post.content || '',
    excerpt: post.excerpt || undefined,
    cover_url: post.cover || undefined,
    author: post.author || 'Phelixyos',
    published: post.published,
    featured: post.featured,
    tags: post.tags || [],
  }
}

function testimonialToDb(t: Testimonial) {
  return {
    name: t.name,
    role: t.role || undefined,
    content: t.content,
    rating: t.rating,
    avatar_url: t.avatar || undefined,
    featured: t.featured,
    sort_order: t.sortOrder,
  }
}

/* ═══════════════════════════════════════════════════════
   SYNC HOOK: Used by admin panels to persist to Supabase
   Falls back silently if Supabase is not configured
   ═══════════════════════════════════════════════════════ */

type SupabaseOp = () => Promise<any>

export function useSyncToSupabase() {
  const { dispatch } = useAdmin()

  const sync = useCallback(async (action: AdminAction, supabaseOp?: SupabaseOp) => {
    // Always update local state first
    dispatch(action)

    // Then try Supabase (best-effort)
    if (supabaseOp) {
      try {
        await supabaseOp()
      } catch (err: any) {
        console.warn('Supabase sync failed (data saved locally):', err?.message || err)
      }
    }
  }, [dispatch])

  return sync
}

/* ═══════════════════════════════════════════════════════
   SPECIFIC SYNC WRAPPERS for each data type
   Each calls dispatch + the corresponding DB function
   ═══════════════════════════════════════════════════════ */

export function useEventSync() {
  const sync = useSyncToSupabase()

  const addEvent = async (event: Event) => {
    await sync(
      { type: 'ADD_EVENT', payload: event },
      () => dbCreateEvent(eventToDb(event)).then(result => {
        // Save seat sections after event is created
        if (result && event.sections.length > 0) {
          return dbSaveSeatSections(result.id, seatSectionsToDb(result.id, event.sections))
        }
      })
    )
  }

  const updateEvent = async (event: Event) => {
    await sync(
      { type: 'UPDATE_EVENT', payload: event },
      () => dbUpdateEvent(event.id, eventToDb(event) as any)
    )
  }

  const removeEvent = async (id: string) => {
    await sync(
      { type: 'DELETE_EVENT', payload: id },
      () => dbDeleteEvent(id)
    )
  }

  return { addEvent, updateEvent, removeEvent }
}

export function useMusicSync() {
  const sync = useSyncToSupabase()

  const addAlbum = async (album: MusicAlbum) => {
    await sync(
      { type: 'ADD_MUSIC_ALBUM', payload: album },
      () => dbCreateRelease(musicAlbumToDb(album)).then(result => {
        if (result && album.tracks.length > 0) {
          return Promise.all(album.tracks.map((t, i) => dbAddTrack(trackToDb(result.id, t, i))))
        }
      })
    )
  }

  const updateAlbum = async (album: MusicAlbum) => {
    await sync(
      { type: 'UPDATE_MUSIC_ALBUM', payload: album },
      () => dbUpdateRelease(album.id, musicAlbumToDb(album) as any)
    )
  }

  const removeAlbum = async (id: string) => {
    await sync(
      { type: 'DELETE_MUSIC_ALBUM', payload: id },
      () => dbDeleteRelease(id)
    )
  }

  const addTrackToAlbum = async (albumId: string, track: Track) => {
    await sync(
      { type: 'ADD_TRACK', payload: { albumId, track } },
      () => dbAddTrack(trackToDb(albumId, track, 99))
    )
  }

  const removeTrack = async (albumId: string, trackId: string) => {
    await sync(
      { type: 'DELETE_TRACK', payload: { albumId, trackId } },
      () => dbDeleteTrack(trackId)
    )
  }

  return { addAlbum, updateAlbum, removeAlbum, addTrackToAlbum, removeTrack }
}

export function useGallerySync() {
  const sync = useSyncToSupabase()

  const addAlbum = async (album: Album) => {
    await sync(
      { type: 'ADD_ALBUM', payload: album },
      () => dbCreateAlbum(albumToDb(album))
    )
  }

  const updateAlbum = async (album: Album) => {
    await sync(
      { type: 'UPDATE_ALBUM', payload: album },
      () => dbUpdateAlbum(album.id, albumToDb(album) as any)
    )
  }

  const removeAlbum = async (id: string) => {
    await sync(
      { type: 'DELETE_ALBUM', payload: id },
      () => dbDeleteAlbum(id)
    )
  }

  const addMedia = async (albumId: string, items: MediaItem[]) => {
    await sync(
      { type: 'ADD_MEDIA', payload: { albumId, items } },
      () => dbAddMediaItems(mediaItemsToDb(albumId, items))
    )
  }

  const removeMedia = async (albumId: string, mediaId: string) => {
    await sync(
      { type: 'DELETE_MEDIA', payload: { albumId, mediaId } },
      () => dbDeleteMediaItem(mediaId)
    )
  }

  return { addAlbum, updateAlbum, removeAlbum, addMedia, removeMedia }
}

export function useBlogSync() {
  const sync = useSyncToSupabase()

  const addPost = async (post: BlogPost) => {
    await sync(
      { type: 'ADD_BLOG_POST', payload: post },
      () => dbCreateBlogPost(blogPostToDb(post)).catch(() => {})
    )
  }

  const updatePost = async (post: BlogPost) => {
    await sync(
      { type: 'UPDATE_BLOG_POST', payload: post },
      () => dbUpdateBlogPost(post.id, blogPostToDb(post) as any)
    )
  }

  const removePost = async (id: string) => {
    await sync(
      { type: 'DELETE_BLOG_POST', payload: id },
      () => dbDeleteBlogPost(id)
    )
  }

  return { addPost, updatePost, removePost }
}

export function useTestimonialSync() {
  const sync = useSyncToSupabase()

  const addTestimonial = async (t: Testimonial) => {
    await sync(
      { type: 'ADD_TESTIMONIAL', payload: t },
      () => dbCreateTestimonial(testimonialToDb(t)).catch(() => {})
    )
  }

  const updateTestimonial = async (t: Testimonial) => {
    await sync(
      { type: 'UPDATE_TESTIMONIAL', payload: t },
      () => dbUpdateTestimonial(t.id, testimonialToDb(t) as any)
    )
  }

  const removeTestimonial = async (id: string) => {
    await sync(
      { type: 'DELETE_TESTIMONIAL', payload: id },
      () => dbDeleteTestimonial(id)
    )
  }

  return { addTestimonial, updateTestimonial, removeTestimonial }
}

export function useBookingSync() {
  const sync = useSyncToSupabase()

  const updateBookingStatus = async (id: string, status: string) => {
    await sync(
      { type: 'UPDATE_BOOKING_STATUS', payload: { id, status } } as AdminAction,
      () => dbUpdateInquiryStatus(id, status as any)
    )
  }

  const removeBooking = async (id: string) => {
    await sync(
      { type: 'DELETE_BOOKING', payload: id } as AdminAction,
      () => dbDeleteInquiry(id)
    )
  }

  return { updateBookingStatus, removeBooking }
}

export function useSettingsSync() {
  const sync = useSyncToSupabase()

  const saveSettings = async (payload: Record<string, any>) => {
    await sync(
      { type: 'UPDATE_SETTINGS', payload } as AdminAction,
      async () => {
        // Save each scalar setting individually to site_settings table
        const entries = Object.entries(payload)
        for (const [key, value] of entries) {
          // Skip complex objects — socialLinks is handled differently
          if (key === 'socialLinks') continue
          try {
            await dbUpdateSiteSetting(key, value)
          } catch {
            // Individual setting save failures are non-critical
          }
        }
      }
    )
  }

  return { saveSettings }
}

/* ═══════════════════════════════════════════════════════
   EXISTING: Load from Supabase into admin store on auth
   ═══════════════════════════════════════════════════════ */

export function useSupabaseSync() {
  const { session } = useAuth()
  const { dispatch, state } = useAdmin()
  const synced = useRef(false)

  useEffect(() => {
    if (!session || synced.current) return
    synced.current = true

    const loadFromSupabase = async () => {
      try {
        const [releases, events, albums, inquiries, blogPosts, testimonials, rsvps] = await Promise.all([
          fetchReleases().catch(() => null),
          fetchEvents().catch(() => null),
          fetchAlbums().catch(() => null),
          fetchInquiries().catch(() => null),
          fetchBlogPosts(true).catch(() => null),
          fetchTestimonials().catch(() => null),
          fetchEventRsvps().catch(() => null),
        ])

        // Transform Supabase data -> admin store format
        const newState: any = { ...state }

        if (releases && releases.length > 0) {
          newState.musicAlbums = releases.map(r => ({
            id: r.id,
            title: r.title,
            artist: r.artist,
            cover: r.cover_url || '',
            releaseDate: r.release_date || '',
            genre: r.genre || '',
            type: r.type,
            description: r.description || '',
            createdAt: r.created_at,
            tracks: (r.tracks || []).map(t => ({
              id: t.id,
              title: t.title,
              duration: t.duration || '',
              feat: t.feat || undefined,
              audioPreviewUrl: t.audio_preview_url || undefined,
            })),
            streamingLinks: (r.streaming_links || []).map(l => ({
              platform: l.platform,
              url: l.url,
            })),
          }))
        }

        if (events && events.length > 0) {
          newState.events = events.map(e => {
            const dateObj = new Date(e.date)
            const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC']
            return {
              id: e.id,
              title: e.title,
              date: `${months[dateObj.getMonth()]} ${dateObj.getDate()}`,
              fullDate: dateObj.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }),
              time: e.time || '',
              venue: e.venue || '',
              genre: e.genre || '',
              tickets: e.ticket_status as 'Available' | 'Limited' | 'Sold Out',
              image: e.flyer_url || '',
              featured: e.featured,
              description: e.description || '',
              sections: (e.seat_sections || []).map(s => ({
                id: s.id,
                name: s.name,
                price: Number(s.price),
                color: s.color || 'from-cyan-400/30 to-cyan-500/20',
                seats: s.seats,
                available: s.available,
                rows: s.rows,
                cols: s.cols,
              })),
            }
          })
        }

        if (albums && albums.length > 0) {
          newState.albums = albums.map(a => ({
            id: a.id,
            name: a.name,
            icon: a.icon || 'Image',
            description: a.description || '',
            cover: a.cover_url || '',
            items: (a.media_items || []).map(m => ({
              id: m.id,
              src: m.src,
              title: m.title || '',
              isVideo: m.is_video,
              albumId: a.id,
              addedAt: m.added_at,
            })),
            createdAt: a.created_at,
          }))
        }

        if (blogPosts && blogPosts.length > 0) {
          newState.blogPosts = blogPosts.map(p => ({
            id: p.id,
            title: p.title,
            slug: p.slug,
            content: p.content || '',
            excerpt: p.excerpt || '',
            cover: p.cover_url || '',
            author: p.author || 'Phelixyos',
            published: p.published,
            featured: p.featured,
            tags: p.tags || [],
            createdAt: p.created_at,
            updatedAt: p.updated_at,
          }))
        }

        if (testimonials && testimonials.length > 0) {
          newState.testimonials = testimonials.map(t => ({
            id: t.id,
            name: t.name,
            role: t.role || '',
            content: t.content,
            rating: t.rating,
            avatar: t.avatar_url || '',
            featured: t.featured,
            sortOrder: t.sort_order,
            createdAt: t.created_at,
          }))
        }

        if (rsvps && rsvps.length > 0) {
          newState.rsvps = rsvps.map(r => ({
            id: r.id,
            eventId: r.event_id,
            eventTitle: r.event_title || '',
            name: r.name,
            email: r.email,
            phone: r.phone || '',
            guests: r.guests,
            status: r.status,
            createdAt: r.created_at,
          }))
        }

        if (inquiries && inquiries.length > 0) {
          newState.bookings = inquiries.map(i => ({
            id: i.id,
            name: i.name,
            email: i.email,
            phone: i.phone,
            event: i.plan_name ? `DJ Booking: ${i.plan_name}` : `Inquiry #${i.id.slice(0, 8)}`,
            eventId: i.event_id || i.id,
            date: new Date(i.created_at).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }),
            amount: i.amount || 0,
            status: (i.status === 'new' || i.status === 'read' ? 'Pending' : (i.status === 'replied' ? 'Confirmed' : 'Cancelled')) as any,
            sections: [],
            message: i.message || '',
            paymentMethod: (i.payment_method || 'card') as any,
            createdAt: i.created_at,
          }))
        }

        dispatch({ type: 'LOAD_STATE', payload: newState })
      } catch (err) {
        console.warn('Supabase sync failed (data may not be set up yet):', err)
      }
    }

    loadFromSupabase()
  }, [session]) // eslint-disable-line react-hooks/exhaustive-deps
}

/**
 * Component wrapper for useSupabaseSync
 */
export function SupabaseSync({ children }: { children: React.ReactNode }) {
  useSupabaseSync()
  return <>{children}</>
}
