import type { Metadata } from 'next'
import { Geist, Geist_Mono } from 'next/font/google'
import './globals.css'
import { Navbar } from '@/components/ui/Navbar'
import { Toaster } from 'sonner'
import { SessionProvider } from "next-auth/react";

// next/font downloads fonts at BUILD TIME → zero layout shift, self-hosted
const geist = Geist({
  subsets: ['latin'],
  variable: '--font-geist-sans',
})
const geistMono = Geist_Mono({
  subsets: ['latin'],
  variable: '--font-geist-mono',
})

export const metadata: Metadata = {
  title: 'AutoBackend — AI Backend Generator',
  description: 'Generate GraphQL schemas, Prisma models & CRUD APIs from natural language',
}

// RootLayout is a SERVER component — no "use client" needed here
export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className="dark">
      <body className={`${geist.variable} ${geistMono.variable}min-h-screen bg-[#080810] text-white antialiased`}>
        <SessionProvider>
        {/* Navbar is always visible across all pages */}
        <Navbar />
        <Toaster position="bottom-right" theme="dark" />
        {/* Main content area with top padding for navbar height */}
        <main className="pt-16">
          {children}
        </main>
        </SessionProvider>
      </body>
    </html>
  )
}