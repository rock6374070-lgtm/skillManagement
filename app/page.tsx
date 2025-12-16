'use client'

import React, { useEffect, useMemo, useState } from 'react'
import { StorageProvider, useStorage } from '@/lib/storage'
import { RoleType } from '@/types/data'
// import RoleSelector from '@/components/RoleSelector' // removed
import Sidebar from '@/components/Sidebar'
import AdminDashboard from '@/components/views/AdminDashboard'
import ManagerDashboard from '@/components/views/ManagerDashboard'
import AssessorDashboard from '@/components/views/AssessorDashboard'
import AssessorTestManager from '@/components/views/AssessorTestManager'
import CandidateDashboard from '@/components/views/CandidateDashboard'
import AssessmentTaking from '@/components/views/AssessmentTaking'
import AnalyticsCharts from '@/components/views/AnalyticsCharts'
import Login from '@/components/Login' // added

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
  | 'take-assessment'
  | 'tests'

function AppShell() {
  const { bootstrapComplete, currentUser, logout } = useStorage() // updated
  const role = currentUser?.role ?? null // updated
  const [view, setView] = useState<ViewKey>('overview')

  useEffect(() => {
    // Reset view when role changes
    setView('overview')
  }, [role])

  const mainContent = useMemo(() => {
    if (!role) {
      return (
        <div className="flex items-center justify-center min-h-[60vh]">
          <Login />
        </div>
      )
    }

    switch (role) {
      case 'Admin':
        switch (view) {
          case 'overview':
          case 'departments':
          case 'roles':
          case 'candidates':
          case 'assessments':
          case 'questions':
          case 'submissions':
          case 'reviews':
          case 'analytics':
          case 'settings':
            return <AdminDashboard initialView={view} onNavigate={setView} />
          default:
            return <AdminDashboard initialView="overview" onNavigate={setView} />
        }
      case 'Manager':
        switch (view) {
          case 'overview':
          case 'departments':
          case 'candidates':
          case 'assessments':
          case 'analytics':
            return <ManagerDashboard initialView={view} onNavigate={setView} />
          default:
            return <ManagerDashboard initialView="overview" onNavigate={setView} />
        }
      case 'Assessor':
        switch (view) {
          case 'overview':
          case 'reviews':
          case 'submissions':
          case 'analytics':
            return <AssessorDashboard initialView={view} onNavigate={setView} />
          case 'tests':
            return <AssessorTestManager />
          default:
            return <AssessorDashboard initialView="overview" onNavigate={setView} />
        }
      case 'Candidate':
        switch (view) {
          case 'overview':
            return <CandidateDashboard onNavigate={setView} />
          case 'take-assessment':
            return <AssessmentTaking onNavigate={setView} />
          case 'analytics':
            return <AnalyticsCharts />
          default:
            return <CandidateDashboard onNavigate={setView} />
        }
      default:
        return null
    }
  }, [role, view])

  return (
    <div className="min-h-screen bg-white">
      <header className="border-b">
        <div className="mx-auto max-w-7xl px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 rounded bg-neutral-900" aria-hidden />
            <div>
              <div className="font-semibold">IT Hiring Assessment System</div>
              <div className="text-xs text-neutral-500">IT company candidate hiring demo</div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {role && (
              <div className="text-sm text-neutral-600">
                Role: <span className="font-semibold">{role}</span>
              </div>
            )}
            {role && (
              <button
                className="text-sm px-3 py-1 border rounded hover:bg-neutral-50"
                onClick={() => logout()}
                aria-label="Logout"
              >
                Logout
              </button>
            )}
          </div>
        </div>
      </header>
      <div className="mx-auto max-w-7xl">
        {!role ? (
          <main className="px-4 pt-8">{bootstrapComplete ? mainContent : <div>Loading...</div>}</main>
        ) : (
          <div className="grid grid-cols-12">
            <aside className="col-span-3 lg:col-span-2 border-r min-h-[calc(100vh-57px)]">
              <Sidebar role={role} currentView={view} onNavigate={setView} />
            </aside>
            <main className="col-span-9 lg:col-span-10 p-4">{mainContent}</main>
          </div>
        )}
      </div>
    </div>
  )
}

export default function Home() {
  return (
    <StorageProvider>
      <AppShell />
    </StorageProvider>
  )
}
