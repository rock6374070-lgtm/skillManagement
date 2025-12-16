import { NextResponse } from 'next/server'
import { generateQuestionsWithGemini } from '@/lib/ai/gemini'
import type { QuestionGenerationParams } from '@/lib/ai/prompts'
import type { Question } from '@/types/data'

export const runtime = 'nodejs'
export const dynamic = 'force-static'

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as (QuestionGenerationParams & { assessmentId: string })
    if (!body || !body.assessmentId) {
      return NextResponse.json({ error: 'Invalid request body' }, { status: 400 })
    }
    const result = await generateQuestionsWithGemini(body)
    return NextResponse.json<{ questions: Question[] }>(result, { status: 200 })
  } catch (err: any) {
    return NextResponse.json({ error: String(err?.message ?? err) }, { status: 500 })
  }
}
