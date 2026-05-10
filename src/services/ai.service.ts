import { CohereClient } from 'cohere-ai'

let _cohere: CohereClient | null = null
function getCohere() {
  if (!_cohere) {
    const apiKey = process.env.COHERE_API_KEY
    if (!apiKey) throw new Error('COHERE_API_KEY is not set')
    _cohere = new CohereClient({ token: apiKey })
  }
  return _cohere
}

export interface GeneratedSchema {
  graphqlSchema: string
  prismaSchema:  string
  resolverStubs: string
  swaggerSpec:   object
  models:        string[]
}

// const SYSTEM_PROMPT = `You are a senior backend architect. Given a data model description, return ONLY a valid JSON object.

// The JSON must have exactly these keys:
// {
//   "models": ["ModelName"],
//   "graphqlSchema": "full GraphQL SDL as a string",
//   "prismaSchema": "Prisma model definitions as a string",
//   "resolverStubs": "TypeScript resolver stubs as a string",
//   "operations": [{ "name": "operationName", "type": "query or mutation", "description": "what it does" }]
// }

// Rules:
// - All Prisma IDs: String @id @default(cuid())
// - All GraphQL IDs: ID! type
// - Include createdAt DateTime @default(now()) in every model
// - Resolver stubs must import prisma from '@/services/prisma'
// - Return ONLY the raw JSON — no markdown, no backticks, no explanation outside the JSON`

// export async function generateSchemaFromPrompt(
//   userPrompt: string
// ): Promise<GeneratedSchema> {
//   const cohere = getCohere()

//   // cohere.chat() is the current API (generate() was removed Sept 2025)
//   const response = await cohere.chat({
//     model:       'command-r',          // free tier — 'command-r' replaced 'command'
//     message:     `${SYSTEM_PROMPT}\n\nUser request: ${userPrompt}`,
//     temperature: 0.2,                  // low = structured/deterministic output
//     // No preamble — we embed the system instruction in the message itself
//   })

//   // chat() returns response.text (string), not response.generations array
//   const raw = response.text.trim()

//   try {
//     // Strip markdown fences if the model adds them despite instructions
//     const clean  = raw.replace(/```(?:json)?|```/g, '').trim()
//     const parsed = JSON.parse(clean)

//     return {
//       graphqlSchema: parsed.graphqlSchema ?? '',
//       prismaSchema:  parsed.prismaSchema  ?? '',
//       resolverStubs: parsed.resolverStubs ?? '',
//       models:        parsed.models        ?? [],
//       swaggerSpec:   buildSwagger(parsed.operations ?? [], parsed.models ?? []),
//     }
//   } catch {
//     // AI returned non-JSON — surface raw text so the user sees something
//     return {
//       graphqlSchema: `# AI returned unstructured output:\n${raw}`,
//       prismaSchema:  '',
//       resolverStubs: '',
//       models:        [],
//       swaggerSpec:   buildSwagger([], []),
//     }
//   }
// }
const SYSTEM_PROMPT = `
You are a senior backend architect.

Return ONLY valid minified JSON.
Do not use markdown.
Do not use triple backticks.
Do not explain anything.
Do not add text before or after JSON.

Required shape:
{
  "models": ["ModelName"],
  "graphqlSchema": "...",
  "prismaSchema": "...",
  "resolverStubs": "...",
  "operations": [
    {
      "name": "string",
      "type": "query or mutation",
      "description": "string"
    }
  ]
}

Rules:
- Prisma ids => String @id @default(cuid())
- Add createdAt DateTime @default(now())
- GraphQL ids => ID!
- Resolver stubs in TypeScript
`
export async function generateSchemaFromPrompt(
  userPrompt: string
): Promise<GeneratedSchema> {
  const cohere = getCohere()

  // Use v2 client with messages array — v1 'message' string is deprecated
  const response = await cohere.v2.chat({
    model: 'command-r-08-2024',       // ← current free-tier model as of 2026
    messages: [
      {
        role: 'system',
        content: SYSTEM_PROMPT,       // system role replaces the old preamble
      },
      {
        role: 'user',
        content: userPrompt,
      },
    ],
    temperature: 0.2,
    maxTokens: 2048,
    responseFormat: { type: 'text' }, // don't force JSON mode — we parse manually
  })

  // v2 response shape: response.message.content[0].text
  const raw = (response.message.content?.[0] as any)?.text?.trim() ?? ''

  try {
    const clean  = raw.replace(/```(?:json)?|```/g, '').trim()
    const parsed = JSON.parse(clean)

    return {
      graphqlSchema: parsed.graphqlSchema ?? '',
      prismaSchema:  parsed.prismaSchema  ?? '',
      resolverStubs: parsed.resolverStubs ?? '',
      models:        parsed.models        ?? [],
      swaggerSpec:   buildSwagger(parsed.operations ?? [], parsed.models ?? []),
    }
  } catch {
    return {
      graphqlSchema: `# AI returned unstructured output:\n${raw}`,
      prismaSchema:  '', resolverStubs: '', models: [],
      swaggerSpec:   buildSwagger([], []),
    }
  }
}

function buildSwagger(ops: any[], models: string[]): object {
  const paths: any = {}

  ops.forEach(op => {
    paths[`/api/graphql#${op.name}`] = {
      post: {
        tags:        [op.type === 'query' ? 'Queries' : 'Mutations'],
        summary:     op.description,
        operationId: op.name,
        requestBody: {
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  query:     { type: 'string' },
                  variables: { type: 'object' },
                },
              },
            },
          },
        },
        responses: { '200': { description: 'Success' } },
      },
    }
  })

  return {
    openapi: '3.0.0',
    info: {
      title:       'AutoBackend Generated API',
      version:     '1.0.0',
      description: models.length ? `Models: ${models.join(', ')}` : 'No models generated yet',
    },
    paths,
  }
}