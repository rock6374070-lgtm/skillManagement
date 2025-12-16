'use client'

import React from 'react'
import { ShieldCheck, UserCog, CheckCircle, UserCircle } from 'lucide-react'
import type { RoleType } from '@/types/data'

const roles: { key: RoleType; label: string; icon: React.ReactNode; description: string }[] = [
  {
    key: 'Admin',
    label: 'Admin',
    icon: <ShieldCheck className="w-6 h-6" aria-hidden />,
    description: 'Manage organization, departments, roles, and assessments.',
  },
  {
    key: 'Manager',
    label: 'Manager',
    icon: <UserCog className="w-6 h-6" aria-hidden />,
    description: 'Oversee hiring assessments and candidates in your department.',
  },
  {
    key: 'Assessor',
    label: 'Assessor',
    icon: <CheckCircle className="w-6 h-6" aria-hidden />,
    description: 'Review candidate submissions and finalize hiring scores.',
  },
  {
    key: 'Candidate',
    label: 'Candidate',
    icon: <UserCircle className="w-6 h-6" aria-hidden />,
    description: 'Take hiring assessments and view your results.',
  },
]

export default function RoleSelector({
  onSelect,
}: {
  onSelect: (role: RoleType) => void
}) {
  return (
    <div className="w-full max-w-4xl">
      <h1 className="text-2xl font-semibold mb-2">Welcome to the IT Hiring Skill Assessment Management</h1>
      <p className="text-neutral-600 mb-6">Select a role to explore hiring-focused user experiences.</p>
      <div className="grid md:grid-cols-2 gap-4">
        {roles.map((r) => (
          <button
            key={r.key}
            className="flex items-start gap-3 border rounded p-4 hover:bg-neutral-50 focus:outline-none focus:ring-2 focus:ring-neutral-300 text-left"
            onClick={() => onSelect(r.key)}
            aria-label={`Select ${r.label}`}
          >
            <div className="p-2 rounded bg-neutral-100">{r.icon}</div>
            <div>
              <div className="font-medium">{r.label}</div>
              <div className="text-sm text-neutral-600">{r.description}</div>
            </div>
          </button>
        ))}
      </div>
    </div>
  )
}
