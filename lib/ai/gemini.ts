import { buildAnswerEvaluationPrompt, buildQuestionGenerationPrompt, type AnswerEvaluationParams, type QuestionGenerationParams } from './prompts'
import type { NextRequest } from 'next/server'
import type { Question, SubmissionAnswer } from '@/types/data'

function uuid(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
    const r = (crypto.getRandomValues(new Uint8Array(1))[0] % 16) | 0
    const v = c === 'x' ? r : (r & 0x3) | 0x8
    return v.toString(16)
  })
}

function parseJsonFromText(text: string): any {
  try {
    // Direct JSON
    return JSON.parse(text)
  } catch {
    // Try to extract JSON block
    const match = text.match(/\{[\s\S]*\}$/)
    if (match) {
      return JSON.parse(match[0])
    }
    throw new Error('Failed to parse JSON from Gemini response')
  }
}

async function callGemini(prompt: string): Promise<any | null> {
  const apiKey = process.env.GEMINI_API_KEY
  if (!apiKey) {
    // No key configured; skip remote call
    return null
  }
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-pro-latest:generateContent?key=${apiKey}`

  const fetchWithTimeout = async (resource: string, options: RequestInit & { timeout?: number }) => {
    const { timeout = 10000, ...opts } = options
    const controller = new AbortController()
    const id = setTimeout(() => controller.abort(), timeout)
    try {
      const response = await fetch(resource, { ...opts, signal: controller.signal })
      clearTimeout(id)
      return response
    } catch (e) {
      clearTimeout(id)
      throw e
    }
  }

  // retry up to 2 times on transient network errors
  let lastError: any = null
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const res = await fetchWithTimeout(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [
            {
              role: 'user',
              parts: [{ text: prompt }],
            },
          ],
        }),
        timeout: 12000,
      })
      if (!res.ok) {
        const text = await res.text().catch(() => '')
        lastError = new Error(`Gemini error: ${res.status} ${res.statusText} - ${text}`)
        continue
      }
      const data = (await res.json()) as {
        candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>
      }
      const text =
        data.candidates?.[0]?.content?.parts?.[0]?.text ??
        (data as any).candidates?.[0]?.content?.parts?.map((p: any) => p.text).join('\n') ??
        ''
      if (!text) {
        lastError = new Error('Empty response from Gemini')
        continue
      }
      return parseJsonFromText(text)
    } catch (err) {
      lastError = err
      // ECONNRESET or Abort; backoff and retry
      await new Promise((r) => setTimeout(r, 500 * (attempt + 1)))
    }
  }
  console.error('Gemini call failed:', lastError)
  return null
}

export async function generateQuestionsWithGemini(params: QuestionGenerationParams & { assessmentId: string }): Promise<{ questions: Question[] }> {
  const prompt = buildQuestionGenerationPrompt(params)
  const json = await callGemini(prompt)
  if (!json) {
    // Fallback local generation to prevent app errors on network issues
    const fallback: Question[] = []
    const mkId = () => uuid()
    const skills = params.skillAreas.join(', ')
    switch (params.questionType) {
      case 'MCQ': {
        for (let i = 0; i < params.count; i++) {
          fallback.push({
            id: mkId(),
            assessmentId: params.assessmentId,
            type: 'MCQ',
            content: `(${params.difficulty}) Which concept is most relevant to ${skills}?`,
            options: ['Option A', 'Option B', 'Option C', 'Option D'],
            correctAnswer: 0,
            rubric: 'Choose the single best answer.',
            aiGenerated: false,
          } as Question)
        }
        break
      }
      case 'MCA': {
        for (let i = 0; i < params.count; i++) {
          fallback.push({
            id: mkId(),
            assessmentId: params.assessmentId,
            type: 'MCA',
            content: `(${params.difficulty}) Select all that apply regarding ${skills}.`,
            options: ['Choice 1', 'Choice 2', 'Choice 3', 'Choice 4', 'Choice 5'],
            correctAnswers: [0, 2],
            partialScoringEnabled: true,
            rubric: 'Partial scoring applies.',
            aiGenerated: false,
          } as Question)
        }
        break
      }
      case 'CodeCompletion': {
        for (let i = 0; i < params.count; i++) {
          fallback.push({
            id: mkId(),
            assessmentId: params.assessmentId,
            type: 'CodeCompletion',
            content: `Fill in missing code segments related to ${skills}.`,
            codeTemplate: `function example() {\n  // SEGMENT:1\n  // SEGMENT:2\n}\n`,
            segments: [
              { id: '1', answer: '// TODO 1', points: 2 },
              { id: '2', answer: '// TODO 2', points: 3 },
            ],
            rubric: 'Score per segment.',
            aiGenerated: false,
          } as Question)
        }
        break
      }
      case 'Debugging': {
        for (let i = 0; i < params.count; i++) {
          fallback.push({
            id: mkId(),
            assessmentId: params.assessmentId,
            type: 'Debugging',
            content: `Identify bugs relevant to ${skills}.`,
            buggyCode: `const x = 1;\nif (x = 2) { console.log('bug'); }`,
            bugs: [
              { line: 2, description: 'Assignment in condition', fix: 'Use === instead of =' },
            ],
            rubric: 'Score bug identification and fixes.',
            aiGenerated: false,
          } as Question)
        }
        break
      }
      case 'FullCode': {
        for (let i = 0; i < params.count; i++) {
          fallback.push({
            id: mkId(),
            assessmentId: params.assessmentId,
            type: 'FullCode',
            content: `Implement a utility related to ${skills}.`,
            prompt: 'Write a function that formats input strings.',
            testCases: [{ input: 'hello', expectedOutput: 'HELLO' }],
            rubric: 'Correctness and code quality.',
            aiGenerated: false,
          } as Question)
        }
        break
      }
      case 'CaseStudy': {
        for (let i = 0; i < params.count; i++) {
          fallback.push({
            id: mkId(),
            assessmentId: params.assessmentId,
            type: 'CaseStudy',
            content: `Analyze a scenario related to ${skills}.`,
            scenario: 'You are designing a system; discuss trade-offs.',
            rubric: 'Assess clarity and depth.',
            aiGenerated: false,
          } as Question)
        }
        break
      }
      case 'Practical': {
        for (let i = 0; i < params.count; i++) {
          fallback.push({
            id: mkId(),
            assessmentId: params.assessmentId,
            type: 'Practical',
            content: `Hands-on task for ${skills}.`,
            instructions: 'Upload a single file demonstrating the task.',
            allowedFileTypes: ['application/zip'],
            rubric: 'Completeness and adherence.',
            aiGenerated: false,
          } as Question)
        }
        break
      }
      default:
        break
    }
    return { questions: fallback }
  }
  const out: Question[] = []

  const arr = Array.isArray(json.questions) ? json.questions : []
  for (const q of arr) {
    const base = {
      id: uuid(),
      assessmentId: params.assessmentId,
      type: q.type as Question['type'],
      content: q.content as string,
      rubric: q.rubric as string,
      aiGenerated: true,
      tags: (q.tags as string[]) ?? [],
    }
    switch (q.type) {
      case 'MCQ':
        out.push({
          ...base,
          type: 'MCQ',
          options: q.options as string[],
          correctAnswer: Number(q.correctAnswer),
        })
        break
      case 'MCA':
        out.push({
          ...base,
          type: 'MCA',
          options: q.options as string[],
          correctAnswers: (q.correctAnswers as number[]) ?? [],
          partialScoringEnabled: true,
        })
        break
      case 'CodeCompletion':
        out.push({
          ...base,
          type: 'CodeCompletion',
          codeTemplate: String(q.codeTemplate),
          segments: (q.segments as Array<{ id: string; answer: string; points: number }>) ?? [],
        })
        break
      case 'Debugging':
        out.push({
          ...base,
          type: 'Debugging',
          buggyCode: String(q.buggyCode),
          bugs: (q.bugs as Array<{ line: number; description: string; fix: string }>) ?? [],
        })
        break
      case 'FullCode':
        out.push({
          ...base,
          type: 'FullCode',
          prompt: String(q.prompt),
          testCases: (q.testCases as Array<{ input: string; expectedOutput: string }>) ?? [],
        })
        break
      case 'CaseStudy':
        out.push({
          ...base,
          type: 'CaseStudy',
          scenario: String(q.scenario),
        })
        break
      case 'Practical':
        out.push({
          ...base,
          type: 'Practical',
          instructions: String(q.instructions),
          allowedFileTypes: (q.allowedFileTypes as string[]) ?? [],
        })
        break
      default:
        break
    }
  }

  return { questions: out }
}

