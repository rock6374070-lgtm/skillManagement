'use client'

import React, { useMemo, useState } from 'react'
import { useStorage } from '@/lib/storage'
import type { Department, Role } from '@/types/data'

export default function OrgManager() {
  const { data, addDepartment, addRole } = useStorage()

  // Department form state
  const [deptName, setDeptName] = useState<string>('')
  const [deptDesc, setDeptDesc] = useState<string>('')
  const [deptSkills, setDeptSkills] = useState<string>('')

  // Role form state
  const [roleTitle, setRoleTitle] = useState<string>('')
  const [roleDeptId, setRoleDeptId] = useState<string>(data.departments[0]?.id ?? '')
  const [roleSkills, setRoleSkills] = useState<string>('')

  const departments = useMemo(() => data.departments, [data.departments])
  const roles = useMemo(() => data.roles, [data.roles])

  function handleCreateDepartment(e: React.FormEvent) {
    e.preventDefault()
    if (!deptName.trim()) {
      alert('Please enter a department name.')
      return
    }
    const skills = deptSkills
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
    const dep: Omit<Department, 'id'> = {
      name: deptName.trim(),
      description: deptDesc.trim() || undefined,
      skillCategories: skills.length ? skills : undefined,
    }
    const created = addDepartment(dep)
    alert(`Department created: ${created.name}`)
    setDeptName('')
    setDeptDesc('')
    setDeptSkills('')
  }

  function handleCreateRole(e: React.FormEvent) {
    e.preventDefault()
    if (!roleTitle.trim() || !roleDeptId) {
      alert('Please select department and enter role title.')
      return
    }
    const skills = roleSkills
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
    const role: Omit<Role, 'id'> = {
      departmentId: roleDeptId,
      title: roleTitle.trim(),
      requiredSkills: skills.length ? skills : [],
    }
    const created = addRole(role)
    alert(`Role created: ${created.title}`)
    setRoleTitle('')
    setRoleSkills('')
  }

  return (
    <div className="space-y-6">
      <h3 className="text-lg font-semibold">Organization Management</h3>

      <div className="grid lg:grid-cols-2 gap-4">
        <section className="border rounded p-4">
          <div className="font-medium mb-2">Create Department</div>
          <form className="space-y-2" onSubmit={handleCreateDepartment}>
            <label className="block text-sm">
              <span className="text-neutral-700">Name</span>
              <input
                className="mt-1 w-full border rounded px-2 py-1"
                value={deptName}
                onChange={(e) => setDeptName(e.target.value)}
                placeholder="e.g., Engineering"
                required
              />
            </label>
            <label className="block text-sm">
              <span className="text-neutral-700">Description</span>
              <input
                className="mt-1 w-full border rounded px-2 py-1"
                value={deptDesc}
                onChange={(e) => setDeptDesc(e.target.value)}
                placeholder="Optional"
              />
            </label>
            <label className="block text-sm">
              <span className="text-neutral-700">Skill Categories (comma separated)</span>
              <input
                className="mt-1 w-full border rounded px-2 py-1"
                value={deptSkills}
                onChange={(e) => setDeptSkills(e.target.value)}
                placeholder="e.g., Frontend, Backend, DevOps"
              />
            </label>
            <div className="flex items-center justify-end">
              <button className="px-3 py-1 border rounded bg-purple-600 text-white hover:bg-purple-700">Create</button>
            </div>
          </form>
        </section>

        <section className="border rounded p-4">
          <div className="font-medium mb-2">Create Role</div>
          <form className="space-y-2" onSubmit={handleCreateRole}>
            <label className="block text-sm">
              <span className="text-neutral-700">Department</span>
              <select
                className="mt-1 w-full border rounded px-2 py-1"
                value={roleDeptId}
                onChange={(e) => setRoleDeptId(e.target.value)}
                required
              >
                <option value="">Select department</option>
                {departments.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="block text-sm">
              <span className="text-neutral-700">Role Title</span>
              <input
                className="mt-1 w-full border rounded px-2 py-1"
                value={roleTitle}
                onChange={(e) => setRoleTitle(e.target.value)}
                placeholder="e.g., Frontend Developer"
                required
              />
            </label>
            <label className="block text-sm">
              <span className="text-neutral-700">Required Skills (comma separated)</span>
              <input
                className="mt-1 w-full border rounded px-2 py-1"
                value={roleSkills}
                onChange={(e) => setRoleSkills(e.target.value)}
                placeholder="e.g., React, TypeScript, UI/UX"
              />
            </label>
            <div className="flex items-center justify-end">
              <button className="px-3 py-1 border rounded bg-purple-600 text-white hover:bg-purple-700">Create</button>
            </div>
          </form>
        </section>
      </div>

      <section className="border rounded p-4">
        <div className="font-medium mb-2">Existing Departments</div>
        <ul className="text-sm space-y-2">
          {departments.map((d) => (
            <li key={d.id} className="flex items-center justify-between border rounded p-2">
              <div>
                <div className="font-medium">{d.name}</div>
                {d.description && <div className="text-neutral-600">{d.description}</div>}
                {d.skillCategories && d.skillCategories.length > 0 && (
                  <div className="text-xs text-neutral-500">Skills: {d.skillCategories.join(', ')}</div>
                )}
              </div>
              <span className="text-xs px-2 py-1 rounded bg-purple-50">ID: {d.id.slice(0, 8)}…</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="border rounded p-4">
        <div className="font-medium mb-2">Existing Roles</div>
        <ul className="text-sm space-y-2">
          {roles.map((r) => {
            const dept = departments.find((d) => d.id === r.departmentId)
            return (
              <li key={r.id} className="flex items-center justify-between border rounded p-2">
                <div>
                  <div className="font-medium">{r.title}</div>
                  <div className="text-neutral-600">Department: {dept?.name ?? '—'}</div>
                  {r.requiredSkills && r.requiredSkills.length > 0 && (
                    <div className="text-xs text-neutral-500">Skills: {r.requiredSkills.join(', ')}</div>
                  )}
                </div>
                <span className="text-xs px-2 py-1 rounded bg-purple-50">ID: {r.id.slice(0, 8)}…</span>
              </li>
            )
          })}
        </ul>
      </section>
    </div>
  )
}
