'use client'

import React, { useState } from 'react'
import { useStorage } from '@/lib/storage'
import type { RoleType } from '@/types/data'

const roles: RoleType[] = ['Admin', 'Manager', 'Assessor', 'Candidate']

export default function Login() {
  const { login, data } = useStorage()
  const [email, setEmail] = useState<string>('user@example.com')
  const [name, setName] = useState<string>('Demo User')
  const [role, setRole] = useState<RoleType>('Candidate')
  const [departmentId, setDepartmentId] = useState<string>(data.departments[0]?.id ?? '')
  const [roleId, setRoleId] = useState<string>(data.roles[0]?.id ?? '')

  function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    login({ email, name, role, departmentId: departmentId || undefined, roleId: roleId || undefined })
  }

  return (
    <form className="w-full max-w-md border rounded p-4 space-y-3" onSubmit={onSubmit} aria-label="Login">
      <h2 className="text-lg font-semibold">Login</h2>
      <div className="text-sm text-neutral-600">Choose role to access appropriate dashboard.</div>
      <div className="space-y-2">
        <label className="block text-sm">
          <span className="text-neutral-700">Name</span>
          <input
            className="mt-1 w-full border rounded px-2 py-1"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </label>
        <label className="block text-sm">
          <span className="text-neutral-700">Email</span>
          <input
            type="email"
            className="mt-1 w-full border rounded px-2 py-1"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </label>
        <label className="block text-sm">
          <span className="text-neutral-700">Role</span>
          <select
            className="mt-1 w-full border rounded px-2 py-1"
            value={role}
            onChange={(e) => setRole(e.target.value as RoleType)}
          >
            {roles.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </label>
        <div className="grid grid-cols-2 gap-2">
          <label className="block text-sm">
            <span className="text-neutral-700">Department</span>
            <select
              className="mt-1 w-full border rounded px-2 py-1"
              value={departmentId}
              onChange={(e) => setDepartmentId(e.target.value)}
            >
              <option value="">—</option>
              {data.departments.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-sm">
            <span className="text-neutral-700">Role (Org)</span>
            <select
              className="mt-1 w-full border rounded px-2 py-1"
              value={roleId}
              onChange={(e) => setRoleId(e.target.value)}
            >
              <option value="">—</option>
              {data.roles.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.title}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>
      <div className="flex items-center justify-end">
        <button className="px-3 py-1 border rounded bg-neutral-900 text-white hover:bg-neutral-800">Login</button>
      </div>
    </form>
  )
}
