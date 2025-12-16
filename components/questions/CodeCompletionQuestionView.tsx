'use client'

import React from 'react'
import type { CodeCompletionQuestion, CodeCompletionAnswer, SubmissionAnswer } from '@/types/data'

function renderTemplateWithInputs(template: string, segments: { id: string; code: string }[]) {
  let rendered = template
  segments.forEach((seg, idx) => {
    const marker = `SEGMENT:${idx + 1}`
    rendered = rendered.replace(
      marker,
      `/* ${marker} */\n/* Your code will be used here */`,
    )
  })
  return rendered
}

export default function CodeCompletionQuestionView({
  question,
  answer,
  onChange,
}: {
  question: CodeCompletionQuestion
  answer: SubmissionAnswer
  onChange: (ans: SubmissionAnswer) => void
}) {
  const current = answer as CodeCompletionAnswer

  function updateSegment(segmentId: string, code: string) {
    onChange({
      ...current,
      segmentAnswers: current.segmentAnswers.map((s) => (s.segmentId === segmentId ? { ...s, code } : s)),
    })
  }

  return (
    <div className="space-y-3">
      <div className="font-medium">{question.content}</div>
      <div className="grid lg:grid-cols-2 gap-3">
        <div className="border rounded p-2 bg-neutral-50">
          <pre className="text-xs overflow-auto">
{renderTemplateWithInputs(question.codeTemplate, current.segmentAnswers)}
          </pre>
        </div>
        <div className="space-y-2">
          {question.segments.map((seg, idx) => {
            const ans = current.segmentAnswers.find((s) => s.segmentId === seg.id)
            return (
              <div key={seg.id} className="border rounded p-2">
                <div className="text-sm font-medium mb-1">Segment {idx + 1}</div>
                <textarea
                  className="w-full border rounded p-2 font-mono text-sm"
                  rows={4}
                  placeholder="Write your code..."
                  value={ans?.code ?? ''}
                  onChange={(e) => updateSegment(seg.id, e.target.value)}
                />
                <div className="text-xs text-neutral-500 mt-1">Expected approach: {seg.answer}</div>
              </div>
            )
          })}
        </div>
      </div>
      <div className="text-xs text-neutral-500">Rubric: {question.rubric}</div>
    </div>
  )
}
