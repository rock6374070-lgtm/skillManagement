'use client'

import React, { useRef } from 'react'
import { useStorage } from '@/lib/storage'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  LineChart,
  Line,
} from 'recharts'
import ReportExporter from '@/components/reports/ReportExporter'

export default function AnalyticsCharts() {
  const { data } = useStorage()
  const role = data.roles[0]
  const assessment = data.assessments.find((a) => a.roleId === role?.id)
  const containerRef = useRef<HTMLDivElement>(null)

  const roleSkills = (role?.requiredSkills ?? []).map((skill) => ({
    skill,
    value: Math.round(50 + Math.random() * 50),
  }))
  const timeToComplete = [
    { name: 'Alice', minutes: assessment?.config.timeLimit ? assessment.config.timeLimit - 5 : 40 },
    { name: 'Bob', minutes: 42 },
    { name: 'Carol', minutes: 38 },
  ]
  const passFailTrend = [
    { month: 'Jan', pass: 5, fail: 2 },
    { month: 'Feb', pass: 7, fail: 3 },
    { month: 'Mar', pass: 6, fail: 4 },
    { month: 'Apr', pass: 8, fail: 2 },
  ]

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold">Analytics & Reporting</h2>
        <ReportExporter targetRef={containerRef} fileName="analytics-report.pdf" />
      </div>
      <div ref={containerRef} className="space-y-4">
        <div className="grid lg:grid-cols-2 gap-4">
          <div className="border rounded p-3">
            <div className="font-medium mb-2">Skill Levels Radar (demo)</div>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={roleSkills}>
                  <PolarGrid />
                  <PolarAngleAxis dataKey="skill" />
                  <PolarRadiusAxis angle={30} domain={[0, 100]} />
                  <Radar name="Candidate" dataKey="value" stroke="#111827" fill="#111827" fillOpacity={0.5} />
                  <Tooltip />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </div>
          <div className="border rounded p-3">
            <div className="font-medium mb-2">Time to Complete (minutes)</div>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={timeToComplete}>
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="minutes" fill="#111827" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        <div className="border rounded p-3">
          <div className="font-medium mb-2">Pass/Fail Trend</div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={passFailTrend}>
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="pass" stroke="#111827" />
                <Line type="monotone" dataKey="fail" stroke="#EF4444" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  )
}
