import { supabase, type DbRelease, type DbTrack, type DbStreamingLink, type DbEvent, type DbSeatSection, type DbInquiry, type DbAlbum, type DbMediaItem, type DbSubscriber, type DbBlogPost, type DbTestimonial, type DbEventRsvp, type DbNewsletterCampaign } from './supabase'

const IS_CONFIGURED = supabase !== null

function requireSupabase() {
  if (!IS_CONFIGURED) throw new Error('Supabase not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env')
  return supabase!
}

// ═════════════════════════════════════════════════════
// RELEASES & TRACKS
// ═════════════════════════════════════════════════════

export async function fetchReleases(): Promise<DbRelease[]> {
  const sb = requireSupabase()
  const { data } = await sb
    .from('releases')
    .select('*, tracks(*), streaming_links(*)')
    .order('release_date', { ascending: false })
  return data ?? []
}

export async function createRelease(release: {
  title: string; artist?: string; cover_url?: string; release_date?: string
  genre?: string; type: 'Album' | 'EP' | 'Single'; description?: string; featured?: boolean
}) {
  const sb = requireSupabase()
  const { data, error } = await sb.from('releases').insert(release).select().single()
  if (error) throw error
  return data
}

export async function updateRelease(id: string, updates: Partial<DbRelease>) {
  const sb = requireSupabase()
  const { error } = await sb.from('releases').update(updates).eq('id', id)
  if (error) throw error
}

export async function deleteRelease(id: string) {
  const sb = requireSupabase()
  const { error } = await sb.from('releases').delete().eq('id', id)
  if (error) throw error
}

export async function addTrack(track: {
  release_id: string; title: string; duration?: string; feat?: string; track_number?: number; audio_preview_url?: string
}) {
  const sb = requireSupabase()
  const { data, error } = await sb.from('tracks').insert(track).select().single()
  if (error) throw error
  return data
}

export async function deleteTrack(id: string) {
  const sb = requireSupabase()
  const { error } = await sb.from('tracks').delete().eq('id', id)
  if (error) throw error
}

export async function addStreamingLink(link: { release_id: string; platform: string; url: string }) {
  const sb = requireSupabase()
  const { error } = await sb.from('streaming_links').insert(link)
  if (error) throw error
}

// ═════════════════════════════════════════════════════
// EVENTS
// ═════════════════════════════════════════════════════

export async function fetchEvents(): Promise<DbEvent[]> {
  const sb = requireSupabase()
  const { data } = await sb
    .from('events')
    .select('*, seat_sections(*)')
    .order('date', { ascending: true })
  return data ?? []
}

export async function createEvent(event: {
  title: string; date: string; time?: string; venue?: string; city?: string
  genre?: string; ticket_status?: string; flyer_url?: string; description?: string; featured?: boolean
}) {
  const sb = requireSupabase()
  const { data, error } = await sb.from('events').insert(event).select().single()
  if (error) throw error
  return data
}

export async function updateEvent(id: string, updates: Partial<DbEvent>) {
  const sb = requireSupabase()
  const { error } = await sb.from('events').update(updates).eq('id', id)
  if (error) throw error
}

export async function deleteEvent(id: string) {
  const sb = requireSupabase()
  const { error } = await sb.from('events').delete().eq('id', id)
  if (error) throw error
}

export async function saveSeatSections(eventId: string, sections: Omit<DbSeatSection, 'id' | 'event_id'>[]) {
  const sb = requireSupabase()
  await sb.from('seat_sections').delete().eq('event_id', eventId)
  const { error } = await sb.from('seat_sections').insert(
    sections.map(s => ({ ...s, event_id: eventId }))
  )
  if (error) throw error
}

// ═════════════════════════════════════════════════════
// INQUIRIES (Booking submissions)
// ═════════════════════════════════════════════════════

