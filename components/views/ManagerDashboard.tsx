'use client'

import React from 'react'
import { useStorage } from '@/lib/storage'

type ViewKey = 'overview' | 'departments' | 'candidates' | 'assessments' | 'analytics'

export default function ManagerDashboard({
  initialView,
  onNavigate,
}: {
  initialView: ViewKey
  onNavigate: (view: ViewKey) => void
}) {
  const { data } = useStorage()
  const dept = data.departments[0]
  const deptRoles = data.roles.filter((r) => r.departmentId === dept?.id)
  const deptCandidates = data.candidates.filter((c) => c.departmentId === dept?.id)
  const deptAssessments = data.assessments.filter((a) => a.departmentId === dept?.id)

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-semibold">Manager • Hiring Overview</h2>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
        <div className="border rounded p-3">
          <div className="text-sm text-neutral-500 mb-1">Department</div>
          <div className="font-semibold">{dept?.name ?? '—'}</div>
        </div>
        <div className="border rounded p-3">
          <div className="text-sm text-neutral-500 mb-1">Roles</div>
          <div className="font-semibold">{deptRoles.length}</div>
        </div>
        <div className="border rounded p-3">
          <div className="text-sm text-neutral-500 mb-1">Candidates</div>
          <div className="font-semibold">{deptCandidates.length}</div>
        </div>
        <div className="border rounded p-3">
          <div className="text-sm text-neutral-500 mb-1">Assessments</div>
          <div className="font-semibold">{deptAssessments.length}</div>
        </div>
      </div>
      <section className="border rounded p-3">
        <div className="font-medium mb-2">Upcoming Hiring Assessments</div>
        <ul className="text-sm space-y-2">
          {deptAssessments.map((a) => (
            <li key={a.id} className="flex items-center justify-between">
              <span>{a.title}</span>
              <span className="text-neutral-500">
                Difficulty: {a.config.difficulty} • Time: {a.config.timeLimit}m
              </span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
