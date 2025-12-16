'use client'

import React, { useMemo, useState } from 'react'
import { useStorage } from '@/lib/storage'
import ManualReview from '@/components/views/ManualReview'

type ViewKey = 'overview' | 'reviews' | 'submissions' | 'analytics'

export default function AssessorDashboard({
  initialView,
  onNavigate,
}: {
  initialView: ViewKey
  onNavigate: (view: ViewKey) => void
}) {
  const { data } = useStorage()
  const [selectedSubmissionId, setSelectedSubmissionId] = useState<string | null>(null)
  const pending = useMemo(() => data.submissions.filter((s) => s.status !== 'graded'), [data.submissions])

  const selectedSubmission = useMemo(
    () => data.submissions.find((s) => s.id === selectedSubmissionId) || null,
    [data.submissions, selectedSubmissionId],
  )
  const selectedCandidate = useMemo(
    () => data.candidates.find((c) => c.id === selectedSubmission?.candidateId) || null,
    [data.candidates, selectedSubmission?.candidateId],
  )
  const selectedAssessment = useMemo(
    () => data.assessments.find((a) => a.id === selectedSubmission?.assessmentId) || null,
    [data.assessments, selectedSubmission?.assessmentId],
  )
  const selectedQuestions = useMemo(
    () => data.questions.filter((q) => q.assessmentId === selectedAssessment?.id),
    [data.questions, selectedAssessment?.id],
  )

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-semibold">Assessor • Hiring Overview</h2>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
        <div className="border rounded p-3">
          <div className="text-sm text-neutral-500 mb-1">Pending Reviews</div>
          <div className="font-semibold">{pending.length}</div>
        </div>
        <div className="border rounded p-3">
          <div className="text-sm text-neutral-500 mb-1">Total Submissions</div>
          <div className="font-semibold">{data.submissions.length}</div>
        </div>
        <div className="border rounded p-3">
          <div className="text-sm text-neutral-500 mb-1">Test Management</div>
          <button
            className="px-3 py-1 border rounded bg-purple-600 text-white hover:bg-purple-700"
            onClick={() => onNavigate('tests' as any)}
          >
            Create / Manage Tests
          </button>
        </div>
      </div>
      <section className="border rounded p-3">
        <div className="font-medium mb-2">Review Queue (Hiring)</div>
        <ul className="text-sm space-y-2">
          {pending.map((s) => {
            const candidate = data.candidates.find((c) => c.id === s.candidateId)
            const assessment = data.assessments.find((a) => a.id === s.assessmentId)
            const isSelected = selectedSubmissionId === s.id
            return (
              <li key={s.id} className="flex items-center justify-between">
                <span>
                  {candidate?.name} • {assessment?.title}
                </span>
                <div className="flex items-center gap-2">
                  <span className="text-neutral-500">{s.status.replace('_', ' ')}</span>
                  <button
                    className={`px-3 py-1 border rounded ${isSelected ? 'bg-neutral-900 text-white' : 'hover:bg-neutral-50'}`}
                    onClick={() => setSelectedSubmissionId(s.id)}
                  >
                    {isSelected ? 'Selected' : 'Review'}
                  </button>
                </div>
              </li>
            )
          })}
        </ul>
      </section>

      {selectedSubmission && selectedCandidate && selectedAssessment && selectedQuestions.length > 0 && (
        <section className="border rounded p-3">
          <ManualReview
            submission={selectedSubmission}
            candidate={selectedCandidate}
            assessment={selectedAssessment}
            questions={selectedQuestions}
            onClose={() => setSelectedSubmissionId(null)}
          />
        </section>
      )}
    </div>
  )
}
