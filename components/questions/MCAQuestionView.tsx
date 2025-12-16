'use client'

import React from 'react'
import type { MCAQuestion, MCAAnswer, SubmissionAnswer } from '@/types/data'

export default function MCAQuestionView({
  question,
  answer,
  onChange,
}: {
  question: MCAQuestion
  answer: SubmissionAnswer
  onChange: (ans: SubmissionAnswer) => void
}) {
  const current = answer as MCAAnswer

  function toggle(idx: number) {
    const selected = new Set(current.selectedOptions)
    if (selected.has(idx)) selected.delete(idx)
    else selected.add(idx)
    onChange({ ...current, selectedOptions: Array.from(selected.values()).sort() })
  }

  return (
    <div className="space-y-3">
      <div className="font-medium">{question.content}</div>
      <div className="space-y-2">
        {question.options.map((opt, idx) => (
          <label key={idx} className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={current.selectedOptions.includes(idx)}
              onChange={() => toggle(idx)}
              aria-checked={current.selectedOptions.includes(idx)}
            />
            <span>{opt}</span>
          </label>
        ))}
      </div>
      <div className="text-xs text-neutral-500">Rubric: {question.rubric}</div>
    </div>
  )
}
