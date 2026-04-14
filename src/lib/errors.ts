import { GraphQLError } from 'graphql'
import { Prisma } from '@prisma/client'

export async function safeResolve<T>(fn: () => Promise<T>): Promise<T> {
  try {
    return await fn()
  } catch (e) {
    if (e instanceof GraphQLError) throw e
    if (e instanceof Prisma.PrismaClientKnownRequestError) {
      switch (e.code) {
        case 'P2002': {
          const field = (e.meta?.target as string[])?.join(', ') ?? 'field'
          throw new GraphQLError(`${field} already exists`, {
            extensions: { code: 'CONFLICT' }
          })
        }
        case 'P2025':
          throw new GraphQLError('Record not found', { extensions: { code: 'NOT_FOUND' } })
        case 'P2003':
          throw new GraphQLError('Related record not found', { extensions: { code: 'BAD_USER_INPUT' } })
        default:
          console.error('[Prisma]', e.code, e.message)
          throw new GraphQLError('Database error', { extensions: { code: 'INTERNAL_ERROR' } })
      }
    }
    console.error('[Unknown]', e)
    throw new GraphQLError('Internal server error')
  }
}