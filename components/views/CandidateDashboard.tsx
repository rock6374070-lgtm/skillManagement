'use client'

import React, { useMemo } from 'react'
import { useStorage } from '@/lib/storage'

export default function CandidateDashboard({
  onNavigate,
}: {
  onNavigate: (view: 'overview' | 'take-assessment' | 'analytics') => void
}) {
  const { data } = useStorage()
  // Demo candidate: pick the first one
  const candidate = data.candidates[0]
  const mySubmissions = useMemo(
    () => data.submissions.filter((s) => s.candidateId === candidate?.id),
    [candidate?.id, data.submissions],
  )

  const assigned = mySubmissions.map((s) => ({
    submission: s,
    assessment: data.assessments.find((a) => a.id === s.assessmentId),
  }))

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-semibold">My Hiring Assessments</h2>
      <section className="border rounded p-3">
        <div className="font-medium mb-2">Assigned</div>
        <ul className="space-y-3">
          {assigned.map(({ submission, assessment }) => (
            <li key={submission.id} className="border rounded p-3">
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-medium">{assessment?.title}</div>
                  <div className="text-sm text-neutral-600">
                    Difficulty: {assessment?.config.difficulty} • Time limit: {assessment?.config.timeLimit}m
                  </div>
                </div>
                <div className="text-sm">
                  Status:{' '}
                  <span className="px-2 py-1 rounded border">
                    {submission.status.replace('_', ' ')}
                  </span>
                </div>
              </div>
              <div className="mt-3">
                <button
                  className="px-3 py-1 border rounded bg-purple-600 text-white hover:bg-purple-700"
                  onClick={() => onNavigate('take-assessment')}
                >
                  Continue
                </button>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="border rounded p-3">
        <div className="font-medium mb-2">Completed</div>
        <ul className="space-y-2">
          {mySubmissions
            .filter((s) => s.status === 'graded')
            .map((s) => {
              const a = data.assessments.find((x) => x.id === s.assessmentId)
              return (
                <li key={s.id} className="flex items-center justify-between border rounded p-2">
                  <div className="text-sm">
                    <div className="font-medium">{a?.title}</div>
                    <div className="text-neutral-600">
                      Score: <span className="font-semibold">{Math.round(s.totalScore ?? 0)}%</span>
                    </div>
                  </div>
                  <button
                    className="px-3 py-1 border rounded hover:bg-purple-50"
                    onClick={() => onNavigate('analytics')}
                  >
                    View Result
                  </button>
                </li>
              )
            })}
        </ul>
      </section>
    </div>
  )
}
