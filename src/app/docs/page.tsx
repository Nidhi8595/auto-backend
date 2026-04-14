'use client'

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'

export default function DocsPage() {
  const [spec, setSpec] = useState<any>(null)

  useEffect(() => {
    fetch('/api/docs').then(r => r.json()).then(setSpec)
  }, [])

  if (!spec) return (
    <div className="flex items-center justify-center h-64 text-white/40">
      Loading spec...
    </div>
  )

  return (
    <div className="mx-auto max-w-4xl px-6 py-10">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold">API Documentation</h1>
        <p className="mt-1 text-sm text-white/40">OpenAPI 3.0 · {spec.info.title} v{spec.info.version}</p>
      </div>

      {Object.entries(spec.paths).map(([path, methods]: [string, any]) =>
        Object.entries(methods).map(([method, op]: [string, any]) => (
          <motion.div key={path + method}
            initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
            className="glass mb-4 rounded-2xl p-5">
            
            <div className="mb-3 flex items-start gap-3">
              <span className="rounded bg-violet-500/20 px-2 py-0.5 font-mono text-xs text-violet-300">
                {method.toUpperCase()}
              </span>
              <div>
                <code className="text-sm text-white/80">{path}</code>
                <p className="mt-0.5 text-sm text-white/50">{op.summary}</p>
              </div>
              {op.tags?.map((t: string) => (
                <span key={t} className="glass ml-auto rounded-full px-2 py-0.5 text-xs text-white/40">
                  {t}
                </span>
              ))}
            </div>

            <details className="group">
              <summary className="cursor-pointer text-xs text-white/40 select-none hover:text-white/60">
                View request / response schema ▸
              </summary>
              <pre className="mt-3 overflow-x-auto rounded-xl bg-white/[0.03] p-4 text-xs text-white/60">
                {JSON.stringify(op.requestBody?.content ?? op.responses, null, 2)}
              </pre>
            </details>
          </motion.div>
        ))
      )}
    </div>
  )
}