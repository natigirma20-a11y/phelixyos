import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useAuth } from '@/lib/auth-context'
import { ShieldCheck, Mail, Lock, Eye, EyeOff, Loader2, Sparkles, AlertCircle, UserPlus, LogIn } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useNavigate } from 'react-router-dom'

const EASE = [0.16, 1, 0.3, 1]

export default function LoginPage() {
  const { signIn, signUp, session } = useAuth()
  const navigate = useNavigate()

  const [mode, setMode] = useState<'login' | 'signup'>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [displayName, setDisplayName] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  // Already logged in — redirect to admin
  if (session) {
    navigate('/admin', { replace: true })
    return null
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setSuccess(null)

    if (!email.trim() || !password.trim()) {
      setError('Email and password are required.')
      return
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.')
      return
    }

    setLoading(true)

    if (mode === 'login') {
      const { error } = await signIn(email, password)
      if (error) {
        setError(error === 'Invalid login credentials' ? 'Wrong email or password.' : error)
      } else {
        navigate('/admin', { replace: true })
      }
    } else {
      const { error } = await signUp(email, password, displayName)
      if (error) {
        setError(error)
      } else {
        setSuccess('Account created! Check your email to confirm, then sign in.')
        setMode('login')
      }
    }

    setLoading(false)
  }

  return (
    <div className="relative min-h-screen bg-[#0a192f] flex items-center justify-center p-6 overflow-hidden">
      {/* Ambient glow */}
      <div className="fixed top-1/4 -left-32 w-[500px] h-[500px] bg-cyan-400/8 rounded-full blur-[200px] pointer-events-none" />
      <div className="fixed bottom-1/4 -right-32 w-[400px] h-[400px] bg-blue-400/6 rounded-full blur-[180px] pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: EASE }}
        className="w-full max-w-md"
      >
        <div className="relative rounded-2xl border border-white/10 bg-gradient-to-b from-[#0f2140] to-[#0a192f] shadow-2xl overflow-hidden">
          <div className="absolute inset-0 backdrop-blur-xl pointer-events-none" />

          <div className="relative z-10 p-8 md:p-10">
            {/* Header */}
            <div className="text-center mb-8">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 200, damping: 15, delay: 0.1 }}
                className="w-14 h-14 rounded-2xl bg-gradient-to-br from-cyan-400/20 to-blue-400/10 border border-cyan-400/30 flex items-center justify-center mx-auto mb-4"
              >
                <ShieldCheck size={28} className="text-cyan-400" />
              </motion.div>
              <h1 className="text-2xl font-bold font-display text-white">
                {mode === 'login' ? 'Welcome Back' : 'Create Account'}
              </h1>
              <p className="text-white/40 text-sm mt-1">
                {mode === 'login' ? 'Sign in to manage your site' : 'Set up your admin access'}
              </p>
            </div>

            {/* Error / Success */}
            <AnimatePresence>
              {error && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="flex items-center gap-2 bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3 mb-5"
                >
                  <AlertCircle size={16} className="text-red-400 shrink-0" />
                  <p className="text-red-200 text-sm">{error}</p>
                </motion.div>
              )}
              {success && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/20 rounded-xl px-4 py-3 mb-5"
                >
                  <Sparkles size={16} className="text-emerald-400 shrink-0" />
                  <p className="text-emerald-200 text-sm">{success}</p>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              {mode === 'signup' && (
                <div>
                  <label className="block text-[0.45rem] tracking-[0.2em] uppercase text-white/40 mb-1.5 font-medium">
                    Display Name
                  </label>
                  <div className="relative">
                    <UserPlus size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/30" />
                    <input
                      value={displayName}
                      onChange={e => setDisplayName(e.target.value)}
                      placeholder="Your name"
                      className="w-full bg-white/[0.03] border border-white/10 rounded-xl pl-10 pr-3.5 py-2.5 text-sm text-white placeholder:text-white/20 focus:outline-none focus:border-cyan-400/40 focus:ring-2 focus:ring-cyan-400/10 transition-all duration-300"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-[0.45rem] tracking-[0.2em] uppercase text-white/40 mb-1.5 font-medium">
                  Email
                </label>
                <div className="relative">
                  <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/30" />
                  <input
                    type="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    autoComplete="email"
                    className="w-full bg-white/[0.03] border border-white/10 rounded-xl pl-10 pr-3.5 py-2.5 text-sm text-white placeholder:text-white/20 focus:outline-none focus:border-cyan-400/40 focus:ring-2 focus:ring-cyan-400/10 transition-all duration-300"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[0.45rem] tracking-[0.2em] uppercase text-white/40 mb-1.5 font-medium">
                  Password
                </label>
                <div className="relative">
                  <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/30" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    placeholder={mode === 'signup' ? 'At least 6 characters' : 'Your password'}
                    autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                    className="w-full bg-white/[0.03] border border-white/10 rounded-xl pl-10 pr-10 py-2.5 text-sm text-white placeholder:text-white/20 focus:outline-none focus:border-cyan-400/40 focus:ring-2 focus:ring-cyan-400/10 transition-all duration-300"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/60 transition-colors"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <Button
                type="submit"
                disabled={loading}
                className="w-full h-12 rounded-xl text-xs tracking-[0.2em] uppercase font-semibold shadow-lg shadow-cyan-400/10"
              >
                {loading ? (
                  <span className="flex items-center gap-2">
                    <Loader2 size={14} className="animate-spin" />
                    {mode === 'login' ? 'Signing In...' : 'Creating Account...'}
                  </span>
                ) : (
                  <span className="flex items-center gap-2">
                    {mode === 'login' ? <LogIn size={14} /> : <UserPlus size={14} />}
                    {mode === 'login' ? 'Sign In' : 'Create Account'}
                  </span>
                )}
              </Button>
            </form>

            {/* Toggle mode */}
            <div className="mt-6 text-center">
              <button
                onClick={() => { setMode(mode === 'login' ? 'signup' : 'login'); setError(null); setSuccess(null) }}
                className="text-xs text-white/30 hover:text-cyan-400 transition-colors"
              >
                {mode === 'login'
                  ? "Don't have an account? Create one"
                  : 'Already have an account? Sign in'
                }
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  )
}
