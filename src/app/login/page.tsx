'use client'

import { useState } from 'react'
import { signIn } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'

export default function LoginPage() {
  const router               = useRouter()
  const [email, setEmail]    = useState('')
  const [pass,  setPass]     = useState('')
  const [error, setError]    = useState('')
  const [loading, setLoading] = useState(false)
  const [mode, setMode]      = useState<'login'|'register'>('login')

  async function handleCredentials() {
    setLoading(true); setError('')
    try {
      if (mode === 'register') {
        // Register: create user via our API, then sign in
        const res = await fetch('/api/auth/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password: pass }),
        })
        if (!res.ok) {
          const d = await res.json()
          setError(d.error); setLoading(false); return
        }
      }
      // signIn() from next-auth/react — posts to /api/auth/signin
      const result = await signIn('credentials', {
        email, password: pass,
        redirect: false,   // don't redirect — we handle it manually
      })
      if (result?.error) { setError('Invalid email or password'); return }
      router.push('/dashboard')
    } finally { setLoading(false) }
  }

  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <motion.div
        initial={{ opacity: 0, y: 32 }} animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md">

        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-600 text-lg font-bold text-white">AB</div>
          <h1 className="text-2xl font-semibold">{mode === 'login' ? 'Welcome back' : 'Create account'}</h1>
          <p className="mt-1 text-sm text-white/40">AutoBackend — AI Schema Generator</p>
        </div>

        <div className="glass space-y-4 rounded-2xl p-6">

          <button onClick={() => signIn('google', { callbackUrl: '/dashboard' })}
            className="glass flex w-full items-center justify-center gap-2 rounded-xl border border-white/10 py-2.5 text-sm text-white/80 transition-all hover:border-white/20 hover:text-white">
            <span className="text-base">G</span> Continue with Google
          </button>

          <div className="flex items-center gap-3">
            <div className="h-px flex-1 bg-white/10" />
            <span className="text-xs text-white/30">or</span>
            <div className="h-px flex-1 bg-white/10" />
          </div>

          <input type="email" placeholder="Email" value={email}
            onChange={e => setEmail(e.target.value)}
            className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2.5 text-sm text-white transition-colors outline-none placeholder:text-white/30 focus:border-violet-500/50" />

          <input type="password" placeholder="Password" value={pass}
            onChange={e => setPass(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleCredentials()}
            className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2.5 text-sm text-white transition-colors outline-none placeholder:text-white/30 focus:border-violet-500/50" />

          {error && <p className="text-xs text-red-400">{error}</p>}

          <motion.button onClick={handleCredentials} disabled={loading}
            whileTap={{ scale: 0.98 }}
            className="w-full rounded-xl bg-violet-600 py-2.5 text-sm font-medium text-white transition-colors hover:bg-violet-500 disabled:opacity-50">
            {loading ? '...' : mode === 'login' ? 'Sign in' : 'Create account'}
          </motion.button>

          <p className="text-center text-xs text-white/40">
            {mode === 'login' ? "Don't have an account? " : 'Already have one? '}
            <button onClick={() => setMode(mode === 'login' ? 'register' : 'login')}
              className="text-violet-400 hover:underline">
              {mode === 'login' ? 'Register' : 'Sign in'}
            </button>
          </p>
        </div>
      </motion.div>
    </div>
  )
}