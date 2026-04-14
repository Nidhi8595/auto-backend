// middleware.ts — sits at project root, runs on EVERY request before page renders
export { auth as default } from '@/auth'

export const config = {
  matcher: [
    // These routes require auth — redirect to /login if not signed in
    '/dashboard/:path*',
    '/playground/:path*',
    // Exclude API routes and static files from auth
    '/((?!api|_next/static|_next/image|favicon.ico|login).*)',
  ],
}