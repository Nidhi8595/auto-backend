'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { SchemaSkeleton } from '@/components/Skeleton'

const PRESETS = [
  {
    name: 'Get all users',
    query: `query {
  users {
    id
    email
    name
    posts { id title }
  }
}`,
    vars: '{}'
  },
  {
    name: 'Create user',
    query: `mutation CreateUser($input: CreateUserInput!) {
  createUser(input: $input) {
    id
    email
    createdAt
  }
}`,
    vars: `{ "input": { "email": "test@example.com", "name": "Test User" } }`
  },
  {
    name: 'Create post',
    query: `mutation CreatePost($input: CreatePostInput!) {
  createPost(input: $input) {
    id
    title
    author { email }
  }
}`,
    vars: `{ "input": { "title": "Hello World", "authorId": "PASTE_USER_ID" } }`
  },
  {
    name: 'Get all posts',
    query: `query {
  posts {
    id
    title
    content
    author { email }
    comments { text }
  }
}`,
    vars: '{}'
  },
]

export default function PlaygroundPage() {
  const [query,    setQuery]    = useState(PRESETS[0].query)
  const [vars,     setVars]     = useState(PRESETS[0].vars)
  const [response, setResponse] = useState<string>('')
  const [loading,  setLoading]  = useState(false)
  const [status,   setStatus]   = useState<number | null>(null)

  async function execute() {
    setLoading(true)
    const start = Date.now()
    try {
      let variables = {}
      try { variables = JSON.parse(vars) } catch {}

      const res  = await fetch('/api/graphql', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ query, variables }),
      })
      setStatus(res.status)
      const data = await res.json()
      const ms   = Date.now() - start
      setResponse(JSON.stringify(data, null, 2) + `\n\n// ${ms}ms`)
    } catch (e: any) {
      setResponse(`Error: ${e.message}`)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-6xl mx-auto px-6 py-10">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold mb-1">API Playground</h1>
        <p className="text-white/40 text-sm">Execute GraphQL queries against your live database</p>
      </div>

      {/* Preset buttons */}
      <div className="flex gap-2 flex-wrap mb-5">
        {PRESETS.map(p => (
          <button key={p.name}
            onClick={() => { setQuery(p.query); setVars(p.vars); setResponse('') }}
            className="px-3 py-1.5 text-xs rounded-lg glass border border-white/[0.08] text-white/60 hover:text-white hover:border-violet-500/40 transition-all">
            {p.name}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-4 h-[500px]">
        
        {/* Left — Query editor */}
        <div className="flex flex-col gap-3">
          <div className="flex-1 flex flex-col">
            <label className="text-xs text-white/40 mb-1.5 font-mono">Query</label>
            <textarea
              value={query} onChange={e => setQuery(e.target.value)}
              className="flex-1 glass rounded-xl p-4 text-sm font-mono text-white/80 resize-none outline-none focus:border-violet-500/40 border border-transparent transition-colors leading-relaxed"
            />
          </div>
          <div className="flex flex-col">
            <label className="text-xs text-white/40 mb-1.5 font-mono">Variables (JSON)</label>
            <textarea
              value={vars} onChange={e => setVars(e.target.value)}
              rows={4}
              className="glass rounded-xl p-4 text-sm font-mono text-white/80 resize-none outline-none border border-transparent transition-colors"
            />
          </div>
          <motion.button onClick={execute} disabled={loading}
            whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.98 }}
            className="py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-sm font-medium transition-colors disabled:opacity-50 flex items-center justify-center gap-2">
            {/* {loading ? 'Executing...' : '▶ Execute'} */}
            {loading && <SchemaSkeleton />}
          </motion.button>
        </div>

        {/* Right — Response */}
        <div className="flex flex-col">
          <div className="flex items-center justify-between mb-1.5">
            <label className="text-xs text-white/40 font-mono">Response</label>
            {status && (
              <span className={`text-xs font-mono ${status === 200 ? 'text-emerald-400' : 'text-red-400'}`}>
                {status}
              </span>
            )}
          </div>
          <pre className="flex-1 glass rounded-xl p-4 text-sm font-mono text-white/70 overflow-auto leading-relaxed whitespace-pre-wrap">
            {response || '// Response will appear here'}
          </pre>
        </div>
      </div>
    </div>
  )
}