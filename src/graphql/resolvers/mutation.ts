import { prisma } from '@/services/prisma'
import { z } from 'zod'
import { GraphQLError } from 'graphql'
import { safeResolve } from '@/lib/errors'

// Zod schemas — validate ALL inputs before touching the database
const CreateUserSchema = z.object({
  email: z.string().email('Invalid email format'),
  name: z.string().min(1).max(100).optional(),
})
const CreatePostSchema = z.object({
  title: z.string().min(1).max(200),
  content: z.string().max(10000).optional(),
  authorId: z.string().min(1),
})
const CreateCommentSchema = z.object({
  text: z.string().min(1).max(2000),
  postId: z.string().min(1),
})

// Helper: wrap ZodError in a GraphQL-friendly error
function validateOr<T>(schema: z.ZodSchema<T>, data: unknown): T {
  const result = schema.safeParse(data)
  if (!result.success) {
    throw new GraphQLError(
      result.error.issues.map(e => e.message).join(', '),
      { extensions: { code: 'BAD_USER_INPUT' } }
    )
  }
  return result.data
}

export const mutationResolvers = {

  createUser: async (_: unknown, { input }: { input: unknown }) =>
    safeResolve(() => {
      const data = validateOr(CreateUserSchema, input)
      return prisma.user.create({ data, include: { posts: true } })
    }),

  // P2002 = Prisma unique constraint violation
  // if (e.code === 'P2002') throw new GraphQLError('Email already exists')
  // throw e


  updateUser: async (_: unknown, { id, input }: { id: string, input: any }) =>
    safeResolve(() => {
      return prisma.user.update({ where: { id }, data: input, include: { posts: true } })
    }),

  deleteUser: async (_: unknown, { id }: { id: string }) =>
    safeResolve(async () => {
      await prisma.user.delete({ where: { id } })
      return true
    }),

  createPost: async (_: unknown, { input }: { input: unknown }) =>
    safeResolve(() => {
      const data = validateOr(CreatePostSchema, input)
      return prisma.post.create({
        data,
        include: { author: true, comments: true },
      })
    }),

  updatePost: async (_: unknown, { id, input }: any) =>
    safeResolve(() =>
      prisma.post.update({
        where: { id }, data: input,
        include: { author: true, comments: true },
      })),


  deletePost: async (_: unknown, { id }: { id: string }) =>
    safeResolve(async () => {
    // Delete comments first — avoids foreign key constraint errors
    await prisma.comment.deleteMany({ where: { postId: id } })
    await prisma.post.delete({ where: { id } })
    return true
  }),

  createComment: async (_: unknown, { input }: { input: unknown }) =>
    safeResolve(()=> {
    const data = validateOr(CreateCommentSchema, input)
    return prisma.comment.create({
      data,
      include: { post: { include: { author: true } } },
    })
  }),

  deleteComment: async (_: unknown, { id }: { id: string }) =>
    safeResolve(async () => {
    await prisma.comment.delete({ where: { id } })
    return true
  }),
}