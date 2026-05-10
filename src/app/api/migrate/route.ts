import { NextRequest } from 'next/server'
import { spawn } from 'child_process'
import fs from 'fs'
import path from 'path'
import { auth } from '@/auth'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

// function ensurePrismaSchema(schema: string) {
//   const hasGenerator = schema.includes('generator client')
//   const hasDatasource = schema.includes('datasource db')

//   if (hasGenerator && hasDatasource) {
//     return schema
//   }

//   return `
// generator client {
//   provider = "prisma-client-js"
// }

// datasource db {
//   provider = "postgresql"
//   url      = env("DATABASE_URL")
// }

// ${schema}
// `.trim()
// }
function ensurePrismaSchema(schema: string) {
  const hasGenerator = schema.includes('generator client')
  const hasDatasource = schema.includes('datasource db')

  let final = schema

  // ✅ Force add tickets to Event if Ticket exists
  if (
    schema.includes('model Ticket') &&
    schema.includes('model Event') &&
    !schema.includes('model Event {\n  tickets Ticket[]')
  ) {
    final = final.replace(
      'model Event {',
      `model Event {
  tickets Ticket[]`
    )
  }

  // ✅ Force add tickets to Attendee if needed
  if (
    schema.includes('model Ticket') &&
    schema.includes('model Attendee') &&
    !schema.includes('model Attendee {\n  tickets Ticket[]')
  ) {
    final = final.replace(
      'model Attendee {',
      `model Attendee {
  tickets Ticket[]`
    )
  }

  // Add Prisma header if missing
  if (!hasGenerator || !hasDatasource) {
    final = `
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

${final}
`.trim()
  }

  return final
}

function fixBrokenRelations(schema: string) {
  // Fix cases like: attendeeAttendee -> attendee Attendee
  return schema.replace(
    /(\w+)([A-Z][a-zA-Z]+)\s+@relation/g,
    (_, field, model) => {
      const lower = field.toLowerCase()

      // If duplicated like attendeeAttendee
      if (model.toLowerCase().startsWith(lower)) {
        return `${lower} ${model} @relation`
      }

      return `${field} ${model} @relation`
    }
  )
}

export async function POST(req: NextRequest) {
  const session = await auth()
  if (!session) {
    return new Response('Unauthorized', { status: 401 })
  }
  // const { schema } = await req.json()
  const body = await req.json()

  let schema = body.schema

  if (typeof schema !== 'string') {
    schema = body.data
  }

  if (typeof schema !== 'string') {
    return new Response('Schema must be a string', {
      status: 400
    })
  }

  const encoder = new TextEncoder()

  const stream = new ReadableStream({
    async start(controller) {
      // const send = (msg: string) => {
      //   controller.enqueue(
      //     encoder.encode(`data: ${msg}\n\n`)
      //   )
      // }
      const send = (msg: string) => {
        const lines = String(msg).split('\n')

        const formatted = lines
          .map(line => `data: ${line}`)
          .join('\n')

        controller.enqueue(
          encoder.encode(formatted + '\n\n')
        )
      }

      try {
        // 1. Write schema
        const schemaPath = path.join(
          process.cwd(),
          'prisma',
          'schema.prisma'
        )

        // const finalSchema = ensurePrismaSchema(schema)
        let finalSchema = ensurePrismaSchema(schema)
finalSchema = fixBrokenRelations(finalSchema)
        send('----- Prisma Schema Preview -----')
        send(finalSchema)
        fs.writeFileSync(schemaPath, finalSchema, 'utf8')

        const saved = fs.readFileSync(schemaPath, 'utf8')
        send('----- Saved File -----')
        send(saved)
        send('----------------------')

        send('📄 Schema updated')

        // 2. Prisma Generate
        // await runCommand(
        //   'npx',
        //   ['prisma', 'generate'],
        //   send
        // )

        // 3. Push DB schema
        await runCommand(
          'npx',
          ['prisma', 'db', 'push', '--accept-data-loss','--skip-generate'],
          send
        )

        send('✅ Database synced successfully')
        controller.close()
      } catch (err: any) {
        send(`❌ ${err.message}`)
        controller.close()
      }
    }
  })

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache, no-transform',
      Connection: 'keep-alive'
    }
  })
}

// function runCommand(
//   cmd: string,
//   args: string[],
//   send: (msg: string) => void
// ) {
//   return new Promise<void>((resolve, reject) => {
//     const child = spawn(cmd, args, {
//       shell: true,
//       env: process.env,
//       cwd: process.cwd()
//     })

//     child.stdout.on('data', data => {
//       send(data.toString())
//     })

//     child.stderr.on('data', data => {
//       send(data.toString())
//     })

//     child.on('close', code => {
//       if (code === 0) resolve()
//       else reject(new Error(`Command failed: ${args.join(' ')}`))
//     })
//   })
// }
function runCommand(
  cmd: string,
  args: string[],
  send: (msg: string) => void
) {
  return new Promise<void>((resolve, reject) => {
    let errorOutput = ''

    const child = spawn(cmd, args, {
      shell: true,
      env: process.env,
      cwd: process.cwd(),
    })

    child.stdout.on('data', (data) => {
      send(data.toString())
    })

    child.stderr.on('data', (data) => {
      const text = data.toString()
      errorOutput += text
      send(text)
    })

    child.on('close', (code) => {
      if (code === 0) {
        resolve()
      } else {
        reject(
          new Error(
            errorOutput || `Command failed: ${args.join(' ')}`
          )
        )
      }
    })
  })
}