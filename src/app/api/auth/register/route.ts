import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import bcrypt from 'bcryptjs'
import { prisma } from '@/services/prisma'

const Schema = z.object({
  email:    z.string().email(),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  name:     z.string().optional(),
})

export async function POST(req: NextRequest) {
  try {
    const body   = await req.json()
    const parsed = Schema.safeParse(body)
    if (!parsed.success)
      return NextResponse.json({ error: parsed.error.errors[0].message }, { status: 400 })

    const { email, password, name } = parsed.data

    // bcrypt.hash: salts + hashes password. 12 = work factor
    // Higher work factor = slower brute force attacks
    const hashed = await bcrypt.hash(password, 12)

    const user = await prisma.user.create({
      data: { email, password: hashed, name },
    })

    return NextResponse.json({ id: user.id, email: user.email })
  } catch (e: any) {
    if (e.code === 'P2002')
      return NextResponse.json({ error: 'Email already registered' }, { status: 409 })
    return NextResponse.json({ error: 'Registration failed' }, { status: 500 })
  }
}