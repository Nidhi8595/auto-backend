import { NextRequest, NextResponse } from 'next/server'

// Returns all generated code as a single downloadable text file
// The browser triggers a download via Content-Disposition header
export async function POST(req: NextRequest) {
  const { graphqlSchema, prismaSchema, resolverStubs, swaggerSpec } =
    await req.json()

  const output = [
    `// ============================================`,
    `// AutoBackend Generated Output`,
    `// Generated: ${new Date().toISOString()}`,
    `// ============================================`,
    '',
    `// === GraphQL Schema (save as schema.graphql) ===`,
    graphqlSchema,
    '',
    `// === Prisma Schema (add to prisma/schema.prisma) ===`,
    prismaSchema,
    '',
    `// === Resolver Stubs (src/graphql/resolvers/) ===`,
    resolverStubs,
    '',
    `// === Swagger/OpenAPI Spec (save as openapi.json) ===`,
    JSON.stringify(swaggerSpec, null, 2),
  ].join('\n')

  return new NextResponse(output, {
    headers: {
      'Content-Type':        'text/plain',
      'Content-Disposition': 'attachment; filename="autobackend-output.txt"',
    },
  })
}