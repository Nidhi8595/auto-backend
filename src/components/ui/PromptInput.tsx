'use client'

import { useState, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

const EXAMPLES = [
  "Users, posts, comments and likes for a blog",
  "Products, orders, and customers for an e-commerce store",
  "Teams, projects, tasks and time tracking for a PM tool",
  "Events, attendees, and tickets for an event management app",]

interface Props {
  onSubmit: (prompt: string) => void
  loading:  boolean
}

export function PromptInput({ onSubmit, loading }: Props) {
  const [value, setValue] = useState('')
  const [focused, setFocused] = useState(false)
  const ref = useRef<HTMLTextAreaElement>(null)

  function handleSubmit() {
    if (value.trim().length < 10 || loading) return
    onSubmit(value.trim())
  }

  function handleKey(e: React.KeyboardEvent) {
    // Cmd/Ctrl + Enter submits
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') handleSubmit()
  }

  return (
    <div className="space-y-3">
      
      {/* Main input box */}
      <motion.div
        animate={{ 
          borderColor: focused 
            ? 'rgba(127,119,221,0.5)' 
            : 'rgba(255,255,255,0.08)',
          boxShadow: focused
            ? '0 0 0 3px rgba(127,119,221,0.1)'
            : 'none'
        }}
        className="relative overflow-hidden rounded-2xl border bg-white/[0.02]">
        
        <textarea
          ref={ref}
          value={value}
          onChange={e => setValue(e.target.value)}
          onKeyDown={handleKey}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          placeholder="Describe your data model... e.g. 'I want users, posts, and comments with likes'"
          className="min-h-[120px] w-full resize-none bg-transparent p-5 text-base leading-relaxed text-white outline-none placeholder:text-white/30"
          disabled={loading}
        />

        {/* Bottom bar with char count + submit */}
        <div className="flex items-center justify-between px-5 pb-4">
          <span className="text-xs text-white/30">
            {value.length}/500 · ⌘↵ to generate
          </span>
          
          <motion.button
            onClick={handleSubmit}
            disabled={value.trim().length < 10 || loading}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            className="flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-40">
            
            {loading ? (
              <>
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ repeat: Infinity, duration: 0.8, ease: 'linear' }}
                  className="h-3.5 w-3.5 rounded-full border-2 border-white/30 border-t-white"
                />
                Generating...
              </>
            ) : (
              <>Generate Schema ↗</>
            )}
          </motion.button>
        </div>
      </motion.div>

      {/* Example prompts */}
      <div className="flex flex-wrap gap-2">
        {EXAMPLES.map((ex) => (
          <button key={ex}
            onClick={() => { setValue(ex); ref.current?.focus() }}
            className="glass rounded-full px-3 py-1.5 text-xs text-white/50 transition-colors hover:border-white/20 hover:text-white/80">
            {ex.slice(0, 32)}…
          </button>
        ))}
      </div>
    </div>
  )
}