export async function fetchInquiries(): Promise<DbInquiry[]> {
  const sb = requireSupabase()
  const { data } = await sb
    .from('inquiries')
    .select('*')
    .order('created_at', { ascending: false })
  return data ?? []
}

export async function updateInquiryStatus(id: string, status: DbInquiry['status']) {
  const sb = requireSupabase()
  const { error } = await sb.from('inquiries').update({ status }).eq('id', id)
  if (error) throw error
}

export async function deleteInquiry(id: string) {
  const sb = requireSupabase()
  const { error } = await sb.from('inquiries').delete().eq('id', id)
  if (error) throw error
}

// ═════════════════════════════════════════════════════
// ALBUMS & MEDIA (Gallery)
// ═════════════════════════════════════════════════════

export async function fetchAlbums(): Promise<DbAlbum[]> {
  const sb = requireSupabase()
  const { data } = await sb
    .from('albums')
    .select('*, media_items(*)')
    .order('created_at', { ascending: false })
  return data ?? []
}

export async function createAlbum(album: { name: string; icon?: string; description?: string; cover_url?: string }) {
  const sb = requireSupabase()
  const { data, error } = await sb.from('albums').insert(album).select().single()
  if (error) throw error
  return data
}

export async function updateAlbum(id: string, updates: Partial<DbAlbum>) {
  const sb = requireSupabase()
  const { error } = await sb.from('albums').update(updates).eq('id', id)
  if (error) throw error
}

export async function deleteAlbum(id: string) {
  const sb = requireSupabase()
  const { error } = await sb.from('albums').delete().eq('id', id)
  if (error) throw error
}

export async function addMediaItems(items: { album_id: string; src: string; title?: string; is_video?: boolean }[]) {
  const sb = requireSupabase()
  const { error } = await sb.from('media_items').insert(items)
  if (error) throw error
}

export async function deleteMediaItem(id: string) {
  const sb = requireSupabase()
  const { error } = await sb.from('media_items').delete().eq('id', id)
  if (error) throw error
}

// ═════════════════════════════════════════════════════
// SUBSCRIBERS
// ═════════════════════════════════════════════════════

export async function fetchSubscribers(): Promise<DbSubscriber[]> {
  const sb = requireSupabase()
  const { data } = await sb
    .from('subscribers')
    .select('*')
    .order('subscribed_at', { ascending: false })
  return data ?? []
}

export async function addSubscriber(email: string, name?: string, source?: string) {
  const sb = requireSupabase()
  const { error } = await sb.from('subscribers').insert({ email, name, source })
  if (error && error.code !== '23505') throw error
}

// ═════════════════════════════════════════════════════
// BLOG POSTS
// ═════════════════════════════════════════════════════

export async function fetchBlogPosts(publishedOnly = false): Promise<DbBlogPost[]> {
  const sb = requireSupabase()
  let query = sb.from('blog_posts').select('*').order('created_at', { ascending: false })
  if (publishedOnly) query = query.eq('published', true)
  const { data } = await query
  return data ?? []
}

export async function createBlogPost(post: {
  title: string; slug: string; content?: string; excerpt?: string
  cover_url?: string; author?: string; published?: boolean; featured?: boolean; tags?: string[]
}) {
  const sb = requireSupabase()
  const { data, error } = await sb.from('blog_posts').insert(post).select().single()
  if (error) throw error
  return data
}

export async function updateBlogPost(id: string, updates: Partial<DbBlogPost>) {
  const sb = requireSupabase()
  const { error } = await sb.from('blog_posts').update(updates).eq('id', id)
  if (error) throw error
}

export async function deleteBlogPost(id: string) {
  const sb = requireSupabase()
  const { error } = await sb.from('blog_posts').delete().eq('id', id)
  if (error) throw error
}

// ═════════════════════════════════════════════════════
// TESTIMONIALS
// ═════════════════════════════════════════════════════