function scoreMCA(selected: number[], correct: number[]): number {
  const setSel = new Set(selected)
  const setCor = new Set(correct)
  let correctSelections = 0
  let incorrectSelections = 0
  setSel.forEach((i) => {
    if (setCor.has(i)) correctSelections++
    else incorrectSelections++
  })
  const totalCorrect = setCor.size
  const raw = (correctSelections - incorrectSelections) / (totalCorrect || 1)
  const pct = Math.max(0, Math.min(1, raw))
  return Math.round(pct * 100)
}

export async function evaluateAnswerWithGemini(input: {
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
  const { question, answer } = input

  // Objective scoring shortcuts
  if (question.type === 'MCQ') {
    const sel = (answer as any).selectedOption
    const score = sel === (question as any).correctAnswer ? 100 : 0
    return {
      score,
      confidence: 0.95,
      feedback: score === 100 ? 'Correct selection.' : 'Incorrect selection.',
    }
  }
  if (question.type === 'MCA') {
    const selected = ((answer as any).selectedOptions as number[]) ?? []
    const correct = (question as any).correctAnswers as number[]
    const score = scoreMCA(selected, correct)
    return {
      score,
      confidence: 0.9,
      feedback: `Partial scoring applied. Selected ${selected.length}, correct set size ${correct.length}.`,
      breakdown: { partialScore: score },
    }
  }

  // Build evaluation prompt for subjective/code questions
  const evalParams: AnswerEvaluationParams = {
    questionType: question.type,
    question: question.content,
    rubric: question.rubric ?? '',
    candidateAnswer: answer,
  }

  const prompt = buildAnswerEvaluationPrompt(evalParams)
  const json = await callGemini(prompt)

  if (!json) {
    // Fallback evaluation to avoid breaking flow on network errors
    switch (question.type) {
      case 'CodeCompletion': {
        const segs = (input.answer as any).segmentAnswers ?? []
        const filled = segs.filter((s: any) => (s.code || '').trim().length > 0).length
        const total = segs.length || 1
        const score = Math.round((filled / total) * 100)
        return {
          score,
          confidence: 0.3,
          feedback: `Provisional score based on segments filled: ${filled}/${total}. AI service unavailable.`,
          segmentScores: segs.map((s: any) => ((s.code || '').trim().length > 0 ? Math.round(100 / total) : 0)),
          improvements: ['Provide complete code for all segments'],
          strengths: filled > 0 ? ['Attempted segments'] : [],
        }
      }
      case 'Debugging': {
        const identified = ((input.answer as any).identifiedBugs ?? []).length
        const total = ((question as any).bugs ?? []).length || 1
        const fixes = ((input.answer as any).fixes ?? []).length
        const foundScore = (identified / total) * 50
        const fixScore = Math.min(fixes, total) / total * 50
        const score = Math.round(foundScore + fixScore)
        return {
          score,
          confidence: 0.3,
          feedback: `Provisional debugging score. Identified: ${identified}/${total}, fixes proposed: ${fixes}. AI service unavailable.`,
          breakdown: { found: Math.round(foundScore), fixes: Math.round(fixScore) },
          improvements: ['List specific lines and precise fixes'],
          strengths: identified > 0 ? ['Spotted some issues'] : [],
        }
      }
      case 'FullCode':
      case 'CaseStudy':
      case 'Practical': {
        return {
          score: 60,
          confidence: 0.25,
          feedback: 'Provisional evaluation. AI service unavailable; manual review recommended.',
          improvements: ['Refine solution and address edge cases'],
          strengths: [],
        }
      }
      default:
        return {
          score: 50,
          confidence: 0.25,
          feedback: 'Provisional evaluation. AI service unavailable.',
        }
    }
  }

  return {
    score: Number(json.score ?? 0),
    confidence: Number(json.confidence ?? 0),
    feedback: String(json.feedback ?? ''),
    breakdown: (json.breakdown as Record<string, number>) ?? undefined,
    segmentScores: (json.segmentScores as number[]) ?? undefined,
    strengths: (json.strengths as string[]) ?? undefined,
    improvements: (json.improvements as string[]) ?? undefined,
  }
}
