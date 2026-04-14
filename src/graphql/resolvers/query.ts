import { prisma } from '@/services/prisma'
import { safeResolve } from '@/lib/errors'

export const queryResolvers = {

  users: async () =>
    safeResolve(() => prisma.user.findMany({ include: { posts: true } })),

  user: async (_: unknown, { id }: { id: string }) =>
    safeResolve(() => prisma.user.findUnique({
      where: { id },
      include: { posts: { include: { comments: true } } },
    })),

  posts: async () =>
    safeResolve(() => prisma.post.findMany({
      include: { author: true, comments: true },
      orderBy: { id: 'desc' },   // newest first
    })),

  post: async (_: unknown, { id }: { id: string }) =>
    safeResolve(() => prisma.post.findUnique({
      where: { id },
      include: { author: true, comments: true },
    })),

  comments: async () =>
    safeResolve(() => prisma.comment.findMany({ include: { post: true } })),

  commentsByPost: async (_: unknown, { postId }: { postId: string }) =>
    safeResolve(() => prisma.comment.findMany({ where: { postId } })),
}