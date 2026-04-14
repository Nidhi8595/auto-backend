import { useState, useEffect } from 'react'

interface HistoryItem {
  id:        string
  prompt:    string
  createdAt: string
  schema:    any
}

export function useHistory() {
  const [items, setItems] = useState<HistoryItem[]>([])

  useEffect(() => {
    const saved = localStorage.getItem('ab_history')
    if (saved) setItems(JSON.parse(saved))
  }, [])

  function save(prompt: string, schema: any) {
    const item: HistoryItem = {
      id:        crypto.randomUUID(),
      prompt,
      createdAt: new Date().toISOString(),
      schema,
    }
    const updated = [item, ...items].slice(0, 10) // keep last 10
    setItems(updated)
    localStorage.setItem('ab_history', JSON.stringify(updated))
  }

  function clear() {
    setItems([])
    localStorage.removeItem('ab_history')
  }

  return { items, save, clear }
}