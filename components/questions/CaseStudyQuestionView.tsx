'use client'

import React from 'react'
import type { CaseStudyQuestion, CaseStudyAnswer, SubmissionAnswer } from '@/types/data'

export default function CaseStudyQuestionView({
  question,
  answer,
  onChange,
}: {
  question: CaseStudyQuestion
  answer: SubmissionAnswer
  onChange: (ans: SubmissionAnswer) => void
}) {
  const current = answer as CaseStudyAnswer

  return (
    <div className="space-y-3">
      <div className="font-medium">{question.content}</div>
      <div className="border rounded p-2 bg-neutral-50 text-sm">{question.scenario}</div>
      <textarea
        className="w-full border rounded p-2 text-sm"
        rows={8}
        placeholder="Write your response..."
        value={current.response}
        onChange={(e) => onChange({ ...current, response: e.target.value })}
      />
      <div className="text-xs text-neutral-500">Rubric: {question.rubric}</div>
    </div>
  )
}
