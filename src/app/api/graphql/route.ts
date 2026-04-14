import { createYoga, createSchema } from 'graphql-yoga'
import { readFileSync } from 'fs'
import { join } from 'path'
import { queryResolvers }    from '@/graphql/resolvers/query'
import { mutationResolvers } from '@/graphql/resolvers/mutation'

// Read SDL file at startup — sync is fine here (module load, not request)
const typeDefs = readFileSync(
  join(process.cwd(), 'src/graphql/schema/base.graphql'),
  'utf-8'
)

const schema = createSchema({
  typeDefs,
  resolvers: { Query: queryResolvers, Mutation: mutationResolvers },
})

const { handleRequest } = createYoga({
  schema,
  graphqlEndpoint: '/api/graphql',
  fetchAPI: { Response },
  // GraphiQL only in dev — never expose in production
  graphiql: process.env.NODE_ENV === 'development',
  cors: {
    origin: '*',     // tighten to your domain in production
    methods: ['GET', 'POST'],
  },
})

export { handleRequest as GET, handleRequest as POST, handleRequest as OPTIONS }