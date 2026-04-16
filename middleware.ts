// // middleware.ts — sits at project root, runs on EVERY request before page renders
// export { auth as default } from '@/auth'

// export const config = {
//   matcher: [
//     // These routes require auth — redirect to /login if not signed in
//     '/dashboard/:path*',
//     '/playground/:path*',
//     // Exclude API routes and static files from auth
//     '/((?!api|_next/static|_next/image|favicon.ico|login).*)',
//   ],
// }

import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl

  const protectedRoutes = [
    '/dashboard',
    '/playground',
  ]

  const isProtected = protectedRoutes.some(route =>
    pathname.startsWith(route)
  )

  if (!isProtected) {
    return NextResponse.next()
  }

  const token =
    req.cookies.get('authjs.session-token')?.value ||
    req.cookies.get('__Secure-authjs.session-token')?.value ||
    req.cookies.get('next-auth.session-token')?.value ||
    req.cookies.get('__Secure-next-auth.session-token')?.value

  if (!token) {
    return NextResponse.redirect(new URL('/login', req.url))
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/dashboard/:path*', '/playground/:path*'],
}