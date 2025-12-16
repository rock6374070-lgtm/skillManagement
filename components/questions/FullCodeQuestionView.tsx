'use client'

import React from 'react'
import type { FullCodeQuestion, FullCodeAnswer, SubmissionAnswer } from '@/types/data'

export default function FullCodeQuestionView({
  question,
  answer,
  onChange,
}: {
  question: FullCodeQuestion
  answer: SubmissionAnswer
  onChange: (ans: SubmissionAnswer) => void
}) {
  const current = answer as FullCodeAnswer

  return (
    <div className="space-y-3">
      <div className="font-medium">{question.content}</div>
      <div className="text-sm text-neutral-700">{question.prompt}</div>
      <textarea
        className="w-full border rounded p-2 font-mono text-sm"
        rows={10}
        placeholder="Write your solution..."
        value={current.code}
        onChange={(e) => onChange({ ...current, code: e.target.value })}
      />
      {question.testCases && question.testCases.length > 0 && (
        <div className="border rounded p-2">
          <div className="text-sm font-medium mb-1">Test Cases (expected output)</div>
          <ul className="text-xs space-y-1">
            {question.testCases.map((tc, idx) => (
              <li key={idx}>
                <span className="text-neutral-600">Input:</span> {tc.input} •{' '}
                <span className="text-neutral-600">Expected:</span> {tc.expectedOutput}
              </li>
            ))}
          </ul>
        </div>
      )}
      <div className="text-xs text-neutral-500">Rubric: {question.rubric}</div>
    </div>
  )
}
