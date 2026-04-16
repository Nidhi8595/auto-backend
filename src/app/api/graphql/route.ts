import { createYoga, createSchema } from 'graphql-yoga'
import { readFileSync } from 'fs'
import { join } from 'path'
import { NextRequest } from 'next/server'

import { queryResolvers } from '@/graphql/resolvers/query'
import { mutationResolvers } from '@/graphql/resolvers/mutation'

// Read schema
const typeDefs = readFileSync(
  join(process.cwd(), 'src/graphql/schema/base.graphql'),
  'utf-8'
)

const schema = createSchema({
  typeDefs,
  resolvers: {
    Query: queryResolvers,
    Mutation: mutationResolvers,
  },
})

const yoga = createYoga({
  schema,
  graphqlEndpoint: '/api/graphql',
  fetchAPI: { Response },
  graphiql: process.env.NODE_ENV === 'development',
  cors: {
    origin: '*',
    methods: ['GET', 'POST', 'OPTIONS'],
  },
})

// ✅ Next.js compatible handlers
export async function GET(req: NextRequest) {
  return yoga.handleRequest(req,{})
}

export async function POST(req: NextRequest) {
  return yoga.handleRequest(req,{})
}

export async function OPTIONS(req: NextRequest) {
  return yoga.handleRequest(req,{})
}