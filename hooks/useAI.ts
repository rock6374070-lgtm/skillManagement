'use client'

import type { QuestionGenerationParams } from '@/lib/ai/prompts'
import type { Question, SubmissionAnswer } from '@/types/data'

export async function aiGenerateQuestions(
  params: QuestionGenerationParams & { assessmentId: string },
): Promise<{ questions: Question[] }> {
  const res = await fetch('/api/ai/generate-questions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    throw new Error(err.error ?? `Failed to generate questions (${res.status})`)
  }
  return (await res.json()) as { questions: Question[] }
}

export async function aiEvaluateAnswer(input: {
  question: Question
  answer: SubmissionAnswer
}): Promise<{
  score: number
  confidence: number
  feedback: string
  breakdown?: Record<string, number>
  segmentScores?: number[]
  strengths?: string[]
  improvements?: string[]
}> {
  const res = await fetch('/api/ai/evaluate-answer', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    throw new Error(err.error ?? `Failed to evaluate answer (${res.status})`)
  }
  return (await res.json()) as {
    score: number
    confidence: number
    feedback: string
    breakdown?: Record<string, number>
    segmentScores?: number[]
    strengths?: string[]
    improvements?: string[]
  }
}
