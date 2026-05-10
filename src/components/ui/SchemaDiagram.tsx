'use client'

import React from 'react'
import { ReactFlow, Background, Controls } from '@xyflow/react'
import '@xyflow/react/dist/style.css'

type Props = {
  prismaSchema: string
}

function parsePrismaToGraph(prismaSchema: string) {
  const modelRegex = /model\s+(\w+)\s+\{([\s\S]*?)\}/g

  const nodes: any[] = []
  const edges: any[] = []

  const models: string[] = []
  const parsedModels: { name: string; body: string }[] = []

  let match

  while ((match = modelRegex.exec(prismaSchema)) !== null) {
    const name = match[1]
    const body = match[2]

    models.push(name)
    parsedModels.push({ name, body })
  }

  // Create nodes
  parsedModels.forEach((model, i) => {
    nodes.push({
      id: model.name,
      data: { label: model.name },
      position: {
        x: (i % 3) * 250,
        y: Math.floor(i / 3) * 180,
      },
      style: {
        padding: 10,
        borderRadius: 12,
        border: '1px solid #666',
        background: '#111',
        color: '#fff',
        width: 160,
      },
    })
  })

  // Create edges from field relations
  parsedModels.forEach((model) => {
    const lines = model.body.split('\n')

    lines.forEach((line, i) => {
      const clean = line.trim()

      const relation = models.find(
        (m) =>
          clean.startsWith(m + ' ') ||
          clean.startsWith(m + '?') ||
          clean.startsWith(m + '[]')
      )

      if (relation) {
        edges.push({
          id: `${model.name}-${relation}-${i}`,
          source: model.name,
          target: relation,
          animated: true,
        })
      }
    })
  })

  return { nodes, edges }
}

export default function SchemaDiagram({ prismaSchema }: Props) {
  const { nodes, edges } = parsePrismaToGraph(prismaSchema)

  return (
    <div className="h-[500px] w-full overflow-hidden rounded-2xl border border-white/10 bg-black">
      <ReactFlow nodes={nodes} edges={edges} fitView>
        <Background />
        <Controls />
      </ReactFlow>
    </div>
  )
}