import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Send, Users, Mail, Clock, CheckCircle2 } from 'lucide-react'
import { useAdmin, generateId, type NewsletterCampaign } from '@/lib/admin-store'
import { useSyncToSupabase } from '@/lib/supabase-sync'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { fetchSubscribers, createNewsletterCampaign as dbCreateNewsletterCampaign } from '@/lib/db'

const EASE = [0.25, 1, 0.5, 1]

export default function AdminNewsletter() {
  const { state } = useAdmin()
  const sync = useSyncToSupabase()
  const [subscriberCount, setSubscriberCount] = useState(0)
  const [subject, setSubject] = useState('')
  const [body, setBody] = useState('')
  const [sending, setSending] = useState(false)
  const [sent, setSent] = useState(false)

  useEffect(() => {
    fetchSubscribers()
      .then(data => setSubscriberCount(data.length))
      .catch(() => {})
  }, [])

  const handleSend = async () => {
    if (!subject.trim() || subscriberCount === 0) return
    setSending(true)

    const campaign: NewsletterCampaign = {
      id: generateId(),
      subject: subject.trim(),
      body: body.trim(),
      sentAt: new Date().toISOString(),
      recipientCount: subscriberCount,
      createdAt: new Date().toISOString(),
    }

    await sync(
      { type: 'ADD_NEWSLETTER_CAMPAIGN', payload: campaign },
      () => dbCreateNewsletterCampaign({
        subject: campaign.subject,
        body: campaign.body,
        recipient_count: subscriberCount,
        sent_at: campaign.sentAt!,
      })
    )

    setSending(false)
    setSent(true)
    setTimeout(() => { setSent(false); setSubject(''); setBody('') }, 2000)
  }

  const copyEmails = async () => {
    try {
      const subs = await fetchSubscribers()
      const emails = subs.map(s => s.email).join(', ')
      await navigator.clipboard.writeText(emails)
      alert(`${subs.length} email(s) copied to clipboard`)
    } catch {}
  }

  return (
    <div>
      {/* Compose */}
      <div className="mb-8 rounded-2xl border border-cyan-400/10 bg-surface-card/40 p-6">
        <h3 className="text-sm font-bold font-display text-white mb-4">Compose Newsletter</h3>
        <div className="space-y-4">
          <div className="flex items-center gap-3 p-3 rounded-lg bg-cyan-400/5 border border-cyan-400/10">
            <Users className="w-4 h-4 text-cyan-400" />
            <span className="text-sm text-white/70">
              <strong className="text-cyan-400">{subscriberCount}</strong> subscribers will receive this
            </span>
            {subscriberCount > 0 && (
              <Button variant="outline" size="sm" onClick={copyEmails} className="ml-auto">
                Copy Emails
              </Button>
            )}
          </div>

          <div>
            <label className="text-[0.4rem] tracking-[0.2em] uppercase text-text-muted block mb-1.5">Subject</label>
            <Input
              value={subject}
              onChange={e => setSubject(e.target.value)}
              placeholder="Newsletter subject line"
            />
          </div>
          <div>
            <label className="text-[0.4rem] tracking-[0.2em] uppercase text-text-muted block mb-1.5">Body</label>
            <textarea
              value={body}
              onChange={e => setBody(e.target.value)}
              className="w-full h-40 bg-[#0a192f]/80 border border-cyan-400/10 rounded-lg px-4 py-3 text-sm text-white/80 placeholder:text-text-muted focus:outline-none focus:border-cyan-400/30 transition-colors resize-y"
              placeholder="Write your newsletter content here..."
            />
          </div>

          <div className="flex items-center gap-3">
            <Button
              variant="default"
              size="sm"
              onClick={handleSend}
              disabled={sending || !subject.trim() || subscriberCount === 0}
              className="flex items-center gap-2"
            >
              {sent ? (
                <><CheckCircle2 className="w-4 h-4" /> Sent!</>
              ) : sending ? (
                <><Clock className="w-4 h-4 animate-spin" /> Sending...</>
              ) : (
                <><Send className="w-4 h-4" /> Send Newsletter</>
              )}
            </Button>
            <p className="text-[0.35rem] text-text-muted">
              Note: Emails are logged as campaigns. For actual delivery, connect an email service.
            </p>
          </div>
        </div>
      </div>

      {/* Campaign History */}
      <div>
        <h3 className="text-sm font-bold font-display text-white mb-4">Campaign History</h3>
        {state.newsletterCampaigns.length === 0 ? (
          <p className="text-text-muted text-sm text-center py-8">No campaigns sent yet.</p>
        ) : (
          <div className="space-y-2">
            {state.newsletterCampaigns.map((c, i) => (
              <motion.div
                key={c.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: i * 0.03 }}
                className="rounded-xl border border-cyan-400/10 bg-surface-card/30 p-4"
              >
                <div className="flex items-center justify-between">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <Mail className="w-3.5 h-3.5 text-cyan-400" />
                      <span className="text-sm font-medium text-white truncate">{c.subject}</span>
                    </div>
                    <div className="flex items-center gap-3 mt-1 text-[0.35rem] text-text-muted">
                      <span className="flex items-center gap-1"><Send className="w-3 h-3" /> {c.recipientCount} recipients</span>
                      {c.sentAt && <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {new Date(c.sentAt).toLocaleDateString()}</span>}
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
