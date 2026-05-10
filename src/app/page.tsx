'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { PromptInput } from '@/components/ui/PromptInput'
import { SchemaOutput } from '@/components/ui/SchemaOutput'
import type { GeneratedSchema } from '@/services/ai.service'
import { SchemaSkeleton } from '@/components/Skeleton'
import MigrateButton from '@/components/ui/MigrateButton'

// Animation variants — define ONCE, reuse everywhere
const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  show:   { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] as const } },
}

const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12 } },
}

export default function HomePage() {
  const [result, setResult]   = useState<GeneratedSchema | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError]     = useState<string | null>(null)

  async function handleGenerate(prompt: string) {
    setLoading(true)
    setError(null)
    setResult(null)

    try {
      const res  = await fetch('/api/generate', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ prompt }),
      })
      const data = await res.json()
      
      if (!data.success) throw new Error(data.error)
      setResult(data.data)
    } catch (e: any) {
      setError(e.message ?? 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="mx-auto max-w-4xl px-6 py-16">
      
      {/* Hero section */}
      <motion.div
        variants={stagger} initial="hidden" animate="show"
        className="mb-16 text-center">
        
        <motion.div variants={fadeUp}
          className="glass mb-6 inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs text-white/60">
          <div className="h-1.5 w-1.5 rounded-full bg-violet-400" />
          Powered by Cohere AI
        </motion.div>

        <motion.h1 variants={fadeUp}
          className="glow-text mb-4 text-5xl font-bold tracking-tight">
          Describe your backend.<br />
          <span className="text-violet-400">We build the API.</span>
        </motion.h1>

        <motion.p variants={fadeUp}
          className="mx-auto max-w-xl text-lg text-white/50">
          Type what you need. Get GraphQL schema, Prisma models,
          resolvers and Swagger docs — instantly.
        </motion.p>
      </motion.div>

      {/* Prompt input */}
      <motion.div
        initial={{ opacity: 0, y: 32 }} animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}>
        <PromptInput onSubmit={handleGenerate} loading={loading} />
      </motion.div>

      {/* Error state */}
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="mt-4 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-400">
            ⚠ {error}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Results */}
      <AnimatePresence>
        {loading && <SchemaSkeleton/>}
        {result && (
          <motion.div
            initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="mt-12">
              <MigrateButton schema={result.prismaSchema} />

            <SchemaOutput data={result} />
          </motion.div>
          
        )}
      </AnimatePresence>

    </div>
  )
}