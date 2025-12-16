'use client'

import React, { useMemo, useState } from 'react'
import { useStorage } from '@/lib/storage'
import type { Assessment, QuestionConfigItem } from '@/types/data'
import { aiGenerateQuestions } from '@/hooks/useAI'

function uuid(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
    const r = (crypto.getRandomValues(new Uint8Array(1))[0] % 16) | 0
    const v = c === 'x' ? r : (r & 0x3) | 0x8
    return v.toString(16)
  })
}

export default function AssessorTestManager() {
  const { data, addAssessment, addQuestion } = useStorage()
  const [title, setTitle] = useState('New Assessment')
  const [roleId, setRoleId] = useState<string>(data.roles[0]?.id ?? '')
  const [departmentId, setDepartmentId] = useState<string>(data.departments[0]?.id ?? '')
  const [difficulty, setDifficulty] = useState<Assessment['config']['difficulty']>('Intermediate')
  const [timeLimit, setTimeLimit] = useState<number>(45)
  const [passingScore, setPassingScore] = useState<number>(70)
  const [qConfig, setQConfig] = useState<Assessment['questionConfig']>({
    mcq: { count: 4, points: 2 },
    mca: { count: 2, points: 3, partialScoring: true },
    codeCompletion: { count: 1, points: 5, segments: 3 },
    debugging: { count: 1, points: 8 },
    fullCode: { count: 1, points: 10 },
  })
  const [saving, setSaving] = useState(false)
  const [generating, setGenerating] = useState(false)
  const role = useMemo(() => data.roles.find((r) => r.id === roleId), [data.roles, roleId])
  const dept = useMemo(() => data.departments.find((d) => d.id === departmentId), [data.departments, departmentId])

  function updateItem<K extends keyof Assessment['questionConfig']>(key: K, item: Partial<QuestionConfigItem>) {
    setQConfig((prev) => ({
      ...prev,
      [key]: { ...prev[key], ...item } as QuestionConfigItem,
    }))
  }

  async function saveAssessment() {
    setSaving(true)
    try {
      const assessment = addAssessment({
        title,
        roleId,
        departmentId,
        questionConfig: qConfig,
        config: { timeLimit, passingScore, difficulty },
        templateName: `${role?.title ?? 'Role'} ${difficulty} Template`,
        version: 'v1.0',
      })
      alert(`Assessment created: ${assessment.title}`)
    } finally {
      setSaving(false)
    }
  }

  async function generateQuestions() {
    if (!role || !dept) {
      alert('Please select role and department')
      return
    }
    setGenerating(true)
    try {
      const assessmentId = uuid() // temporary id if not saved
      const skillAreas = role.requiredSkills
      const perType = [
        ['MCQ', qConfig.mcq?.count ?? 0],
        ['MCA', qConfig.mca?.count ?? 0],
        ['CodeCompletion', qConfig.codeCompletion?.count ?? 0],
        ['Debugging', qConfig.debugging?.count ?? 0],
        ['FullCode', qConfig.fullCode?.count ?? 0],
      ] as const

      for (const [type, count] of perType) {
        if (count > 0) {
          const { questions } = await aiGenerateQuestions({
            count,
            difficulty,
            questionType: type as any,
            roleTitle: role.title,
            departmentName: dept.name,
            skillAreas,
            segmentCount: qConfig.codeCompletion?.segments,
            bugCount: 3,
            assessmentId,
          })
          questions.forEach((q) => addQuestion(q))
        }
      }
      alert('AI-generated questions added to question bank.')
    } catch (err) {
      console.error(err)
      alert('Failed to generate questions via AI.')
    } finally {
      setGenerating(false)
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold">Manage Tests</h2>
        <div className="flex items-center gap-2">
          <button
            className="px-3 py-1 border rounded bg-purple-600 text-white hover:bg-purple-700 disabled:opacity-50"
            onClick={saveAssessment}
            disabled={saving}
          >
            {saving ? 'Saving...' : 'Save Assessment'}
          </button>
          <button
            className="px-3 py-1 border rounded hover:bg-purple-50 disabled:opacity-50"
            onClick={generateQuestions}
            disabled={generating}
          >
            {generating ? 'Generating...' : 'Generate Questions (AI)'}
          </button>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-3">
        <div className="border rounded p-3 space-y-2">
          <div className="font-medium">General</div>
          <label className="block text-sm">
            <span className="text-neutral-700">Title</span>
            <input className="mt-1 w-full border rounded px-2 py-1" value={title} onChange={(e) => setTitle(e.target.value)} />
          </label>
          <div className="grid grid-cols-2 gap-2">
            <label className="block text-sm">
              <span className="text-neutral-700">Department</span>
              <select className="mt-1 w-full border rounded px-2 py-1" value={departmentId} onChange={(e) => setDepartmentId(e.target.value)}>
                {data.departments.map((d) => (
                  <option key={d.id} value={d.id}>{d.name}</option>
                ))}
              </select>
            </label>
            <label className="block text-sm">
              <span className="text-neutral-700">Role</span>
              <select className="mt-1 w-full border rounded px-2 py-1" value={roleId} onChange={(e) => setRoleId(e.target.value)}>
                {data.roles.map((r) => (
                  <option key={r.id} value={r.id}>{r.title}</option>
                ))}
              </select>
            </label>
          </div>
          <div className="grid grid-cols-3 gap-2">
            <label className="block text-sm">
              <span className="text-neutral-700">Difficulty</span>
              <select className="mt-1 w-full border rounded px-2 py-1" value={difficulty} onChange={(e) => setDifficulty(e.target.value as any)}>
                <option>Beginner</option>
                <option>Intermediate</option>
                <option>Advanced</option>
                <option>Expert</option>
              </select>
            </label>
            <label className="block text-sm">
              <span className="text-neutral-700">Time Limit (m)</span>
              <input type="number" className="mt-1 w-full border rounded px-2 py-1" value={timeLimit} onChange={(e) => setTimeLimit(Number(e.target.value))} />
            </label>
            <label className="block text-sm">
              <span className="text-neutral-700">Passing (%)</span>
              <input type="number" className="mt-1 w-full border rounded px-2 py-1" value={passingScore} onChange={(e) => setPassingScore(Number(e.target.value))} />
            </label>
          </div>
        </div>

        <div className="border rounded p-3 space-y-2">
          <div className="font-medium">Question Configuration</div>
          {([
            ['MCQ', 'mcq'] as const,
            ['MCA', 'mca'] as const,
            ['Code Completion', 'codeCompletion'] as const,
            ['Debugging', 'debugging'] as const,
            ['Full Code', 'fullCode'] as const,
          ]).map(([label, key]) => {
            const item = qConfig[key as keyof typeof qConfig] as QuestionConfigItem | undefined
            return (
              <div key={key} className="grid grid-cols-4 gap-2 items-end">
                <div className="text-sm font-medium">{label}</div>
                <label className="block text-sm">
                  <span className="text-neutral-700">Count</span>
                  <input
                    type="number"
                    className="mt-1 w-full border rounded px-2 py-1"
                    value={item?.count ?? 0}
                    onChange={(e) => updateItem(key as any, { count: Number(e.target.value) })}
                  />
                </label>
                <label className="block text-sm">
                  <span className="text-neutral-700">Points</span>
                  <input
                    type="number"
                    className="mt-1 w-full border rounded px-2 py-1"
                    value={item?.points ?? 0}
                    onChange={(e) => updateItem(key as any, { points: Number(e.target.value) })}
                  />
                </label>
                {key === 'mca' && (
                  <label className="block text-sm">
                    <span className="text-neutral-700">Partial</span>
                    <input
                      type="checkbox"
                      className="mt-1"
                      checked={!!item?.partialScoring}
                      onChange={(e) => updateItem(key as any, { partialScoring: e.target.checked })}
                    />
                  </label>
                )}
                {key === 'codeCompletion' && (
                  <label className="block text-sm">
                    <span className="text-neutral-700">Segments</span>
                    <input
                      type="number"
                      className="mt-1 w-full border rounded px-2 py-1"
                      value={item?.segments ?? 3}
                      onChange={(e) => updateItem(key as any, { segments: Number(e.target.value) })}
                    />
                  </label>
                )}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
