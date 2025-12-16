'use client'

import React from 'react'
import type { PracticalQuestion, PracticalAnswer, SubmissionAnswer } from '@/types/data'

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

export default function PracticalQuestionView({
  question,
  answer,
  onChange,
}: {
  question: PracticalQuestion
  answer: SubmissionAnswer
  onChange: (ans: SubmissionAnswer) => void
}) {
  const current = answer as PracticalAnswer

  async function onFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    const base64 = await fileToBase64(file)
    onChange({
      ...current,
      fileName: file.name,
      fileContentBase64: base64,
    })
  }

  return (
    <div className="space-y-3">
      <div className="font-medium">{question.content}</div>
      <div className="text-sm text-neutral-700">{question.instructions}</div>
      <input
        type="file"
        accept={question.allowedFileTypes?.join(',') || undefined}
        onChange={onFileSelect}
      />
      {current.fileName && (
        <div className="text-sm">
          Uploaded: <span className="font-medium">{current.fileName}</span>
        </div>
      )}
      <div className="text-xs text-neutral-500">Rubric: {question.rubric}</div>
    </div>
  )
}
