'use client'

import React, { useEffect, useMemo, useState } from 'react'
import { useStorage } from '@/lib/storage'
import type { Question, Submission, SubmissionAnswer } from '@/types/data'
import { gradeSubmission } from '@/hooks/useGrading'
import MCQQuestionView from '@/components/questions/MCQQuestionView'
import MCAQuestionView from '@/components/questions/MCAQuestionView'
import CodeCompletionQuestionView from '@/components/questions/CodeCompletionQuestionView'
import DebuggingQuestionView from '@/components/questions/DebuggingQuestionView'
import FullCodeQuestionView from '@/components/questions/FullCodeQuestionView'
import CaseStudyQuestionView from '@/components/questions/CaseStudyQuestionView'
import PracticalQuestionView from '@/components/questions/PracticalQuestionView'

export default function AssessmentTaking({
  onNavigate,
}: {
  onNavigate: (view: 'overview' | 'analytics') => void
}) {
  const { data, upsertSubmission } = useStorage()
  const candidate = data.candidates[0]
  const submission = useMemo<Submission | undefined>(
    () => data.submissions.find((s) => s.candidateId === candidate?.id),
    [candidate?.id, data.submissions],
  )
  const assessment = useMemo(
    () => data.assessments.find((a) => a.id === submission?.assessmentId),
    [data.assessments, submission?.assessmentId],
  )
  const questions = useMemo<Question[]>(
    () => data.questions.filter((q) => q.assessmentId === assessment?.id),
    [assessment?.id, data.questions],
  )

  const [currentIdx, setCurrentIdx] = useState(0)
  const [timeLeft, setTimeLeft] = useState<number>(assessment?.config.timeLimit ?? 0)

  useEffect(() => {
    setTimeLeft(assessment?.config.timeLimit ?? 0)
  }, [assessment?.config.timeLimit])

  useEffect(() => {
    // Simple timer (minutes)
    const interval = setInterval(() => {
      setTimeLeft((t) => (t > 0 ? t - 1 : 0))
    }, 60_000)
    return () => clearInterval(interval)
  }, [])

  if (!submission || !assessment) {
    return <div>Loading assessment...</div>
  }

  const answer = submission.answers[currentIdx]
  const q = questions[currentIdx]

  function updateAnswer(updated: SubmissionAnswer) {
    const next: Submission = {
      ...submission,
      answers: submission.answers.map((a, idx) => (idx === currentIdx ? updated : a)),
    }
    upsertSubmission(next)
  }

  function submitAssessment() {
    const next: Submission = {
      ...submission,
      status: 'submitted',
      submittedAt: new Date().toISOString(),
    }
    upsertSubmission(next)
    // Auto-grade then navigate to results
    const qs = questions
    const a = assessment
    gradeSubmission({ submission: next, questions: qs, assessment: a })
      .then((graded) => {
        upsertSubmission({
          ...next,
          status: 'graded',
          totalScore: graded.totalScore,
          scoreByType: graded.scoreByType,
        })
        alert(`Test graded. Total score: ${Math.round(graded.totalScore)}%`)
        onNavigate('analytics')
      })
      .catch((err) => {
        console.error(err)
        alert('Failed to auto-grade. Submission saved as submitted.')
        onNavigate('overview')
      })
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <div className="font-semibold">{assessment.title}</div>
          <div className="text-sm text-neutral-600">Question {currentIdx + 1} / {questions.length}</div>
        </div>
        <div className="text-sm">
          Time left:{' '}
          <span className={`px-2 py-1 rounded border ${timeLeft <= 5 ? 'bg-red-50 border-red-200' : ''}`}>
            {timeLeft}m
          </span>
        </div>
      </div>

      <div className="border rounded p-3">
        {q.type === 'MCQ' && (
          <MCQQuestionView question={q} answer={answer} onChange={updateAnswer} />
        )}
        {q.type === 'MCA' && (
          <MCAQuestionView question={q} answer={answer} onChange={updateAnswer} />
        )}
        {q.type === 'CodeCompletion' && (
          <CodeCompletionQuestionView question={q} answer={answer} onChange={updateAnswer} />
        )}
        {q.type === 'Debugging' && (
          <DebuggingQuestionView question={q} answer={answer} onChange={updateAnswer} />
        )}
        {q.type === 'FullCode' && (
          <FullCodeQuestionView question={q} answer={answer} onChange={updateAnswer} />
        )}
        {q.type === 'CaseStudy' && (
          <CaseStudyQuestionView question={q} answer={answer} onChange={updateAnswer} />
        )}
        {q.type === 'Practical' && (
          <PracticalQuestionView question={q} answer={answer} onChange={updateAnswer} />
        )}
      </div>

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <button
            className="px-3 py-1 border rounded disabled:opacity-50"
            disabled={currentIdx === 0}
            onClick={() => setCurrentIdx((i) => i - 1)}
          >
            Previous
          </button>
          <button
            className="px-3 py-1 border rounded disabled:opacity-50"
            disabled={currentIdx === questions.length - 1}
            onClick={() => setCurrentIdx((i) => i + 1)}
          >
            Next
          </button>
        </div>
        <div className="flex items-center gap-2">
          <button className="px-3 py-1 border rounded" onClick={() => onNavigate('overview')}>
            Review
          </button>
          <button
            className="px-3 py-1 border rounded bg-purple-600 text-white hover:bg-purple-700"
            onClick={submitAssessment}
          >
            Submit
          </button>
        </div>
      </div>

      <div className="border rounded p-3">
        <div className="font-medium mb-2">Progress</div>
        <div className="grid grid-cols-5 sm:grid-cols-10 gap-2">
          {submission.answers.map((a, idx) => {
            const completed =
              (a.type === 'MCQ' && (a as any).selectedOption !== null) ||
              (a.type === 'MCA' && (a as any).selectedOptions?.length > 0) ||
              (a.type === 'CodeCompletion' &&
                (a as any).segmentAnswers?.some((s: any) => s.code && s.code.length > 0)) ||
              (a.type === 'Debugging' &&
                ((a as any).identifiedBugs?.length > 0 || (a as any).fixes?.length > 0)) ||
              (a.type === 'FullCode' && (a as any).code?.length > 0) ||
              (a.type === 'CaseStudy' && (a as any).response?.length > 0) ||
              (a.type === 'Practical' && (a as any).fileName)

            return (
              <button
                key={idx}
                className={`px-2 py-1 text-xs rounded border ${
                  idx === currentIdx ? 'bg-purple-600 text-white' : completed ? 'bg-green-50' : ''
                }`}
                onClick={() => setCurrentIdx(idx)}
              >
                {idx + 1}
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
