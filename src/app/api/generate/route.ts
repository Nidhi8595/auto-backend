import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { generateSchemaFromPrompt } from '@/services/ai.service'

const Body = z.object({
  prompt: z.string()
    .min(10, 'Prompt too short (min 10 chars)')
    .max(500, 'Prompt too long (max 500 chars)')
})

export async function POST(req: NextRequest) {
  try {
    const json          = await req.json()
    const { prompt }    = Body.parse(json)
    const schema        = await generateSchemaFromPrompt(prompt)

    return NextResponse.json({ success: true, data: schema })

  } catch (err) {
    if (err instanceof z.ZodError)
      return NextResponse.json(
        { success: false, error: err.errors[0].message },
        { status: 400 }
      )
    console.error('[generate]', err)
    return NextResponse.json(
      { success: false, error: 'AI generation failed. Check COHERE_API_KEY.' },
      { status: 500 }
    )
  }
}