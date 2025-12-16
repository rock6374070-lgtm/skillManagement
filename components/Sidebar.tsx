'use client'

import React, { useMemo } from 'react'
import { BarChart2, ClipboardList, Cog, FolderKanban, Home, Layers, ListChecks, Users } from 'lucide-react'
import type { RoleType } from '@/types/data'

type ViewItem = { key: string; label: string; icon: React.ReactNode }
type Props = {
  role: RoleType
  currentView: string
  onNavigate: (view: any) => void
}

export default function Sidebar({ role, currentView, onNavigate }: Props) {
  const items = useMemo<ViewItem[]>(() => {
    switch (role) {
      case 'Admin':
        return [
          { key: 'overview', label: 'Overview', icon: <Home aria-hidden className="w-4 h-4" /> },
          { key: 'departments', label: 'Departments', icon: <FolderKanban aria-hidden className="w-4 h-4" /> },
          { key: 'roles', label: 'Roles', icon: <Layers aria-hidden className="w-4 h-4" /> },
          { key: 'candidates', label: 'Candidates', icon: <Users aria-hidden className="w-4 h-4" /> },
          { key: 'assessments', label: 'Assessments', icon: <ClipboardList aria-hidden className="w-4 h-4" /> },
          { key: 'questions', label: 'Question Bank', icon: <ListChecks aria-hidden className="w-4 h-4" /> },
          { key: 'submissions', label: 'Submissions', icon: <ListChecks aria-hidden className="w-4 h-4" /> },
          { key: 'reviews', label: 'Reviews', icon: <ListChecks aria-hidden className="w-4 h-4" /> },
          { key: 'analytics', label: 'Analytics', icon: <BarChart2 aria-hidden className="w-4 h-4" /> },
          { key: 'settings', label: 'Settings', icon: <Cog aria-hidden className="w-4 h-4" /> },
        ]
      case 'Manager':
        return [
          { key: 'overview', label: 'Overview', icon: <Home aria-hidden className="w-4 h-4" /> },
          { key: 'departments', label: 'Department', icon: <FolderKanban aria-hidden className="w-4 h-4" /> },
          { key: 'assessments', label: 'Assessments', icon: <ClipboardList aria-hidden className="w-4 h-4" /> },
          { key: 'candidates', label: 'Candidates', icon: <Users aria-hidden className="w-4 h-4" /> },
          { key: 'analytics', label: 'Analytics', icon: <BarChart2 aria-hidden className="w-4 h-4" /> },
        ]
      case 'Assessor':
        return [
          { key: 'overview', label: 'Overview', icon: <Home aria-hidden className="w-4 h-4" /> },
          { key: 'reviews', label: 'Review Queue', icon: <ClipboardList aria-hidden className="w-4 h-4" /> },
          { key: 'submissions', label: 'Submissions', icon: <ListChecks aria-hidden className="w-4 h-4" /> },
          { key: 'tests', label: 'Manage Tests', icon: <Layers aria-hidden className="w-4 h-4" /> },
          { key: 'analytics', label: 'Analytics', icon: <BarChart2 aria-hidden className="w-4 h-4" /> },
        ]
      case 'Candidate':
        return [
          { key: 'overview', label: 'My Assessments', icon: <ClipboardList aria-hidden className="w-4 h-4" /> },
          { key: 'take-assessment', label: 'Take Assessment', icon: <ListChecks aria-hidden className="w-4 h-4" /> },
          { key: 'analytics', label: 'Results', icon: <BarChart2 aria-hidden className="w-4 h-4" /> },
        ]
      default:
        return []
    }
  }, [role])

  return (
    <nav className="p-3">
      <div className="text-sm font-medium text-neutral-700 mb-2">{role} Navigation</div>
      <ul className="space-y-1">
        {items.map((item) => (
          <li key={item.key}>
            <button
              className={`w-full flex items-center gap-2 px-3 py-2 rounded text-sm ${
                currentView === item.key ? 'bg-purple-600 text-white' : 'hover:bg-purple-50'
              }`}
              onClick={() => onNavigate(item.key)}
              aria-current={currentView === item.key ? 'page' : undefined}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          </li>
        ))}
      </ul>
    </nav>
  )
}