export async function fetchTestimonials(): Promise<DbTestimonial[]> {
  const sb = requireSupabase()
  const { data } = await sb
    .from('testimonials')
    .select('*')
    .order('sort_order', { ascending: true })
  return data ?? []
}

export async function createTestimonial(testimonial: {
  name: string; role?: string; content: string; rating?: number
  avatar_url?: string; featured?: boolean; sort_order?: number
}) {
  const sb = requireSupabase()
  const { data, error } = await sb.from('testimonials').insert(testimonial).select().single()
  if (error) throw error
  return data
}

export async function updateTestimonial(id: string, updates: Partial<DbTestimonial>) {
  const sb = requireSupabase()
  const { error } = await sb.from('testimonials').update(updates).eq('id', id)
  if (error) throw error
}

export async function deleteTestimonial(id: string) {
  const sb = requireSupabase()
  const { error } = await sb.from('testimonials').delete().eq('id', id)
  if (error) throw error
}

// ═════════════════════════════════════════════════════
// EVENT RSVPs
// ═════════════════════════════════════════════════════

export async function fetchEventRsvps(eventId?: string): Promise<DbEventRsvp[]> {
  const sb = requireSupabase()
  let query = sb.from('event_rsvps').select('*').order('created_at', { ascending: false })
  if (eventId) query = query.eq('event_id', eventId)
  const { data } = await query
  return data ?? []
}

export async function createEventRsvp(rsvp: {
  event_id: string; event_title?: string; name: string; email: string; phone?: string; guests?: number
}) {
  const sb = requireSupabase()
  const { data, error } = await sb.from('event_rsvps').insert(rsvp).select().single()
  if (error && error.code === '23505') throw new Error('You already RSVP\'d to this event')
  if (error) throw error
  return data
}

export async function deleteEventRsvp(id: string) {
  const sb = requireSupabase()
  const { error } = await sb.from('event_rsvps').delete().eq('id', id)
  if (error) throw error
}

// ═════════════════════════════════════════════════════
// NEWSLETTER CAMPAIGNS
// ═════════════════════════════════════════════════════

export async function fetchNewsletterCampaigns(): Promise<DbNewsletterCampaign[]> {
  const sb = requireSupabase()
  const { data } = await sb
    .from('newsletter_campaigns')
    .select('*')
    .order('created_at', { ascending: false })
  return data ?? []
}

export async function createNewsletterCampaign(campaign: {
  subject: string; body?: string; recipient_count?: number; sent_at?: string
}) {
  const sb = requireSupabase()
  const { data, error } = await sb.from('newsletter_campaigns').insert(campaign).select().single()
  if (error) throw error
  return data
}

// ═════════════════════════════════════════════════════
// SITE SETTINGS
// ═════════════════════════════════════════════════════

export async function fetchSiteSettings(): Promise<Record<string, any>> {
  const sb = requireSupabase()
  const { data } = await sb.from('site_settings').select('key, value')
  const result: Record<string, any> = {}
  data?.forEach(row => { result[row.key] = row.value })
  return result
}

export async function updateSiteSetting(key: string, value: any) {
  const sb = requireSupabase()
  const { error } = await sb.from('site_settings').upsert(
    { key, value, updated_at: new Date().toISOString() },
    { onConflict: 'key' }
  )
  if (error) throw error
}

// ═════════════════════════════════════════════════════
// STORAGE (file uploads)
// ═════════════════════════════════════════════════════

export async function uploadFile(bucket: string, path: string, file: File) {
  const sb = requireSupabase()
  const { data, error } = await sb.storage.from(bucket).upload(path, file, { upsert: true })
  if (error) throw error
  const { data: { publicUrl } } = sb.storage.from(bucket).getPublicUrl(data.path)
  return publicUrl
}

export async function deleteFile(bucket: string, path: string) {
  const sb = requireSupabase()
  const { error } = await sb.storage.from(bucket).remove([path])
  if (error) throw error
}
