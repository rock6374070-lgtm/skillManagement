'use client'

import React, { useMemo, useState } from 'react'
import type { Assessment, Candidate, Question, Review, Submission } from '@/types/data'
import { useStorage } from '@/lib/storage'
import { aiEvaluateAnswer } from '@/hooks/useAI'

function uuid(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
    const r = (crypto.getRandomValues(new Uint8Array(1))[0] % 16) | 0
    const v = c === 'x' ? r : (r & 0x3) | 0x8
    return v.toString(16)
  })
}

type Props = {
  submission: Submission
  candidate: Candidate
  assessment: Assessment
  questions: Question[]
  onClose: () => void
}

export default function ManualReview({ submission, candidate, assessment, questions, onClose }: Props) {
  const { data, setReviews, upsertSubmission, currentUser } = useStorage()
  const [selectedIndex, setSelectedIndex] = useState(0)
  const [loadingEval, setLoadingEval] = useState(false)
  const [aiMap, setAiMap] = useState<Record<string, Review['aiReview']>>({})
  const [manualScore, setManualScore] = useState<number | ''>('')
  const [manualFeedback, setManualFeedback] = useState<string>('')

  const currentQuestion = questions[selectedIndex]
  const currentAnswer = submission.answers[selectedIndex]

  const existingReview = useMemo<Review | undefined>(
    () => data.reviews.find((r) => r.submissionId === submission.id),
    [data.reviews, submission.id],
  )

  async function evaluateAI() {
    if (!currentQuestion || !currentAnswer) return
    setLoadingEval(true)
    try {
      const res = await aiEvaluateAnswer({ question: currentQuestion, answer: currentAnswer })
      const aiReview: Review['aiReview'] = {
        score: res.score,
        confidence: res.confidence,
        feedback: res.feedback,
        breakdown: res.breakdown,
      }
      setAiMap((prev) => ({ ...prev, [currentQuestion.id]: aiReview }))
    } catch (err) {
      console.error(err)
      alert('Failed to fetch AI evaluation')
    } finally {
      setLoadingEval(false)
    }
  }

  function acceptAISuggestion() {
    const ai = aiMap[currentQuestion.id]
    if (!ai) {
      alert('No AI evaluation available for this question.')
      return
    }
    setManualScore(ai.score)
    setManualFeedback(ai.feedback)
  }

  function saveReview() {
    const reviewerId = currentUser?.id ?? 'manual-reviewer'
    const aiReview = aiMap[currentQuestion.id]
    const finalScore =
      typeof manualScore === 'number'
        ? manualScore
        : aiReview?.score ?? 0

    const newReview: Review = {
      id: existingReview?.id ?? uuid(),
      submissionId: submission.id,
      reviewerId,
      aiReview,
      manualReview: {
        score: typeof manualScore === 'number' ? manualScore : undefined,
        feedback: manualFeedback || undefined,
        override: typeof manualScore === 'number' ? true : undefined,
      },
      finalScore,
    }

    const next = [...data.reviews.filter((r) => r.id !== newReview.id), newReview]
    setReviews(next)

    // If this is last question, mark submission graded
    const isLast = selectedIndex === questions.length - 1
    if (isLast) {
      upsertSubmission({
        ...submission,
        status: 'graded',
        totalScore: finalScore,
      })
    }

    alert('Review saved')
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <div className="font-semibold">Manual Review</div>
          <div className="text-sm text-neutral-600">
            Candidate: {candidate.name} • Assessment: {assessment.title}
          </div>
        </div>
        <button className="px-3 py-1 border rounded" onClick={onClose}>Close</button>
      </div>

      <div className="grid lg:grid-cols-3 gap-3">
        <div className="lg:col-span-1 border rounded p-2">
          <div className="font-medium mb-2">Questions</div>
          <ul className="space-y-1">
            {questions.map((q, idx) => {
              const isActive = idx === selectedIndex
              return (
                <li key={q.id} className="flex items-center justify-between">
                  <button
                    className={`text-left w-full px-2 py-1 rounded text-sm ${isActive ? 'bg-purple-600 text-white' : 'hover:bg-purple-50'}`}
                    onClick={() => setSelectedIndex(idx)}
                  >
                    {idx + 1}. {q.type}
                  </button>
                </li>
              )
            })}
          </ul>
        </div>

        <div className="lg:col-span-1 border rounded p-2">
          <div className="font-medium mb-2">Question</div>
          <div className="text-sm">{currentQuestion.content}</div>
          {currentQuestion.type === 'FullCode' && (
            <div className="text-xs text-neutral-600 mt-2">Prompt: {(currentQuestion as any).prompt}</div>
          )}
          {currentQuestion.rubric && (
            <div className="text-xs text-neutral-500 mt-1">Rubric: {currentQuestion.rubric}</div>
          )}
          <div className="font-medium mt-3 mb-2">Candidate Answer</div>
          <div className="text-sm">
            {currentAnswer.type === 'MCQ' && (
              <div>Selected Option: {(currentAnswer as any).selectedOption ?? '—'}</div>
            )}
            {currentAnswer.type === 'MCA' && (
              <div>Selected Options: {((currentAnswer as any).selectedOptions ?? []).join(', ') || '—'}</div>
            )}
            {currentAnswer.type === 'CodeCompletion' && (
              <ul className="list-disc ml-5">
                {((currentAnswer as any).segmentAnswers ?? []).map((s: any) => (
                  <li key={s.segmentId}>
                    Segment {s.segmentId}: <span className="font-mono">{s.code || '—'}</span>
                  </li>
                ))}
              </ul>
            )}
            {currentAnswer.type === 'Debugging' && (
              <>
                <div className="font-medium">Identified Bugs</div>
                <ul className="list-disc ml-5">
                  {((currentAnswer as any).identifiedBugs ?? []).map((b: any, i: number) => (
                    <li key={i}>Line {b.line}: {b.description}</li>
                  ))}
                </ul>
                <div className="font-medium mt-2">Fixes</div>
                <ul className="list-disc ml-5">
                  {((currentAnswer as any).fixes ?? []).map((f: string, i: number) => (
                    <li key={i}>{f}</li>
                  ))}
                </ul>
              </>
            )}
            {currentAnswer.type === 'FullCode' && (
              <pre className="text-xs font-mono bg-neutral-50 border rounded p-2 overflow-auto">{(currentAnswer as any).code || '—'}</pre>
            )}
            {currentAnswer.type === 'CaseStudy' && (
              <div className="whitespace-pre-wrap">{(currentAnswer as any).response || '—'}</div>
            )}
            {currentAnswer.type === 'Practical' && (
              <div>Uploaded: {(currentAnswer as any).fileName || '—'}</div>
            )}
          </div>
        </div>

        <div className="lg:col-span-1 border rounded p-2">
          <div className="flex items-center justify-between mb-2">
            <div className="font-medium">AI Evaluation</div>
            <button
              className="px-3 py-1 border rounded bg-purple-600 text-white hover:bg-purple-700 disabled:opacity-50"
              onClick={evaluateAI}
              disabled={loadingEval}
            >
              {loadingEval ? 'Evaluating...' : 'Get AI Evaluation'}
            </button>
          </div>
          {aiMap[currentQuestion.id] ? (
            <div className="text-sm space-y-1">
              <div>Score: <span className="font-semibold">{aiMap[currentQuestion.id]?.score}</span></div>
              <div>Confidence: {Math.round((aiMap[currentQuestion.id]?.confidence ?? 0) * 100) / 100}</div>
              <div className="text-neutral-700">Feedback:</div>
              <div className="text-xs text-neutral-600">{aiMap[currentQuestion.id]?.feedback}</div>
              <button
                className="mt-2 px-3 py-1 border rounded hover:bg-purple-50"
                onClick={acceptAISuggestion}
              >
                Accept AI Suggestion
              </button>
            </div>
          ) : (
            <div className="text-sm text-neutral-500">No AI evaluation yet.</div>
          )}

          <div className="mt-4">
            <div className="font-medium mb-1">Manual Override</div>
            <div className="flex items-center gap-2 mb-2">
              <input
                type="number"
                className="w-24 border rounded px-2 py-1"
                placeholder="Score"
                value={manualScore}
                onChange={(e) => {
                  const v = e.target.value
                  setManualScore(v === '' ? '' : Number(v))
                }}
              />
              <button className="px-3 py-1 border rounded hover:bg-neutral-50" onClick={saveReview}>
                Save Review
              </button>
            </div>
            <textarea
              className="w-full border rounded p-2 text-sm"
              rows={4}
              placeholder="Manual feedback..."
              value={manualFeedback}
              onChange={(e) => setManualFeedback(e.target.value)}
            />
          </div>
        </div>
      </div>
    </div>
  )
}
