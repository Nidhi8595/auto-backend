'use client'
import { motion } from 'framer-motion'

export function SchemaSkeleton() {
  return (
    <div className="mt-8 space-y-3">
      {['40%', '70%', '55%', '80%', '45%'].map((w, i) => (
        <motion.div key={i}
          animate={{ opacity: [0.3, 0.7, 0.3] }}
          transition={{ duration: 1.4, repeat: Infinity, delay: i * 0.1 }}
          style={{ width: w }}
          className="h-3 rounded-full bg-white/10"
        />
      ))}
    </div>
  )
}
