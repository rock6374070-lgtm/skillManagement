'use client'

import React, { useMemo } from 'react'
import { useStorage } from '@/lib/storage'
import { BarChart2, ClipboardList, FolderKanban, Layers, Users } from 'lucide-react'
import OrgManager from '@/components/management/OrgManager'

type ViewKey =
  | 'overview'
  | 'departments'
  | 'roles'
  | 'candidates'
  | 'assessments'
  | 'questions'
  | 'submissions'
  | 'reviews'
  | 'analytics'
  | 'settings'

export default function AdminDashboard({
  initialView,
  onNavigate,
}: {
  initialView: ViewKey
  onNavigate: (view: ViewKey) => void
}) {
  const { data } = useStorage()

  const stats = useMemo(
    () => [
      { label: 'Departments', value: data.departments.length, icon: <FolderKanban className="w-4 h-4" /> },
      { label: 'Roles', value: data.roles.length, icon: <Layers className="w-4 h-4" /> },
      { label: 'Candidates', value: data.candidates.length, icon: <Users className="w-4 h-4" /> },
      { label: 'Assessments', value: data.assessments.length, icon: <ClipboardList className="w-4 h-4" /> },
      { label: 'Questions', value: data.questions.length, icon: <ClipboardList className="w-4 h-4" /> },
      { label: 'Submissions', value: data.submissions.length, icon: <ClipboardList className="w-4 h-4" /> },
    ],
    [data],
  )

  return (
    <div className="space-y-6">
      <section>
        <h2 className="text-xl font-semibold mb-2">Admin • IT Hiring Overview</h2>
        <p className="text-neutral-600 mb-4">
          Manage your organization for hiring, define departments and roles, and monitor assessment activities.
        </p>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {stats.map((s) => (
            <div key={s.label} className="border rounded p-3 flex items-center justify-between">
              <div>
                <div className="text-sm text-neutral-500">{s.label}</div>
                <div className="text-xl font-semibold">{s.value}</div>
              </div>
              <div className="p-2 rounded bg-neutral-100">{s.icon}</div>
            </div>
          ))}
        </div>
      </section>

      <section className="border rounded p-3">
        <div className="flex items-center justify-between mb-2">
          <div className="font-medium">Recent Activity</div>
          <div className="text-neutral-500 text-sm">Demo data</div>
        </div>
        <ul className="space-y-2 text-sm">
          <li>Candidate Alice invited to "Frontend React Assessment" (hiring)</li>
          <li>Assessment template "React Mid-level" v1.0 created for hiring pipeline</li>
          <li>Question bank seeded with 9 hiring-focused questions</li>
        </ul>
      </section>

      <section className="border rounded p-3">
        <div className="flex items-center gap-2 mb-2">
          <BarChart2 className="w-4 h-4" />
          <div className="font-medium">Quick Analytics</div>
        </div>
        <div className="text-sm text-neutral-600">
          Access detailed analytics from the sidebar.
        </div>
      </section>

      <section className="border rounded p-3">
        <OrgManager />
      </section>
    </div>
  )
}
