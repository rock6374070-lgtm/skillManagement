'use client'

import React from 'react'
import type { MCQQuestion, MCQAnswer, SubmissionAnswer } from '@/types/data'

export default function MCQQuestionView({
  question,
  answer,
  onChange,
}: {
  question: MCQQuestion
  answer: SubmissionAnswer
  onChange: (ans: SubmissionAnswer) => void
}) {
  const current = answer as MCQAnswer

  return (
    <div className="space-y-3">
      <div className="font-medium">{question.content}</div>
      <div className="space-y-2">
        {question.options.map((opt, idx) => (
          <label key={idx} className="flex items-center gap-2 cursor-pointer">
            <input
              type="radio"
              name={`mcq-${question.id}`}
              checked={current.selectedOption === idx}
              onChange={() => onChange({ ...current, selectedOption: idx })}
              aria-checked={current.selectedOption === idx}
            />
            <span>{opt}</span>
          </label>
        ))}
      </div>
      <div className="text-xs text-neutral-500">Rubric: {question.rubric}</div>
    </div>
  )
}
