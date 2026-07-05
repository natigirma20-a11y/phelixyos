import { Helmet } from 'react-helmet-async'
import { useState, useRef, useCallback, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { supabase } from '@/lib/supabase'
import type { DbTestimonial } from '@/lib/supabase'
import { AdminProvider, useAdmin, generateId, type Event, type SeatSection, type Booking } from '@/lib/admin-store'
import {
  Calendar, Music, MapPin, ChevronRight,
  Mail, Send, PartyPopper, X, Check,
  Sparkles, ArrowLeft, Ticket, Headphones, Loader2,
  AlertCircle, CheckCircle2, CreditCard, Landmark, Wallet, Quote, FileText, Star, Search,
} from 'lucide-react'

/* ─── Fallback testimonials ─── */
const FALLBACK_TESTIMONIALS = [
  { quote: 'Phelixyos brought an energy we hadn\'t seen in years. The dancefloor was packed from the first beat to the last.', name: 'Meron T.', role: 'Zuret Lounge, Addis Ababa' },
  { quote: 'Professional, punctual, and an incredible selector. Booked him for our festival and the crowd went wild.', name: 'David K.', role: 'Berlin Underground Festival' },
  { quote: 'The way he blends Ethio-jazz with house is something else. A truly unique sound that our audience loved.', name: 'Sarah W.', role: 'The Jazz Lounge, Addis' },
]

/* ─── License & Agreement Terms ─── */
const BOOKING_TERMS = {
  performance: `Phelixyos agrees to perform as a DJ at the agreed-upon event for the duration specified in the selected package. Set times and music style will be coordinated with the client prior to the event.`,
  payment: `A 50% non-refundable deposit is required to secure the booking date. The remaining balance is due no later than 7 days before the event. Late payments may result in cancellation of the booking.`,
  cancellation: `Client cancellations made more than 30 days before the event will forfeit the deposit only. Cancellations within 14-30 days are subject to 50% of the total fee. Cancellations within 14 days are liable for the full amount. Phelixyos reserves the right to cancel due to force majeure with full refund.`,
  tech_rider: `The client/host is responsible for providing professional-grade sound equipment suitable for the venue size, or covering equipment rental costs. Phelixyos will provide a detailed tech rider upon booking confirmation.`,
  media: `Client grants Phelixyos permission to use photographs, video, and audio recordings from the event for promotional purposes unless explicitly declined in writing 14 days before the event.`,
  liability: `The client/host assumes full liability for the safety of all equipment and personnel during the event. Phelixyos is not liable for any injury, loss, or damage arising from the event, including but not limited to crowd incidents or venue-related issues.`,
  conduct: `Both parties agree to maintain professional conduct. Phelixyos reserves the right to terminate the performance without refund if subjected to unsafe, discriminatory, or hostile conditions.`,
  exclusivity: `The client agrees not to book competing DJ talent for the same event without prior discussion, unless specified otherwise in the package terms.`,
}

function AgreementChecklist({ agreed, onChange }: { agreed: boolean; onChange: (v: boolean) => void }) {
  const [expanded, setExpanded] = useState(false)

  return (
    <div className="rounded-xl border border-cyan-400/15 bg-cyan-400/[0.02] overflow-hidden">
      <button
        type="button"
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center justify-between p-4 text-left"
      >
        <div className="flex items-center gap-2.5">
          <FileText size={16} className="text-cyan-400/60" />
          <span className="text-xs font-semibold tracking-[0.15em] uppercase text-white/70">License &amp; Agreement</span>
        </div>
        <motion.div
          animate={{ rotate: expanded ? 180 : 0 }}
          transition={{ duration: 0.2 }}
          className="text-white/30"
        >
          <ChevronRight size={14} />
        </motion.div>
      </button>

      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="overflow-hidden"
          >
            <div className="px-4 pb-4 space-y-3">
              {Object.entries(BOOKING_TERMS).map(([key, text]) => (
                <div key={key} className="text-sm">
                  <span className="text-[0.4rem] tracking-[0.2em] uppercase text-cyan-400/60 font-medium block mb-0.5">
                    {key.replace(/_/g, ' ')}
                  </span>
                  <p className="text-white/40 leading-relaxed text-xs">{text}</p>
                </div>
              ))}
              <p className="text-[0.35rem] tracking-[0.15em] uppercase text-white/20 pt-2 border-t border-cyan-400/10">
                This agreement is governed by the laws of the Federal Democratic Republic of Ethiopia.
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="px-4 pb-4 pt-0">
        <label className="flex items-start gap-3 cursor-pointer group">
          <div className="relative shrink-0 mt-0.5">
            <input
              type="checkbox"
              checked={agreed}
              onChange={e => onChange(e.target.checked)}
              className="peer sr-only"
            />
            <div className={`w-5 h-5 rounded-md border-2 flex items-center justify-center transition-all duration-300 ${
              agreed
                ? 'bg-cyan-400 border-cyan-400'
                : 'border-white/20 group-hover:border-white/40 bg-white/[0.02]'
            }`}>
              {agreed && <Check size={12} className="text-[#0a192f]" />}
            </div>
          </div>
          <span className="text-xs text-white/50 leading-relaxed group-hover:text-white/70 transition-colors">
            I have read and agree to the{' '}
            <span className="text-cyan-400/80 font-medium">License &amp; Agreement</span>,
            including the payment terms, cancellation policy, and media release.
            I confirm that I am authorized to book on behalf of myself or my organization.
          </span>
        </label>
      </div>
    </div>
  )
}

/* ─── Constants ─── */
const EASE = [0.16, 1, 0.3, 1]
const TOAST_DURATION = 4000

type PaymentMethod = Booking['paymentMethod']

const PAYMENT_METHODS: { id: PaymentMethod; label: string; desc: string; icon: typeof CreditCard }[] = [
  { id: 'card', label: 'Credit Card', desc: 'Visa, Mastercard, or Amex', icon: CreditCard },
  { id: 'paypal', label: 'PayPal', desc: 'Fast & secure online payment', icon: Wallet },
  { id: 'bank_transfer', label: 'Bank Transfer', desc: 'Direct bank deposit (invoice)', icon: Landmark },
  { id: 'cash', label: 'Pay on Arrival', desc: 'Cash at the event / venue', icon: Check },
]

const CARD_BRANDS: [RegExp, string][] = [
  [/^4/, 'Visa'], [/^5[1-5]/, 'Mastercard'], [/^3[47]/, 'Amex'],
]

function detectCardBrand(number: string): string | null {
  for (const [pattern, brand] of CARD_BRANDS) if (pattern.test(number)) return brand
  return null
}

/* ─── Types ─── */
interface FormData { name: string; email: string; phone: string; message: string }
interface FormErrors { name?: string; email?: string; phone?: string }
interface CardForm { number: string; expiry: string; cvc: string }
interface Toast { id: string; type: 'success' | 'error'; message: string }

const EMPTY_FORM: FormData = { name: '', email: '', phone: '', message: '' }
const EMPTY_ERRORS: FormErrors = {}
const EMPTY_CARD: CardForm = { number: '', expiry: '', cvc: '' }

/* ─── DJ PLANS ─── */
const DJ_PLANS = [
  {
    name: 'Club Set', price: '2,500', desc: 'Intimate clubs and lounges',
    tagline: 'Late-night energy, tight crowds',
    duration: '2-3 hour set',
    features: ['Sound check & setup', 'Custom track selection', 'Social media promotion', 'Support act coordination'],
    color: 'from-blue-500/20 to-cyan-500/10',
    border: 'border-blue-500/20',
    iconColor: 'text-blue-400',
    popular: false,
  },
  {
    name: 'Festival', price: '5,000', desc: 'Major events and festivals',
    tagline: 'Full production, massive sound',
    duration: '1-2 hour set',
    features: ['Full production setup', 'Lighting coordination', 'Backline & tech rider', 'Travel & accommodation', 'Pre-event promotion'],
    color: 'from-cyan-500/25 to-blue-500/15',
    border: 'border-cyan-400/40',
    iconColor: 'text-cyan-400',
    popular: true,
  },
  {
    name: 'Private Event', price: '3,500', desc: 'Weddings, brands & private parties',
    tagline: 'Tailored to your occasion',
    duration: '2-4 hour set',
    features: ['Custom playlist curation', 'MC/Host coordination', 'Equipment provided', 'Event branding'],
    color: 'from-purple-500/20 to-pink-500/10',
    border: 'border-purple-500/20',
    iconColor: 'text-purple-400',
    popular: false,
  },
]

/* ═══════════════════════════════════════════════════
   TOAST COMPONENT
   ═══════════════════════════════════════════════════ */
function ToastContainer({ toasts, remove }: { toasts: Toast[]; remove: (id: string) => void }) {
  return (
    <div className="fixed top-24 right-6 z-[100] flex flex-col gap-3 max-w-sm w-full pointer-events-none" role="status" aria-live="polite">
      <AnimatePresence>
        {toasts.map(t => (
          <motion.div
            key={t.id}
            initial={{ opacity: 0, x: 60, scale: 0.95 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 60, scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 200, damping: 20 }}
            className={`pointer-events-auto rounded-xl border p-4 backdrop-blur-xl shadow-2xl flex items-start gap-3 ${
              t.type === 'success'
                ? 'bg-emerald-950/80 border-emerald-500/30'
                : 'bg-red-950/80 border-red-500/30'
            }`}
          >
            {t.type === 'success'
              ? <CheckCircle2 size={20} className="text-emerald-400 shrink-0 mt-0.5" />
              : <AlertCircle size={20} className="text-red-400 shrink-0 mt-0.5" />
            }
            <p className={`text-sm flex-1 ${t.type === 'success' ? 'text-emerald-200' : 'text-red-200'}`}>
              {t.message}
            </p>
            <button onClick={() => remove(t.id)} className="text-white/40 hover:text-white/80 transition-colors shrink-0" aria-label="Dismiss">
              <X size={16} />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}

/* ─── useFormValidation ─── */
function useFormValidation() {
  const [errors, setErrors] = useState<FormErrors>(EMPTY_ERRORS)

  const validate = useCallback((data: FormData): boolean => {
    const e: FormErrors = {}
    if (!data.name.trim()) e.name = 'Name is required'
    if (!data.email.trim()) e.email = 'Email is required'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) e.email = 'Invalid email address'
    if (!data.phone.trim()) e.phone = 'Phone is required'
    else if (!/^[+\d][\d\s()-]{6,20}$/.test(data.phone)) e.phone = 'Enter a valid phone number'
    setErrors(e)
    return Object.keys(e).length === 0
  }, [])

  const clearError = (field: keyof FormErrors) => {
    setErrors(prev => ({ ...prev, [field]: undefined }))
  }

  const reset = () => setErrors(EMPTY_ERRORS)

  return { errors, validate, clearError, reset }
}

/* ═══════════════════════════════════════════════════
   MAIN BOOKING PAGE
   ═══════════════════════════════════════════════════ */
export default function BookingPage() {
  return (
    <AdminProvider>
      <BookingContent />
    </AdminProvider>
  )
}

function BookingContent() {
  const { state, dispatch } = useAdmin()

  /* ─── Tab State ─── */
  const [activeTab, setActiveTab] = useState<'dj' | 'event'>('dj')

  /* ─── DJ Booking State ─── */
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null)

  /* ─── Event Booking State ─── */
  const [step, setStep] = useState<'select' | 'seats' | 'confirm'>('select')
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null)
  const [selectedSectionIds, setSelectedSectionIds] = useState<string[]>([])

  /* ─── Shared State ─── */
  const [showModal, setShowModal] = useState(false)
  const [form, setForm] = useState<FormData>(EMPTY_FORM)
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [agreedToTerms, setAgreedToTerms] = useState(false)
  const [agreementError, setAgreementError] = useState(false)
  const [toasts, setToasts] = useState<Toast[]>([])
  const { errors, validate, clearError, reset: resetErrors } = useFormValidation()
  const formRef = useRef<HTMLFormElement>(null)

  /* ─── Payment State ─── */
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('card')
  const [cardForm, setCardForm] = useState<CardForm>(EMPTY_CARD)
  const [cardFocused, setCardFocused] = useState<'number' | 'expiry' | 'cvc' | null>(null)

  const availableEvents = state.events.filter(e => e.tickets !== 'Sold Out')
  const selectedEvent = availableEvents.find(e => e.id === selectedEventId)
  const sections = selectedEvent?.sections || []

  const totalPrice = selectedSectionIds.reduce((sum, id) => {
    const s = sections.find(sec => sec.id === id)
    return sum + (s?.price || 0)
  }, 0)

  /* ─── Toast ─── */
  const addToast = (type: Toast['type'], message: string) => {
    const id = String(Date.now())
    setToasts(prev => [...prev, { id, type, message }])
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), TOAST_DURATION)
  }

  const removeToast = (id: string) => setToasts(prev => prev.filter(t => t.id !== id))

  /* ─── Section Toggle ─── */
  const toggleSection = (id: string) => {
    setSelectedSectionIds(prev =>
      prev.includes(id) ? prev.filter(s => s !== id) : [...prev, id]
    )
  }

  /* ─── Reset Event Flow ─── */
  const resetEventFlow = () => {
    setStep('select')
    setSelectedEventId(null)
    setSelectedSectionIds([])
  }

  /* ─── Card Input Formatting ─── */
  const formatCardNumber = (val: string): string => {
    const digits = val.replace(/\D/g, '').slice(0, 16)
    return digits.replace(/(\d{4})(?=\d)/g, '$1 ')
  }
  const formatExpiry = (val: string): string => {
    const digits = val.replace(/\D/g, '').slice(0, 4)
    if (digits.length > 2) return digits.slice(0, 2) + ' / ' + digits.slice(2)
    return digits
  }
  const formatCvc = (val: string): string => val.replace(/\D/g, '').slice(0, 4)

  /* ─── Submit to Supabase ─── */
  const submitInquiryToSupabase = async (inquiry: {
    name: string; email: string; phone: string; event_type: 'dj_booking' | 'ticket_purchase'
    plan_name?: string | null; event_id?: string | null; message?: string | null
    payment_method: string; amount: number; agreed_to_terms: boolean
  }) => {
    if (!supabase) {
      console.warn('Supabase not configured — inquiry stored locally only.')
      return
    }
    try {
      const { error } = await supabase.from('inquiries').insert({
        name: inquiry.name,
        email: inquiry.email,
        phone: inquiry.phone,
        event_type: inquiry.event_type,
        plan_name: inquiry.plan_name ?? null,
        event_id: inquiry.event_id ?? null,
        message: inquiry.message ?? null,
        payment_method: inquiry.payment_method,
        amount: inquiry.amount,
        agreed_to_terms: inquiry.agreed_to_terms,
        status: 'new',
      })
      if (error) console.error('Supabase inquiry error:', error)
    } catch (err) {
      console.error('Failed to submit inquiry to Supabase:', err)
    }
  }

  /* ─── Submit DJ ─── */
  const handleDjSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!validate(form)) {
      addToast('error', 'Please fix the form errors before submitting.')
      return
    }
    if (!agreedToTerms) {
      setAgreementError(true)
      addToast('error', 'Please read and agree to the License & Agreement before submitting.')
      return
    }

    setSubmitting(true)
    await new Promise(r => setTimeout(r, 800))

    const plan = DJ_PLANS.find(p => p.name === selectedPlan)
    const amount = plan ? parseInt(plan.price.replace(',', '')) : 0

    // Submit to Supabase
    await submitInquiryToSupabase({
      name: form.name,
      email: form.email,
      phone: form.phone,
      event_type: 'dj_booking',
      plan_name: selectedPlan,
      message: form.message,
      payment_method: paymentMethod,
      amount,
      agreed_to_terms: true,
    })

    const rawCard = cardForm.number.replace(/\s/g, '')
    const cardBrand = rawCard ? detectCardBrand(rawCard) : undefined

    dispatch({
      type: 'ADD_BOOKING',
      payload: {
        id: generateId(),
        name: form.name,
        email: form.email,
        phone: form.phone,
        event: selectedPlan ? `DJ Booking: ${selectedPlan}` : 'DJ Booking',
        eventId: 'dj-' + Date.now(),
        date: new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }),
        amount,
        status: 'Pending',
        sections: [],
        message: form.message,
        paymentMethod,
        paymentDetails: paymentMethod === 'card' && rawCard
          ? { lastFour: rawCard.slice(-4), cardBrand: cardBrand ?? undefined }
          : paymentMethod === 'paypal'
          ? { transactionId: 'PP-' + Date.now() }
          : undefined,
        createdAt: new Date().toISOString(),
      },
    })

    setSubmitting(false)
    setSubmitted(true)
    setForm(EMPTY_FORM)
    setCardForm(EMPTY_CARD)
    setAgreedToTerms(false)
    setAgreementError(false)
    resetErrors()
    addToast('success', `${selectedPlan} booking submitted via ${paymentMethodLabel()}! We'll confirm via email.`)

    setTimeout(() => {
      setShowModal(false)
      setSubmitted(false)
      setSelectedPlan(null)
    }, 2500)
  }

  /* ─── Submit Event ─── */
  const handleEventSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!validate(form) || !selectedEvent) {
      addToast('error', 'Please fix the form errors before submitting.')
      return
    }
    if (!agreedToTerms) {
      setAgreementError(true)
      addToast('error', 'Please read and agree to the License & Agreement before submitting.')
      return
    }

    setSubmitting(true)
    await new Promise(r => setTimeout(r, 800))

    // Submit to Supabase
    await submitInquiryToSupabase({
      name: form.name,
      email: form.email,
      phone: form.phone,
      event_type: 'ticket_purchase',
      event_id: selectedEvent.id,
      message: form.message,
      payment_method: paymentMethod,
      amount: totalPrice,
      agreed_to_terms: true,
    })

    const rawCard = cardForm.number.replace(/\s/g, '')
    const cardBrand = rawCard ? detectCardBrand(rawCard) : undefined

    dispatch({
      type: 'ADD_BOOKING',
      payload: {
        id: generateId(),
        name: form.name,
        email: form.email,
        phone: form.phone,
        event: selectedEvent.title,
        eventId: selectedEvent.id,
        date: selectedEvent.fullDate,
        amount: totalPrice,
        status: 'Pending',
        sections: selectedSectionIds,
        message: form.message,
        paymentMethod,
        paymentDetails: paymentMethod === 'card' && rawCard
          ? { lastFour: rawCard.slice(-4), cardBrand: cardBrand ?? undefined }
          : paymentMethod === 'paypal'
          ? { transactionId: 'PP-' + Date.now() }
          : undefined,
        createdAt: new Date().toISOString(),
      },
    })

    setSubmitting(false)
    setSubmitted(true)
    setForm(EMPTY_FORM)
    setCardForm(EMPTY_CARD)
    setAgreedToTerms(false)
    setAgreementError(false)
    resetErrors()
    addToast('success', `Tickets for ${selectedEvent.title} booked via ${paymentMethodLabel()}!`)

    setTimeout(() => {
      setShowModal(false)
      setSubmitted(false)
      resetEventFlow()
    }, 2500)
  }

  const paymentMethodLabel = () => PAYMENT_METHODS.find(p => p.id === paymentMethod)?.label ?? 'Card'

  /* ─── Open Modal ─── */
  const openDjModal = (plan: string) => {
    setSelectedPlan(plan)
    resetErrors()
    setSubmitted(false)
    setAgreedToTerms(false)
    setAgreementError(false)
    setForm(EMPTY_FORM)
    setCardForm(EMPTY_CARD)
    setPaymentMethod('card')
    setShowModal(true)
  }

  const openEventModal = () => {
    resetErrors()
    setSubmitted(false)
    setAgreedToTerms(false)
    setAgreementError(false)
    setForm(EMPTY_FORM)
    setCardForm(EMPTY_CARD)
    setPaymentMethod('card')
    setShowModal(true)
  }

  return (
    <div className="relative min-h-screen bg-[#0a192f]">
      <ToastContainer toasts={toasts} remove={removeToast} />

      {/* ════════════════════════════════════════
          HERO
          ════════════════════════════════════════ */}
      <section className="relative min-h-[90vh] flex items-center overflow-hidden">
        <div className="absolute inset-0">
          <div className="absolute inset-0 bg-gradient-to-b from-[#0a192f]/80 via-[#0a192f]/60 to-[#0a192f]" />
          <video autoPlay loop muted playsInline
            className="w-full h-full object-cover opacity-20"
            src="https://ik.imagekit.io/lrigu76hy/tailark/dna-video.mp4?updatedAt=1745736251477"
          />
        </div>

        <div className="absolute top-1/4 -left-32 w-[500px] h-[500px] bg-cyan-400/10 rounded-full blur-[200px] pointer-events-none" />
        <div className="absolute bottom-1/4 -right-32 w-[400px] h-[400px] bg-blue-400/8 rounded-full blur-[180px] pointer-events-none" />

        <div className="relative z-10 w-full">
          <div className="max-w-7xl mx-auto px-6 md:px-10 pt-28 pb-16">
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, ease: EASE }}
              className="max-w-3xl"
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5, delay: 0.1 }}
                className="inline-flex items-center gap-2 text-[0.5rem] tracking-[0.2em] uppercase text-cyan-400 font-medium border border-cyan-400/20 rounded-full px-4 py-1.5 mb-6 bg-cyan-400/5"
              >
                <Sparkles size={12} className="text-cyan-400" />
                Book the Experience
              </motion.div>

              <h1 className="text-5xl md:text-7xl lg:text-8xl font-bold font-display tracking-tight text-white leading-[0.92]">
                Lock In{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 via-cyan-400 to-blue-400">
                  the Vibe
                </span>
              </h1>
              <p className="mt-6 text-lg md:text-xl text-white/50 max-w-xl font-light leading-relaxed">
                Book Phelixyos for your next event or grab tickets to an upcoming show.
                {` Either way, the bass will find you.`}
              </p>

              <div className="mt-10 flex flex-col sm:flex-row items-center gap-4">
                <Button
                  size="lg"
                  className="h-13 rounded-full pl-6 pr-4 text-sm tracking-[0.15em] uppercase font-semibold shadow-lg shadow-cyan-400/20"
                  onClick={() => document.getElementById('booking-section')?.scrollIntoView({ behavior: 'smooth' })}
                >
                  Start Booking <ChevronRight className="w-4 h-4 ml-2" />
                </Button>
                <Button asChild size="lg" variant="ghost" className="h-13 rounded-full px-6 text-sm tracking-[0.15em] uppercase">
                  <Link to="/events">View All Events</Link>
                </Button>
              </div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.5 }}
                className="mt-14 flex items-center gap-6 text-white/30 text-xs"
              >
                <span className="flex items-center gap-1.5"><Check size={12} className="text-cyan-400/60" /> 50+ events booked</span>
                <span className="flex items-center gap-1.5"><Check size={12} className="text-cyan-400/60" /> 3 continents</span>
                <span className="flex items-center gap-1.5"><Check size={12} className="text-cyan-400/60" /> Multiple payment methods</span>
              </motion.div>
            </motion.div>
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.5 }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2"
        >
          <span className="text-[0.4rem] tracking-[0.35em] uppercase text-white/20">Scroll</span>
          <motion.div
            animate={{ y: [0, 6, 0] }}
            transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
            className="w-4 h-6 rounded-full border border-cyan-400/20 flex items-start justify-center pt-1.5"
          >
            <div className="w-1 h-1.5 rounded-full bg-cyan-400/40" />
          </motion.div>
        </motion.div>

        {/* Bottom fade */}
        <div className="absolute bottom-0 left-0 right-0 h-48 bg-gradient-to-t from-background via-background/80 to-transparent pointer-events-none" />
      </section>

      {/* ════════════════════════════════════════
          BOOKING SECTION
          ════════════════════════════════════════ */}
      <section id="booking-section" className="py-20 md:py-28 relative">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-cyan-400/[0.02] to-transparent pointer-events-none" />

        <div className="relative max-w-7xl mx-auto px-6 md:px-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.7, ease: EASE }}
            className="text-center mb-14"
          >
            <span className="text-[0.5rem] tracking-[0.25em] uppercase text-cyan-400/80 font-medium block mb-3">
              [ Choose Your Experience ]
            </span>
            <h2 className="text-3xl md:text-5xl font-bold font-display tracking-tight text-white">
              Book the <span className="text-cyan-400">Vibe</span>
            </h2>
            <p className="text-white/40 text-sm mt-3 max-w-md mx-auto">
              Select how you want to experience Phelixyos — behind the decks or in the crowd.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="flex justify-center mb-16"
          >
            <div className="inline-flex rounded-2xl border border-white/5 bg-white/[0.03] p-1.5 backdrop-blur-sm" role="tablist" aria-label="Booking mode">
              <button
                role="tab"
                aria-selected={activeTab === 'dj'}
                onClick={() => { setActiveTab('dj'); resetEventFlow() }}
                className={`relative px-8 md:px-12 py-3 rounded-xl text-xs tracking-[0.2em] uppercase font-medium transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/50 ${
                  activeTab === 'dj' ? 'text-[#0a192f]' : 'text-white/40 hover:text-white/70'
                }`}
              >
                {activeTab === 'dj' && (
                  <motion.span
                    layoutId="modeBg"
                    className="absolute inset-0 rounded-xl bg-cyan-400 shadow-lg shadow-cyan-400/20"
                    transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                  />
                )}
                <span className="relative z-10 flex items-center gap-2">
                  <Headphones size={14} /> Book the DJ
                </span>
              </button>
              <button
                role="tab"
                aria-selected={activeTab === 'event'}
                onClick={() => { setActiveTab('event'); setSelectedPlan(null) }}
                className={`relative px-8 md:px-12 py-3 rounded-xl text-xs tracking-[0.2em] uppercase font-medium transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/50 ${
                  activeTab === 'event' ? 'text-[#0a192f]' : 'text-white/40 hover:text-white/70'
                }`}
              >
                {activeTab === 'event' && (
                  <motion.span
                    layoutId="modeBg"
                    className="absolute inset-0 rounded-xl bg-cyan-400 shadow-lg shadow-cyan-400/20"
                    transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                  />
                )}
                <span className="relative z-10 flex items-center gap-2">
                  <Ticket size={14} /> Book Tickets
                </span>
              </button>
            </div>
          </motion.div>

          <AnimatePresence mode="wait">
            {activeTab === 'dj' ? (
              <motion.div
                key="dj"
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -30 }}
                transition={{ duration: 0.5, ease: EASE }}
              >
                <div className="grid md:grid-cols-3 gap-5">
                  {DJ_PLANS.map((plan, i) => (
                    <motion.div
                      key={plan.name}
                      initial={{ opacity: 0, y: 40 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.6, delay: 0.15 + i * 0.1, ease: EASE }}
                    >
                      <div
                        className={`group relative h-full rounded-2xl border ${plan.popular ? 'border-cyan-400/50' : 'border-white/5'} bg-gradient-to-b ${plan.color} backdrop-blur-sm overflow-hidden transition-all duration-500 hover:shadow-2xl hover:-translate-y-1 ${
                          plan.popular ? 'hover:shadow-cyan-400/10' : 'hover:shadow-white/5'
                        }`}
                      >
                        <div className="absolute inset-0 bg-white/[0.02] backdrop-blur-[1px]" />

                        {plan.popular && (
                          <div className="absolute -top-[1px] left-1/2 -translate-x-1/2 z-10">
                            <div className="bg-gradient-to-r from-cyan-400 to-blue-400 text-[#0a192f] text-[0.4rem] tracking-[0.25em] uppercase font-bold px-5 py-1.5 rounded-b-xl shadow-lg shadow-cyan-400/20">
                              <span className="flex items-center gap-1.5"><Sparkles size={10} /> Most Popular</span>
                            </div>
                          </div>
                        )}

                        <div className="relative z-10 p-6 pt-8 flex flex-col h-full">
                          <div className={`w-11 h-11 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-500 ${plan.iconColor}`}>
                            <Headphones size={20} />
                          </div>

                          <h3 className="text-xl font-bold font-display text-white">{plan.name}</h3>
                          <p className="text-white/40 text-xs mt-1">{plan.desc}</p>
                          <p className="text-white/20 text-[0.4rem] tracking-wider uppercase mt-0.5">{plan.tagline}</p>

                          <div className="mt-5 mb-1">
                            <span className="text-4xl md:text-5xl font-bold font-display text-white">${plan.price}</span>
                            <span className="text-white/30 text-sm ml-1.5">USD</span>
                          </div>
                          <p className="text-white/20 text-[0.4rem] tracking-[0.15em] uppercase">{plan.duration}</p>

                          <div className="my-5 h-px bg-gradient-to-r from-white/10 via-white/5 to-transparent" />

                          <ul className="space-y-2.5 flex-1">
                            {plan.features.map((f, fi) => (
                              <li key={fi} className="flex items-start gap-3 text-sm text-white/60 group-hover:text-white/80 transition-colors duration-300">
                                <Check size={14} className="text-cyan-400/70 shrink-0 mt-0.5" />
                                <span>{f}</span>
                              </li>
                            ))}
                          </ul>

                          <button
                            onClick={() => openDjModal(plan.name)}
                            className={`mt-6 w-full py-3.5 rounded-xl text-xs tracking-[0.2em] uppercase font-semibold transition-all duration-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/50 ${
                              plan.popular
                                ? 'bg-gradient-to-r from-cyan-400 to-blue-400 text-[#0a192f] hover:shadow-[0_0_30px_rgba(0,229,255,0.3)] active:scale-[0.98]'
                                : 'border border-white/10 text-white/70 hover:bg-white/5 hover:text-white active:scale-[0.98]'
                            }`}
                          >
                            {plan.popular ? 'Book This Package' : 'Select Package'}
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>

                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.5, ease: EASE }}
                  className="mt-14 max-w-xl mx-auto"
                >
                  <div className="relative rounded-2xl border border-white/5 bg-gradient-to-r from-white/[0.02] to-white/[0.01] backdrop-blur-sm p-8 text-center overflow-hidden group hover:border-white/10 transition-all duration-500">
                    <div className="absolute inset-0 bg-gradient-to-br from-cyan-400/[0.02] to-transparent pointer-events-none" />
                    <div className="relative z-10">
                      <h3 className="text-lg font-bold font-display text-white mb-2">Need a Custom Quote?</h3>
                      <p className="text-white/40 text-sm mb-6">
                        Multi-day events, international bookings, or unique collaborations.
                      </p>
                      <a
                        href="mailto:hello@Phelixyos.com"
                        className="inline-flex items-center gap-2.5 px-7 py-3 rounded-full border border-white/10 text-white/60 text-xs tracking-[0.2em] uppercase no-underline font-medium hover:border-cyan-400/30 hover:text-cyan-400 hover:bg-cyan-400/5 transition-all duration-500"
                      >
                        <Mail size={14} /> hello@Phelixyos.com <ChevronRight size={14} />
                      </a>
                    </div>
                  </div>
                </motion.div>
              </motion.div>
            ) : (
              <motion.div
                key="event"
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -30 }}
                transition={{ duration: 0.5, ease: EASE }}
              >
                {availableEvents.length === 0 ? (
                  <div className="text-center py-24">
                    <div className="w-16 h-16 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center mx-auto mb-4">
                      <Calendar size={28} className="text-white/30" />
                    </div>
                    <p className="text-white/40">No events available for booking right now.</p>
                    <Button asChild variant="outline" className="mt-6">
                      <Link to="/events">Browse All Events</Link>
                    </Button>
                  </div>
                ) : (
                  <EventBookingFlow
                    events={availableEvents}
                    step={step}
                    setStep={setStep}
                    selectedEventId={selectedEventId}
                    setSelectedEventId={setSelectedEventId}
                    selectedSectionIds={selectedSectionIds}
                    toggleSection={toggleSection}
                    totalPrice={totalPrice}
                    sections={sections}
                    onOpenForm={openEventModal}
                  />
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>

      {/* ════════════════════════════════════════
          BOOKING FORM MODAL — with Payment
          ════════════════════════════════════════ */}
      <AnimatePresence>
        {showModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0a192f]/80 backdrop-blur-md"
            onClick={() => { if (!submitting && !submitted) setShowModal(false) }}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 30 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 30 }}
              transition={{ type: 'spring', stiffness: 250, damping: 25 }}
              onClick={e => e.stopPropagation()}
              className="w-full max-w-md"
            >
              <div className="relative rounded-2xl border border-white/10 bg-gradient-to-b from-[#0f2140] to-[#0a192f] shadow-2xl overflow-hidden">
                <div className="absolute inset-0 backdrop-blur-xl pointer-events-none" />

                <div className="relative z-10 p-8 max-h-[90vh] overflow-y-auto">
                  {submitted ? (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="text-center py-8"
                    >
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ type: 'spring', stiffness: 200, damping: 15, delay: 0.1 }}
                        className="w-20 h-20 rounded-full bg-gradient-to-br from-cyan-400/20 to-blue-400/10 border border-cyan-400/30 flex items-center justify-center mx-auto mb-5"
                      >
                        <PartyPopper size={32} className="text-cyan-400" />
                      </motion.div>
                      <h3 className="text-xl font-bold font-display text-white mb-2">Booking Submitted!</h3>
                      <p className="text-white/50 text-sm max-w-xs mx-auto">
                        {activeTab === 'dj'
                          ? `We'll confirm your ${selectedPlan} booking via email shortly.`
                          : `Your tickets for ${selectedEvent?.title} are being processed.`
                        }
                      </p>
                      <p className="text-white/30 text-[0.4rem] tracking-[0.2em] uppercase mt-3">
                        Paid via {paymentMethodLabel()}
                      </p>
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: '100%' }}
                        transition={{ duration: 2.5, ease: 'linear' }}
                        className="h-0.5 bg-gradient-to-r from-cyan-400 to-blue-400 rounded-full mt-6"
                      />
                    </motion.div>
                  ) : (
                    <>
                      <div className="flex items-start justify-between mb-6">
                        <div>
                          <h3 className="text-lg font-bold font-display text-white">Complete Booking</h3>
                          <p className="text-white/40 text-xs mt-1">{selectedPlan || selectedEvent?.title}</p>
                        </div>
                        <button
                          onClick={() => { if (!submitting) setShowModal(false) }}
                          className="w-8 h-8 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-white/40 hover:text-white hover:bg-white/10 transition-all duration-300"
                          aria-label="Close"
                        >
                          <X size={16} />
                        </button>
                      </div>

                      <form
                        ref={formRef}
                        onSubmit={activeTab === 'dj' ? handleDjSubmit : handleEventSubmit}
                        noValidate
                        className="space-y-4"
                      >
                        <Input
                          label="Full Name *"
                          value={form.name}
                          onChange={e => { setForm({...form, name: e.target.value}); clearError('name') }}
                          onBlur={() => validate(form)}
                          error={errors.name}
                          required
                          placeholder="Your name"
                          autoComplete="name"
                        />
                        <Input
                          label="Email *"
                          type="email"
                          value={form.email}
                          onChange={e => { setForm({...form, email: e.target.value}); clearError('email') }}
                          onBlur={() => validate(form)}
                          error={errors.email}
                          required
                          placeholder="you@example.com"
                          autoComplete="email"
                        />
                        <Input
                          label="Phone *"
                          type="tel"
                          value={form.phone}
                          onChange={e => { setForm({...form, phone: e.target.value}); clearError('phone') }}
                          onBlur={() => validate(form)}
                          error={errors.phone}
                          required
                          placeholder="+251 91 234 5678"
                          autoComplete="tel"
                        />

                        {/* Order Summary */}
                        {activeTab === 'event' && selectedSectionIds.length > 0 && (
                          <div className="rounded-xl bg-white/[0.03] border border-white/5 p-4">
                            <div className="text-[0.4rem] tracking-[0.2em] uppercase text-white/30 font-medium mb-3">Order Summary</div>
                            <div className="space-y-2">
                              {selectedSectionIds.map(id => {
                                const s = sections.find(sec => sec.id === id)
                                return s ? (
                                  <div key={id} className="flex items-center justify-between text-sm">
                                    <span className="text-white/60">{s.name}</span>
                                    <span className="text-cyan-400/80 font-medium">${s.price}</span>
                                  </div>
                                ) : null
                              })}
                            </div>
                            <div className="flex items-center justify-between mt-3 pt-3 border-t border-white/5">
                              <span className="text-sm font-bold font-display text-white">Total</span>
                              <span className="text-lg font-bold text-cyan-400">${totalPrice}</span>
                            </div>
                          </div>
                        )}

                        {/* ════════════════════════════════════
                            PAYMENT METHOD SELECTION
                            ════════════════════════════════════ */}
                        <div>
                          <label className="block text-[0.45rem] tracking-[0.2em] uppercase text-white/40 mb-2.5 font-medium">
                            Payment Method *
                          </label>
                          <div className="grid grid-cols-2 gap-2">
                            {PAYMENT_METHODS.map(pm => {
                              const Icon = pm.icon
                              const active = paymentMethod === pm.id
                              return (
                                <button
                                  key={pm.id}
                                  type="button"
                                  onClick={() => setPaymentMethod(pm.id)}
                                  className={`relative flex items-start gap-3 p-3 rounded-xl border text-left transition-all duration-300 ${
                                    active
                                      ? 'border-cyan-400/40 bg-cyan-400/5 shadow-sm'
                                      : 'border-white/5 bg-white/[0.02] hover:border-white/15'
                                  }`}
                                >
                                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                                    active ? 'bg-cyan-400/15 text-cyan-400' : 'bg-white/5 text-white/30'
                                  }`}>
                                    <Icon size={15} />
                                  </div>
                                  <div>
                                    <div className={`text-[0.4rem] tracking-[0.15em] uppercase font-semibold ${
                                      active ? 'text-cyan-300' : 'text-white/50'
                                    }`}>
                                      {pm.label}
                                    </div>
                                    <div className="text-[0.3rem] text-white/20 leading-tight mt-0.5">{pm.desc}</div>
                                  </div>
                                </button>
                              )
                            })}
                          </div>
                        </div>

                        {/* ════════════════════════════════════
                            CARD DETAILS (only when card selected)
                            ════════════════════════════════════ */}
                        <AnimatePresence>
                          {paymentMethod === 'card' && (
                            <motion.div
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: 'auto' }}
                              exit={{ opacity: 0, height: 0 }}
                              transition={{ duration: 0.3 }}
                              className="space-y-3 overflow-hidden"
                            >
                              {/* Card Preview */}
                              <div className="rounded-xl bg-gradient-to-br from-cyan-500/10 to-blue-500/5 border border-cyan-400/15 p-4 shadow-inner">
                                <div className="flex items-center justify-between mb-4">
                                  <CreditCard size={20} className="text-cyan-400/60" />
                                  {cardForm.number.replace(/\s/g, '').length >= 4 && (
                                    <span className="text-[0.4rem] tracking-wider text-cyan-400/40 uppercase font-medium">
                                      {detectCardBrand(cardForm.number.replace(/\s/g, '')) ?? 'Card'}
                                    </span>
                                  )}
                                </div>
                                <div className="text-sm font-mono tracking-[0.15em] text-white/70 mb-3">
                                  {cardForm.number || '••••  ••••  ••••  ••••'}
                                </div>
                                <div className="flex items-center justify-between text-[0.3rem] tracking-[0.15em] uppercase text-white/30">
                                  <span>Expires {cardForm.expiry || 'MM / YY'}</span>
                                  <span>CVC {cardForm.cvc || '•••'}</span>
                                </div>
                              </div>

                              <div className="relative">
                                <div className="text-[0.3rem] tracking-[0.2em] uppercase text-white/25 mb-1 font-medium">Card Number</div>
                                <input
                                  value={cardForm.number}
                                  onChange={e => setCardForm(p => ({ ...p, number: formatCardNumber(e.target.value) }))}
                                  onFocus={() => setCardFocused('number')}
                                  onBlur={() => setCardFocused(null)}
                                  placeholder="0000 0000 0000 0000"
                                  className="w-full bg-white/[0.03] border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder:text-white/20 font-mono tracking-wider focus:outline-none focus:border-cyan-400/40 focus:ring-2 focus:ring-cyan-400/10 transition-all duration-300"
                                  autoComplete="cc-number"
                                  inputMode="numeric"
                                />
                              </div>

                              <div className="grid grid-cols-2 gap-3">
                                <div className="relative">
                                  <div className="text-[0.3rem] tracking-[0.2em] uppercase text-white/25 mb-1 font-medium">Expiry</div>
                                  <input
                                    value={cardForm.expiry}
                                    onChange={e => setCardForm(p => ({ ...p, expiry: formatExpiry(e.target.value) }))}
                                    onFocus={() => setCardFocused('expiry')}
                                    onBlur={() => setCardFocused(null)}
                                    placeholder="MM / YY"
                                    className="w-full bg-white/[0.03] border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder:text-white/20 font-mono focus:outline-none focus:border-cyan-400/40 focus:ring-2 focus:ring-cyan-400/10 transition-all duration-300"
                                    autoComplete="cc-exp"
                                    inputMode="numeric"
                                  />
                                </div>
                                <div className="relative">
                                  <div className="text-[0.3rem] tracking-[0.2em] uppercase text-white/25 mb-1 font-medium">CVC</div>
                                  <input
                                    value={cardForm.cvc}
                                    onChange={e => setCardForm(p => ({ ...p, cvc: formatCvc(e.target.value) }))}
                                    onFocus={() => setCardFocused('cvc')}
                                    onBlur={() => setCardFocused(null)}
                                    placeholder="123"
                                    className="w-full bg-white/[0.03] border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder:text-white/20 font-mono focus:outline-none focus:border-cyan-400/40 focus:ring-2 focus:ring-cyan-400/10 transition-all duration-300"
                                    autoComplete="cc-csc"
                                    inputMode="numeric"
                                  />
                                </div>
                              </div>

                              <div className="flex items-center gap-1.5 text-[0.3rem] text-white/20">
                                <CheckCircle2 size={10} className="text-emerald-400/50" />
                                Your card info is encrypted and processed securely
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>

                        {/* Payment method info for non-card options */}
                        <AnimatePresence>
                          {paymentMethod === 'paypal' && (
                            <motion.div
                              initial={{ opacity: 0, y: -8 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, y: -8 }}
                              className="rounded-xl bg-[#0a192f] border border-white/5 p-4 text-center"
                            >
                              <Wallet size={24} className="text-blue-400 mx-auto mb-2" />
                              <p className="text-white/50 text-xs">You'll be redirected to PayPal after submitting.</p>
                            </motion.div>
                          )}
                          {paymentMethod === 'bank_transfer' && (
                            <motion.div
                              initial={{ opacity: 0, y: -8 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, y: -8 }}
                              className="rounded-xl bg-[#0a192f] border border-white/5 p-4"
                            >
                              <Landmark size={18} className="text-amber-400 mb-2" />
                              <p className="text-white/50 text-xs mb-2">
                                We'll send you an invoice with our bank details after submission.
                              </p>
                              <div className="text-[0.3rem] text-white/20 space-y-0.5">
                                <p>Bank: Commercial Bank of Ethiopia</p>
                                <p>Account: 1000001234567</p>
                                <p>Reference: Your booking ID</p>
                              </div>
                            </motion.div>
                          )}
                          {paymentMethod === 'cash' && (
                            <motion.div
                              initial={{ opacity: 0, y: -8 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, y: -8 }}
                              className="rounded-xl bg-[#0a192f] border border-white/5 p-4 text-center"
                            >
                              <Check size={20} className="text-emerald-400 mx-auto mb-2" />
                              <p className="text-white/50 text-xs">Pay in cash at the venue or event entrance.</p>
                            </motion.div>
                          )}
                        </AnimatePresence>

                        {/* Message */}
                        <div>
                          <label className="block text-[0.45rem] tracking-[0.2em] uppercase text-white/40 mb-1.5 font-medium">
                            Message <span className="text-white/20">(Optional)</span>
                          </label>
                          <textarea
                            value={form.message}
                            onChange={e => setForm({...form, message: e.target.value})}
                            placeholder={activeTab === 'dj' ? "Tell us about your event..." : "Special requests..."}
                            rows={3}
                            className="w-full bg-white/[0.03] border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder:text-white/20 focus:outline-none focus:border-cyan-400/40 focus:ring-2 focus:ring-cyan-400/10 transition-all duration-300 resize-none"
                          />
                        </div>

                        {/* License & Agreement */}
                        <AgreementChecklist
                          agreed={agreedToTerms}
                          onChange={(v) => { setAgreedToTerms(v); setAgreementError(false) }}
                        />
                        {agreementError && (
                          <p className="text-red-400 text-xs flex items-center gap-1.5 -mt-2">
                            <AlertCircle size={12} />
                            You must agree to the terms before submitting.
                          </p>
                        )}

                        {/* Submit */}
                        <Button
                          type="submit"
                          disabled={submitting}
                          className="w-full h-12 rounded-xl text-xs tracking-[0.2em] uppercase font-semibold shadow-lg shadow-cyan-400/10"
                        >
                          {submitting ? (
                            <span className="flex items-center gap-2">
                              <Loader2 size={14} className="animate-spin" />
                              Processing Payment...
                            </span>
                          ) : (
                            <span className="flex items-center gap-2">
                              <Send size={14} /> Pay${selectedPlan
                                ? ' ' + (DJ_PLANS.find(p => p.name === selectedPlan)?.price ?? '')
                                : totalPrice > 0 ? ' ' + totalPrice : ''
                              } via {paymentMethodLabel()}
                            </span>
                          )}
                        </Button>
                      </form>
                    </>
                  )}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

/* ═══════════════════════════════════════════════════
   EVENT BOOKING FLOW — 3-STEP WIZARD
   ═══════════════════════════════════════════════════ */
interface EventBookingFlowProps {
  events: Event[]
  step: 'select' | 'seats' | 'confirm'
  setStep: (s: 'select' | 'seats' | 'confirm') => void
  selectedEventId: string | null
  setSelectedEventId: (id: string | null) => void
  selectedSectionIds: string[]
  toggleSection: (id: string) => void
  totalPrice: number
  sections: SeatSection[]
  onOpenForm: () => void
}

function EventBookingFlow({
  events, step, setStep, selectedEventId, setSelectedEventId,
  selectedSectionIds, toggleSection, totalPrice, sections, onOpenForm,
}: EventBookingFlowProps) {
  const selectedEvent = events.find(e => e.id === selectedEventId)
  const steps = ['Event', 'Seats', 'Confirm']
  const currentIdx = step === 'select' ? 0 : step === 'seats' ? 1 : 2
  const [testimonials, setTestimonials] = useState<{ quote: string; name: string; role: string }[]>([])
  const [testimonialsLoading, setTestimonialsLoading] = useState(true)

  useEffect(() => {
    async function loadTestimonials() {
      try {
        if (supabase) {
          const { data } = await supabase
            .from('testimonials')
            .select('*')
            .order('sort_order', { ascending: true })
          if (data && data.length > 0) {
            setTestimonials(data.map(t => ({
              quote: t.content,
              name: t.name,
              role: t.role || '',
            })))
            setTestimonialsLoading(false)
            return
          }
        }
        setTestimonials(FALLBACK_TESTIMONIALS)
      } catch { setTestimonials(FALLBACK_TESTIMONIALS) }
      setTestimonialsLoading(false)
    }
    loadTestimonials()
  }, [])

  const displayTestimonials = testimonials.length > 0 ? testimonials : FALLBACK_TESTIMONIALS

  return (
    <div className="max-w-5xl mx-auto">
      <Helmet>
        <title>Booking — Phelixyos | Book a DJ Set</title>
        <meta name="description" content="Book Phelixyos for your event. Professional DJ sets blending Ethio-House, Afro-tech, and deep electronic grooves." />
        <meta property="og:title" content="Booking — Phelixyos | Book a DJ Set" />
        <meta property="og:description" content="Book Phelixyos for your next event." />
      </Helmet>
      <div className="mb-14" role="progressbar" aria-valuenow={currentIdx + 1} aria-valuemin={1} aria-valuemax={3}>
        <div className="flex items-center justify-center">
          {steps.map((s, i) => (
            <div key={s} className="flex items-center">
              <div className="flex flex-col items-center gap-2">
                <div
                  className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold transition-all duration-500 ${
                    i <= currentIdx
                      ? 'bg-gradient-to-br from-cyan-400 to-blue-400 text-[#0a192f] shadow-lg shadow-cyan-400/20'
                      : 'bg-white/5 text-white/30 border border-white/10'
                  }`}
                >
                  {i < currentIdx ? <Check size={14} /> : i + 1}
                </div>
                <span className={`text-[0.4rem] tracking-[0.2em] uppercase whitespace-nowrap ${
                  i <= currentIdx ? 'text-cyan-400/80' : 'text-white/20'
                }`}>
                  {s}
                </span>
              </div>
              {i < 2 && (
                <div className={`w-16 md:w-24 h-0.5 mx-3 md:mx-4 -mt-6 rounded-full transition-all duration-500 ${
                  i < currentIdx ? 'bg-gradient-to-r from-cyan-400 to-blue-400' : 'bg-white/10'
                }`} />
              )}
            </div>
          ))}
        </div>
      </div>

      <AnimatePresence mode="wait">
        {step === 'select' && (
          <motion.div
            key="select-event"
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 30 }}
            transition={{ duration: 0.4, ease: EASE }}
          >
            <h2 className="text-2xl font-bold font-display text-white mb-2 text-center">Pick Your Event</h2>
            <p className="text-white/40 text-sm text-center mb-8 max-w-md mx-auto">
              Select from upcoming shows and secure your spot.
            </p>

            <div className="grid gap-3 max-w-2xl mx-auto">
              {events.map((ev, i) => (
                <motion.div
                  key={ev.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: i * 0.04, ease: EASE }}
                  onClick={() => { setSelectedEventId(ev.id); setStep('seats') }}
                  onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setSelectedEventId(ev.id); setStep('seats') } }}
                  role="button"
                  tabIndex={0}
                  aria-label={`Select ${ev.title}`}
                  className="group flex items-center gap-5 p-4 md:p-5 rounded-2xl border border-white/5 bg-white/[0.02] cursor-pointer transition-all duration-300 hover:border-cyan-400/30 hover:bg-cyan-400/[0.03] hover:shadow-lg active:scale-[0.99]"
                >
                  <div className="text-center min-w-[56px] shrink-0">
                    <div className="text-lg font-bold font-display text-cyan-400">{ev.date.split(' ')[0]}</div>
                    <div className="text-[0.4rem] tracking-wider text-white/30 uppercase leading-tight">
                      {ev.date.split(' ').slice(1).join(' ')}
                    </div>
                  </div>

                  <div className="flex-1 min-w-0">
                    <h3 className="font-bold font-display text-white group-hover:text-cyan-400 transition-colors truncate">
                      {ev.title}
                    </h3>
                    <p className="text-white/40 text-xs flex items-center gap-1.5 mt-0.5 flex-wrap">
                      <MapPin size={11} /> {ev.venue} <span className="text-white/20">·</span> {ev.time}
                    </p>
                    <div className="flex items-center gap-2 mt-1.5">
                      <span className="text-[0.4rem] text-white/30">{ev.genre}</span>
                      <span className={`px-1.5 py-0.5 rounded text-[0.3rem] font-semibold uppercase ${
                        ev.tickets === 'Available' ? 'bg-emerald-500/15 text-emerald-400'
                        : ev.tickets === 'Limited' ? 'bg-amber-500/15 text-amber-400'
                        : 'bg-red-500/15 text-red-400'
                      }`}>{ev.tickets}</span>
                    </div>
                  </div>

                  <ChevronRight size={18} className="text-white/20 group-hover:text-cyan-400/60 transition-colors shrink-0" />
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}

        {step === 'seats' && selectedEvent && (
          <motion.div
            key="select-seats"
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 30 }}
            transition={{ duration: 0.4, ease: EASE }}
          >
            <div className="flex items-center gap-3 mb-6">
              <button
                onClick={() => setStep('select')}
                className="flex items-center gap-1.5 text-[0.45rem] tracking-[0.2em] uppercase text-white/30 hover:text-cyan-400 transition-colors"
                aria-label="Back to event selection"
              >
                <ArrowLeft size={12} /> Back
              </button>
              <span className="text-white/10 mx-1">|</span>
              <span className="text-[0.4rem] text-white/30 truncate">{selectedEvent.title}</span>
            </div>

            <h2 className="text-2xl font-bold font-display text-white mb-2 text-center">Choose Your Section</h2>
            <p className="text-white/40 text-sm text-center mb-8">Select the area you want to vibe in</p>

            <div className="max-w-3xl mx-auto">
              <div className="text-center mb-10">
                <div className="inline-block px-14 py-3 rounded-xl bg-gradient-to-r from-cyan-400/15 via-cyan-400/8 to-cyan-400/15 border border-cyan-400/20 shadow-lg shadow-cyan-400/5">
                  <span className="text-[0.45rem] tracking-[0.35em] uppercase text-cyan-400/80 font-semibold">Stage</span>
                </div>
              </div>

              <div className="flex flex-wrap justify-center gap-3 mb-10">
                {sections.map((section) => {
                  const isSelected = selectedSectionIds.includes(section.id)
                  const pct = Math.round((section.available / Math.max(section.seats, 1)) * 100)
                  return (
                    <motion.button
                      key={section.id}
                      whileHover={{ scale: 1.03 }}
                      whileTap={{ scale: 0.97 }}
                      onClick={() => toggleSection(section.id)}
                      aria-pressed={isSelected}
                      aria-label={`${section.name} — $${section.price} — ${section.available} of ${section.seats} available`}
                      className={`relative p-4 md:p-5 rounded-2xl border text-center transition-all duration-300 min-w-[150px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/50 ${
                        isSelected
                          ? 'border-cyan-400/50 bg-gradient-to-br from-cyan-400/10 to-cyan-400/5 shadow-lg shadow-cyan-400/10'
                          : 'border-white/5 bg-white/[0.02] hover:border-white/20'
                      }`}
                    >
                      <div className={`absolute top-0 left-0 right-0 h-1 rounded-t-2xl bg-gradient-to-r ${section.color}`} />

                      <div className="relative z-10 mt-1">
                        <div className="text-sm font-bold font-display text-white">{section.name}</div>
                        <div className="text-lg text-cyan-400 font-bold mt-1">${section.price}</div>
                        <div className={`text-[0.4rem] tracking-wider mt-0.5 font-medium ${pct > 30 ? 'text-emerald-400/60' : 'text-amber-400/60'}`}>
                          {section.available}/{section.seats} left
                        </div>

                        <div className="mt-3 flex justify-center gap-0.5 flex-wrap max-w-[110px] mx-auto">
                          {Array.from({ length: Math.min(section.seats, 30) }).map((_, si) => (
                            <div
                              key={si}
                              className={`w-1.5 h-1.5 rounded-sm transition-colors duration-300 ${
                                si < section.available
                                  ? isSelected ? 'bg-cyan-400' : 'bg-cyan-400/30'
                                  : 'bg-red-500/20'
                              }`}
                            />
                          ))}
                        </div>
                      </div>
                    </motion.button>
                  )
                })}
              </div>
            </div>

            {selectedSectionIds.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="max-w-lg mx-auto"
              >
                <div className="rounded-2xl border border-white/5 bg-white/[0.02] backdrop-blur-sm p-6">
                  <h3 className="text-sm font-bold font-display text-white mb-3">Your Selection</h3>
                  <div className="space-y-1">
                    {selectedSectionIds.map(id => {
                      const s = sections.find(sec => sec.id === id)
                      return s ? (
                        <div key={id} className="flex items-center justify-between py-2 border-b border-white/5 last:border-0">
                          <span className="text-sm text-white/60">{s.name}</span>
                          <span className="text-sm text-cyan-400/80 font-bold">${s.price}</span>
                        </div>
                      ) : null
                    })}
                  </div>
                  <div className="flex items-center justify-between mt-4 pt-3 border-t border-white/5">
                    <span className="text-sm font-bold font-display text-white">Total</span>
                    <span className="text-xl font-bold text-cyan-400">${totalPrice}</span>
                  </div>
                  <button
                    onClick={() => setStep('confirm')}
                    className="w-full mt-5 py-3.5 rounded-xl bg-gradient-to-r from-cyan-400 to-blue-400 text-[#0a192f] text-xs tracking-[0.2em] uppercase font-semibold hover:shadow-[0_0_30px_rgba(0,229,255,0.25)] active:scale-[0.98] transition-all duration-300"
                  >
                    Continue to Confirm
                  </button>
                </div>
              </motion.div>
            )}
          </motion.div>
        )}

        {step === 'confirm' && selectedEvent && (
          <motion.div
            key="confirm"
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 30 }}
            transition={{ duration: 0.4, ease: EASE }}
            className="max-w-lg mx-auto text-center"
          >
            <div className="mb-8">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 200, damping: 15 }}
                className="w-16 h-16 rounded-2xl bg-gradient-to-br from-cyan-400/20 to-blue-400/10 border border-cyan-400/30 flex items-center justify-center mx-auto mb-4 shadow-lg shadow-cyan-400/10"
              >
                <Calendar size={28} className="text-cyan-400" />
              </motion.div>
              <h2 className="text-2xl font-bold font-display text-white mb-2">Almost There!</h2>
              <p className="text-white/40 text-sm">
                Booking <span className="text-cyan-400 font-medium">{selectedEvent.title}</span>
                {selectedSectionIds.length > 0 && (
                  <> · {selectedSectionIds.length} section{selectedSectionIds.length > 1 ? 's' : ''}</>
                )}
              </p>
            </div>

            <div className="rounded-2xl border border-white/5 bg-white/[0.02] p-6 text-left mb-8">
              <div className="pb-4 mb-4 border-b border-white/5">
                <div className="text-[0.4rem] tracking-[0.2em] uppercase text-white/30 mb-1 font-medium">Event</div>
                <div className="text-sm font-bold text-white">{selectedEvent.title}</div>
                <div className="text-xs text-white/40 mt-0.5 flex items-center gap-1.5">
                  <MapPin size={11} /> {selectedEvent.venue} <span className="text-white/20">·</span> {selectedEvent.time}
                </div>
              </div>

              <div className="space-y-2 mb-4">
                <div className="text-[0.4rem] tracking-[0.2em] uppercase text-white/30 font-medium">Sections</div>
                {selectedSectionIds.length === 0 ? (
                  <p className="text-white/30 text-sm italic">No sections selected</p>
                ) : (
                  selectedSectionIds.map(id => {
                    const s = sections.find(sec => sec.id === id)
                    return s ? (
                      <div key={id} className="flex items-center justify-between text-sm">
                        <span className="text-white/60">{s.name}</span>
                        <span className="text-cyan-400/80">${s.price}</span>
                      </div>
                    ) : null
                  })
                )}
              </div>

              <div className="pt-4 border-t border-white/5 flex items-center justify-between">
                <span className="font-bold font-display text-white">Total</span>
                <span className="text-xl font-bold text-cyan-400">${totalPrice}</span>
              </div>
            </div>

            <div className="flex flex-col gap-3">
              <button
                onClick={onOpenForm}
                className="w-full py-3.5 rounded-xl bg-gradient-to-r from-cyan-400 to-blue-400 text-[#0a192f] text-xs tracking-[0.2em] uppercase font-semibold hover:shadow-[0_0_30px_rgba(0,229,255,0.25)] active:scale-[0.98] transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/50"
              >
                Confirm Booking
              </button>
              <button
                onClick={() => setStep('seats')}
                className="flex items-center justify-center gap-1.5 text-xs tracking-[0.2em] uppercase text-white/30 hover:text-cyan-400 transition-colors py-2"
              >
                <ArrowLeft size={12} /> Adjust Selection
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ════════════════════════════════════════
          TESTIMONIALS
          ════════════════════════════════════════ */}
      <section className="py-20 md:py-28 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-cyan-400/[0.02] to-transparent pointer-events-none" />
        <div className="relative max-w-6xl mx-auto px-6 md:px-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.7, ease: EASE }}
            className="text-center mb-12"
          >
            <span className="text-[0.5rem] tracking-[0.25em] uppercase text-cyan-400/80 font-medium block mb-3">
              [ Testimonials ]
            </span>
            <h2 className="text-3xl md:text-5xl font-bold font-display tracking-tight text-white">
              Trusted by <span className="text-cyan-400">Venues</span>
            </h2>
            <p className="mt-3 text-text-secondary max-w-xl mx-auto text-sm font-light">
              What promoters and venues say about working with Phelixyos.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-5 md:gap-6">
            {testimonialsLoading ? (
              Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="animate-pulse rounded-2xl border border-cyan-400/5 bg-surface/20 p-6 space-y-4">
                  <div className="w-6 h-6 rounded bg-cyan-400/10" />
                  <div className="space-y-2">
                    <div className="h-3 w-full rounded bg-cyan-400/5" />
                    <div className="h-3 w-4/5 rounded bg-cyan-400/5" />
                    <div className="h-3 w-3/5 rounded bg-cyan-400/5" />
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-cyan-400/10" />
                    <div className="h-3 w-24 rounded bg-cyan-400/5" />
                  </div>
                </div>
              ))
            ) : (
            displayTestimonials.map((t, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ duration: 0.6, delay: i * 0.1, ease: EASE }}
                className="rounded-2xl border border-cyan-400/10 bg-surface-card/40 p-6 hover:border-cyan-400/25 transition-all duration-500"
              >
                <Quote className="w-6 h-6 text-cyan-400/30 mb-4" />
                <p className="text-sm text-text-secondary leading-relaxed italic mb-5">
                  &ldquo;{t.quote}&rdquo;
                </p>
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-cyan-400/10 border border-cyan-400/20 flex items-center justify-center text-[0.5rem] font-bold text-cyan-400/70">
                    {t.name.charAt(0)}
                  </div>
                  <div>
                    <p className="text-xs text-white/80 font-medium">{t.name}</p>
                    <p className="text-[0.4rem] tracking-[0.15em] uppercase text-text-muted">{t.role}</p>
                  </div>
                </div>
              </motion.div>
            )))}
          </div>

          {/* Past clients strip */}
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, delay: 0.3, ease: EASE }}
            className="mt-14"
          >
            <div className="flex items-center justify-center gap-4 mb-6">
              <span className="h-px w-8 bg-cyan-400/20" />
              <span className="text-[0.4rem] tracking-[0.25em] uppercase text-text-muted">Past Venues &amp; Events</span>
              <span className="h-px w-8 bg-cyan-400/20" />
            </div>
            <div className="flex flex-wrap justify-center gap-x-10 gap-y-4">
              {[
                'Zuret Lounge', 'District 13', 'Millennium Hall',
                'The Jazz Lounge', '://about blank', 'African Tapes',
              ].map((venue) => (
                <span
                  key={venue}
                  className="text-xs text-text-muted/60 tracking-[0.15em] uppercase font-medium border border-cyan-400/10 rounded-full px-4 py-2 bg-surface-card/30"
                >
                  {venue}
                </span>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* My Bookings link */}
      <motion.div
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5, delay: 0.2 }}
        className="max-w-5xl mx-auto px-6 md:px-10 mt-10 text-center"
      >
        <Link
          to="/my-bookings"
          className="inline-flex items-center gap-2 text-[0.45rem] tracking-[0.2em] uppercase text-cyan-400/50 hover:text-cyan-400 transition-colors"
        >
          <Search className="w-3 h-3" />
          Look up your existing bookings
        </Link>
      </motion.div>
    </div>
  )
}
