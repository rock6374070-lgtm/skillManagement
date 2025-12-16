'use client'

import React from 'react'
import type { DebuggingQuestion, DebuggingAnswer, SubmissionAnswer, DebugBug } from '@/types/data'

function CodeWithLineNumbers({ code }: { code: string }) {
  const lines = code.split('\n')
  return (
    <pre className="text-xs font-mono bg-neutral-50 border rounded p-2 overflow-auto">
      {lines.map((line, idx) => (
        <div key={idx} className="flex">
          <span className="w-10 text-right pr-2 text-neutral-400">{idx + 1}</span>
          <span className="flex-1">{line}</span>
        </div>
      ))}
    </pre>
  )
}

export default function DebuggingQuestionView({
  question,
  answer,
  onChange,
}: {
  question: DebuggingQuestion
  answer: SubmissionAnswer
  onChange: (ans: SubmissionAnswer) => void
}) {
  const current = answer as DebuggingAnswer

  function addBug(bug: DebugBug) {
    onChange({
      ...current,
      identifiedBugs: [...current.identifiedBugs, bug],
    })
  }

  function addFix(fix: string) {
    onChange({
      ...current,
      fixes: [...current.fixes, fix],
    })
  }

  return (
    <div className="space-y-3">
      <div className="font-medium">{question.content}</div>
      <CodeWithLineNumbers code={question.buggyCode} />
      <div className="grid lg:grid-cols-2 gap-3">
        <div className="border rounded p-2">
          <div className="text-sm font-medium mb-1">Identify Bugs</div>
          <form
            className="space-y-2"
            onSubmit={(e) => {
              e.preventDefault()
              const form = e.target as HTMLFormElement
              const line = Number((form.elements.namedItem('line') as HTMLInputElement).value)
              const description = (form.elements.namedItem('description') as HTMLInputElement).value
              if (!line || !description) return
              addBug({ line, description, fix: '' })
              form.reset()
            }}
          >
            <div className="flex gap-2">
              <input name="line" type="number" className="border rounded px-2 py-1 w-24" placeholder="Line" />
              <input name="description" className="border rounded px-2 py-1 flex-1" placeholder="Description" />
              <button className="px-3 py-1 border rounded">Add</button>
            </div>
          </form>
          <ul className="text-sm mt-2 space-y-1">
            {current.identifiedBugs.map((b, idx) => (
              <li key={idx} className="flex items-center justify-between">
                <span>Line {b.line}: {b.description}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="border rounded p-2">
          <div className="text-sm font-medium mb-1">Propose Fixes</div>
          <form
            className="space-y-2"
            onSubmit={(e) => {
              e.preventDefault()
              const form = e.target as HTMLFormElement
              const fix = (form.elements.namedItem('fix') as HTMLInputElement).value
              if (!fix) return
              addFix(fix)
              form.reset()
            }}
          >
            <div className="flex gap-2">
              <input name="fix" className="border rounded px-2 py-1 flex-1" placeholder="Fix details" />
              <button className="px-3 py-1 border rounded">Add</button>
            </div>
          </form>
          <ul className="text-sm mt-2 space-y-1">
            {current.fixes.map((f, idx) => (
              <li key={idx}>{f}</li>
            ))}
          </ul>
        </div>
      </div>
      <div className="text-xs text-neutral-500">Rubric: {question.rubric}</div>
    </div>
  )
}
