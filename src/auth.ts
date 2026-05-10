import NextAuth from 'next-auth'
import Google from 'next-auth/providers/google'
import Credentials from 'next-auth/providers/credentials'
import { PrismaAdapter } from '@auth/prisma-adapter'
import { prisma } from '@/services/prisma'
import bcrypt from 'bcryptjs'
import { z } from 'zod'

export const { handlers, auth, signIn, signOut } = NextAuth({
  // PrismaAdapter stores sessions/accounts in YOUR database
  adapter: PrismaAdapter(prisma),

  providers: [
    // Provider 1: Google OAuth — one-click login
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),

    // Provider 2: Email + Password — classic login form
    Credentials({
      name: 'credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        // Validate input shape with Zod
        const parsed = z.object({
          email: z.string().email(),
          password: z.string().min(6),
        }).safeParse(credentials)

        if (!parsed.success) return null

        const user = await prisma.user.findUnique({
          where: { email: parsed.data.email }
        })

        // No user OR no password (Google-only account) → reject
        if (!user || !user.password) return null

        // bcrypt.compare: timing-safe password comparison
        // NEVER use === for passwords — vulnerable to timing attacks
        const valid = await bcrypt.compare(parsed.data.password, user.password)
        if (!valid) return null

        return { id: user.id, email: user.email, name: user.name }
      },
    }),
  ],

  secret: process.env.AUTH_SECRET,

  session: { strategy: 'jwt' },
  // JWT = stored in cookie, no DB lookup on every request
  // 'database' strategy hits DB every request — avoid on free tier

  pages: {
    signIn: '/login',    // our custom login page
    error: '/login',    // redirect errors to login with ?error= param
  },

  callbacks: {
    async redirect({ url, baseUrl }) {
      // After any sign-in, always land on the generate page
      if (url.startsWith(baseUrl)) return url
      return baseUrl + '/'   // ← the generate page
    },
    // Add user.id to the JWT token
    async jwt({ token, user }) {
      if (user) token.id = user.id
      return token
    },
    // Add user.id to the session object accessible in components
    async session({ session, token }) {
      if (token) session.user.id = token.id as string
      return session
    },
  },
})