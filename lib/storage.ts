'use client'

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { createClient as createSupabaseClient } from '@/lib/supabase/client'
import type {
  Assessment,
  Candidate,
  Department,
  Question,
  Review,
  Role,
  StorageShape,
  Submission,
  User,
} from '@/types/data'

const STORAGE_KEYS = {
  departments: 'departments',
  roles: 'roles',
  candidates: 'candidates',
  assessments: 'assessments',
  questions: 'questions',
  submissions: 'submissions',
  reviews: 'reviews',
  currentUser: 'currentUser',
} as const

function safeParse<T>(input: string | null): T | null {
  if (!input) return null
  try {
    return JSON.parse(input) as T
  } catch {
    return null
  }
}

function uuid(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
    const r = (crypto.getRandomValues(new Uint8Array(1))[0] % 16) | 0
    const v = c === 'x' ? r : (r & 0x3) | 0x8
    return v.toString(16)
  })
}

type StorageContextType = {
  data: StorageShape
  bootstrapComplete: boolean
  currentUser: User | null
  setDepartments: (d: Department[]) => void
  setRoles: (r: Role[]) => void
  setCandidates: (c: Candidate[]) => void
  setAssessments: (a: Assessment[]) => void
  setQuestions: (q: Question[]) => void
  setSubmissions: (s: Submission[]) => void
  setReviews: (r: Review[]) => void
  addDepartment: (d: Omit<Department, 'id'>) => Department
  addRole: (r: Omit<Role, 'id'>) => Role
  addCandidate: (c: Omit<Candidate, 'id' | 'status'> & { status?: Candidate['status'] }) => Candidate
  addAssessment: (a: Omit<Assessment, 'id'>) => Assessment
  addQuestion: (q: Omit<Question, 'id'>) => Question
  upsertSubmission: (s: Submission) => Submission
  login: (u: Omit<User, 'id'>) => User
  logout: () => void
}

const StorageContext = createContext<StorageContextType | null>(null)

const initialData: StorageShape = {
  departments: [],
  roles: [],
  candidates: [],
  assessments: [],
  questions: [],
  submissions: [],
  reviews: [],
}

function seedDemoData(): StorageShape {
  const engineeringDept: Department = {
    id: uuid(),
    name: 'Engineering',
    description: 'Software engineering department',
    skillCategories: ['Frontend', 'Backend', 'DevOps', 'Testing'],
  }

  const frontendRole: Role = {
    id: uuid(),
    departmentId: engineeringDept.id,
    title: 'Frontend Developer',
    requiredSkills: ['JavaScript', 'React', 'TypeScript', 'CSS'],
  }

  const candidateAlice: Candidate = {
    id: uuid(),
    name: 'Alice Johnson',
    email: 'alice@example.com',
    departmentId: engineeringDept.id,
    roleId: frontendRole.id,
    status: 'invited',
  }

  const assessmentReact: Assessment = {
    id: uuid(),
    title: 'Frontend React Assessment',
    departmentId: engineeringDept.id,
    roleId: frontendRole.id,
    questionConfig: {
      mcq: { count: 4, points: 2 },
      mca: { count: 2, points: 3, partialScoring: true },
      codeCompletion: { count: 1, points: 5, segments: 3 },
      debugging: { count: 1, points: 8 },
      fullCode: { count: 1, points: 10 },
      caseStudy: { count: 1, points: 5 },
      practical: { count: 1, points: 5 },
    },
    config: {
      timeLimit: 45,
      passingScore: 70,
      difficulty: 'Intermediate',
    },
    templateName: 'React Mid-level',
    version: 'v1.0',
  }

  const questions: Question[] = [
    {
      id: uuid(),
      assessmentId: assessmentReact.id,
      type: 'MCQ',
      content: 'Which hook is used to manage local state in a functional component?',
      options: ['useEffect', 'useContext', 'useState', 'useReducer'],
      correctAnswer: 2,
      rubric: 'Correct answer: useState.',
    },
    {
      id: uuid(),
      assessmentId: assessmentReact.id,
      type: 'MCQ',
      content: 'In Next.js App Router, where do you define metadata for a page?',
      options: ['page.tsx export const metadata', 'layout.css', 'next.config.mjs', 'head.tsx'],
      correctAnswer: 0,
      rubric: 'Correct answer: export const metadata in page or layout.',
      tags: ['Next.js 15'],
    },
    {
      id: uuid(),
      assessmentId: assessmentReact.id,
      type: 'MCA',
      content: 'Which statements about React keys are correct?',
      options: [
        'Keys help React identify changed items',
        'Keys must be globally unique across the app',
        'Using indexes as keys can cause issues when list changes order',
        'Keys are passed as props to components',
        'Keys improve performance by preventing re-render of all items',
      ],
      correctAnswers: [0, 2],
      partialScoringEnabled: true,
      rubric:
        'Correct selections - incorrect selections divided by total correct answers; ensure at least 0.',
    },
    {
      id: uuid(),
      assessmentId: assessmentReact.id,
      type: 'MCA',
      content: 'Which are valid ways to style components in React?',
      options: [
        'CSS Modules',
        'Tailwind CSS utility classes',
        'Inline styles via style prop',
        'Global CSS only',
        'Styled Components',
      ],
      correctAnswers: [0, 1, 2, 4],
      partialScoringEnabled: true,
      rubric: 'Multiple correct answers; penalize incorrect selections.',
    },
    {
      id: uuid(),
      assessmentId: assessmentReact.id,
      type: 'CodeCompletion',
      content: 'Complete the missing pieces in this React component.',
      codeTemplate: `function Greeting({ name }) {
  // SEGMENT:1
  return (
    <div>
      {/* SEGMENT:2 */}
      {/* SEGMENT:3 */}
    </div>
  )
}`,
      segments: [
        { id: '1', answer: 'if (!name) return null;', points: 2 },
        { id: '2', answer: '{name && <h1>Hello, {name}</h1>}', points: 2 },
        { id: '3', answer: '<p>Welcome!</p>', points: 1 },
      ],
      rubric: 'Score each segment independently; average total.',
    },
    {
      id: uuid(),
      assessmentId: assessmentReact.id,
      type: 'Debugging',
      content: 'Identify bugs and suggest fixes.',
      buggyCode: `function Counter() {
  const [count, setCount] = useState(0)
  useEffect(() => {
    document.title = 'Count: ' + count
  }, [])
  return <button onClick={() => setCount(count++)}>Inc {count}</button>
}`,
      bugs: [
        { line: 2, description: 'useState not imported', fix: 'import { useState } from "react"' },
        { line: 3, description: 'useEffect not imported', fix: 'import { useEffect } from "react"' },
        { line: 5, description: 'Missing count dependency in useEffect', fix: '[count] in deps array' },
        { line: 7, description: 'Using count++ mutates state incorrectly', fix: 'setCount(c => c + 1)' },
      ],
      rubric:
        'Score bug identification 50% and fix correctness 50%; consider realistic issues and line references.',
    },
    {
      id: uuid(),
      assessmentId: assessmentReact.id,
      type: 'FullCode',
      content: 'Build a function to debounce another function.',
      prompt:
        'Implement debounce(fn, delay) that returns a function delaying invocations; handle multiple rapid calls.',
      testCases: [
        { input: 'call 3 times rapidly', expectedOutput: 'fn called once after delay' },
        { input: 'call once', expectedOutput: 'fn called after delay' },
      ],
      rubric: 'Assess correctness, edge cases, and code quality.',
    },
    {
      id: uuid(),
      assessmentId: assessmentReact.id,
      type: 'CaseStudy',
      content: 'You are designing a component library.',
      scenario:
        'Describe your approach to building accessible, themeable components with minimal bundle size.',
      rubric: 'Evaluate clarity, accessibility focus, performance considerations.',
    },
    {
      id: uuid(),
      assessmentId: assessmentReact.id,
      type: 'Practical',
      content: 'Upload a minimal app demonstrating state management.',
      instructions:
        'Provide a zipped project (single file) that includes a simple counter and a todo list.',
      allowedFileTypes: ['application/zip'],
      rubric: 'File structure, code quality, and functionality.',
    },
  ]

  const initialSubmission: Submission = {
    id: uuid(),
    candidateId: candidateAlice.id,
    assessmentId: assessmentReact.id,
    answers: questions.map((q) => {
      switch (q.type) {
        case 'MCQ':
          return { questionId: q.id, type: 'MCQ', selectedOption: null }
        case 'MCA':
          return { questionId: q.id, type: 'MCA', selectedOptions: [] }
        case 'CodeCompletion':
          return {
            questionId: q.id,
            type: 'CodeCompletion',
            segmentAnswers: q.segments.map((s) => ({ segmentId: s.id, code: '' })),
          }
        case 'Debugging':
          return { questionId: q.id, type: 'Debugging', identifiedBugs: [], fixes: [] }
        case 'FullCode':
          return { questionId: q.id, type: 'FullCode', code: '' }
        case 'CaseStudy':
          return { questionId: q.id, type: 'CaseStudy', response: '' }
        case 'Practical':
          return { questionId: q.id, type: 'Practical' }
        default:
          // exhaustive guard
          return { questionId: q.id, type: q.type as never }
      }
    }),
    status: 'in_progress',
    startedAt: new Date().toISOString(),
  }

  return {
    departments: [engineeringDept],
    roles: [frontendRole],
    candidates: [candidateAlice],
    assessments: [assessmentReact],
    questions,
    submissions: [initialSubmission],
    reviews: [],
  }
}

export const StorageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [data, setData] = useState<StorageShape>(initialData)
  const [bootstrapComplete, setBootstrapComplete] = useState(false)
  const [currentUser, setCurrentUser] = useState<User | null>(null)

  useEffect(() => {
    // Load from Supabase in real time (no local mock seed)
    const supabase = createSupabaseClient()
    ;(async () => {
      const [depsRes, rolesRes, candRes, assessRes, quesRes, subsRes, revsRes] = await Promise.all([
        supabase.from('departments').select('*'),
        supabase.from('roles').select('*'),
        supabase.from('candidates').select('*'),
        supabase.from('assessments').select('*'),
        supabase.from('questions').select('*'),
        supabase.from('submissions').select('*'),
        supabase.from('reviews').select('*'),
      ])

      const toArray = <T>(res: { data: any[] | null; error: any }): T[] => (res.data ?? []) as T[]

      const loaded: StorageShape = {
        departments: toArray(depsRes).map((d: any) => ({
          id: d.id,
          name: d.name,
          description: d.description ?? undefined,
          skillCategories: Array.isArray(d.skill_categories) ? d.skill_categories : undefined,
        })),
        roles: toArray(rolesRes).map((r: any) => ({
          id: r.id,
          departmentId: r.department_id,
          title: r.title,
          requiredSkills: Array.isArray(r.required_skills) ? r.required_skills : [],
        })),
        candidates: toArray(candRes).map((c: any) => ({
          id: c.id,
          name: c.name,
          email: c.email,
          departmentId: c.department_id,
          roleId: c.role_id,
          status: c.status,
        })),
        assessments: toArray(assessRes).map((a: any) => ({
          id: a.id,
          title: a.title,
          departmentId: a.department_id,
          roleId: a.role_id,
          questionConfig: a.question_config ?? {},
          config: a.config ?? { timeLimit: 0, passingScore: 0, difficulty: 'Beginner' },
          templateName: a.template_name ?? undefined,
          version: a.version ?? undefined,
        })),
        questions: toArray(quesRes).map((q: any) => ({
          id: q.id,
          assessmentId: q.assessment_id,
          type: q.type,
          content: q.content,
          options: q.options ?? undefined,
          correctAnswers: q.correct_answers ?? undefined,
          correctAnswer: q.correct_answer ?? undefined,
          partialScoringEnabled: q.partial_scoring_enabled ?? undefined,
          codeTemplate: q.code_template ?? undefined,
          segments: q.segments ?? undefined,
          buggyCode: q.buggy_code ?? undefined,
          bugs: q.bugs ?? undefined,
          rubric: q.rubric ?? undefined,
          aiGenerated: q.ai_generated ?? undefined,
          tags: q.tags ?? undefined,
          weight: q.weight ?? undefined,
        })),
        submissions: toArray(subsRes).map((s: any) => ({
          id: s.id,
          candidateId: s.candidate_id,
          assessmentId: s.assessment_id,
          answers: s.answers ?? [],
          status: s.status,
          totalScore: typeof s.total_score === 'number' ? s.total_score : undefined,
          scoreByType: s.score_by_type ?? undefined,
          startedAt: s.started_at ?? undefined,
          submittedAt: s.submitted_at ?? undefined,
        })),
        reviews: toArray(revsRes).map((r: any) => ({
          id: r.id,
          submissionId: r.submission_id,
          reviewerId: r.reviewer_id,
          aiReview: r.ai_review ?? undefined,
          manualReview: r.manual_review ?? undefined,
          finalScore: typeof r.final_score === 'number' ? r.final_score : undefined,
        })),
      }

      // Load current user if present (local only)
      const cu = safeParse<User>(localStorage.getItem(STORAGE_KEYS.currentUser))
      setCurrentUser(cu ?? null)
      setData(loaded)
      setBootstrapComplete(true)

      // Subscribe to realtime changes to keep UI updated
      supabase
        .channel('realtime-data')
        .on('postgres_changes', { event: '*', schema: 'public', table: 'departments' }, (payload) => {
          // Simple reload for now; can be optimized per table
          window.setTimeout(() => location.reload(), 50)
        })
        .subscribe()
    })().catch((e) => {
      console.error('Failed to bootstrap data from Supabase', e)
      setBootstrapComplete(true)
    })
  }, [])

  const write = useCallback(<K extends keyof StorageShape>(key: K, value: StorageShape[K]) => {
    localStorage.setItem(key, JSON.stringify(value))
    setData((prev) => ({ ...prev, [key]: value }))
  }, [])

  const api: StorageContextType = useMemo(
    () => ({
      data,
      bootstrapComplete,
      currentUser,
      // In real-time mode, set* methods will upsert to Supabase and update local state
      setDepartments: async (d) => {
        const supabase = createSupabaseClient()
        await supabase.from('departments').upsert(
          d.map((x) => ({
            id: x.id,
            name: x.name,
            description: x.description ?? null,
            skill_categories: x.skillCategories ?? null,
          })),
        )
        setData((prev) => ({ ...prev, departments: d }))
      },
      setRoles: async (r) => {
        const supabase = createSupabaseClient()
        await supabase.from('roles').upsert(
          r.map((x) => ({
            id: x.id,
            department_id: x.departmentId,
            title: x.title,
            required_skills: x.requiredSkills,
          })),
        )
        setData((prev) => ({ ...prev, roles: r }))
      },
      setCandidates: async (c) => {
        const supabase = createSupabaseClient()
        await supabase.from('candidates').upsert(
          c.map((x) => ({
            id: x.id,
            name: x.name,
            email: x.email,
            department_id: x.departmentId,
            role_id: x.roleId,
            status: x.status,
          })),
        )
        setData((prev) => ({ ...prev, candidates: c }))
      },
      setAssessments: async (a) => {
        const supabase = createSupabaseClient()
        await supabase.from('assessments').upsert(
          a.map((x) => ({
            id: x.id,
            title: x.title,
            department_id: x.departmentId,
            role_id: x.roleId,
            question_config: x.questionConfig,
            config: x.config,
            template_name: x.templateName ?? null,
            version: x.version ?? null,
          })),
        )
        setData((prev) => ({ ...prev, assessments: a }))
      },
      setQuestions: async (q) => {
        const supabase = createSupabaseClient()
        await supabase.from('questions').upsert(
          q.map((x: any) => ({
            id: x.id,
            assessment_id: x.assessmentId,
            type: x.type,
            content: x.content,
            options: x.options ?? null,
            correct_answers: x.correctAnswers ?? null,
            correct_answer: x.correctAnswer ?? null,
            partial_scoring_enabled: x.partialScoringEnabled ?? null,
            code_template: x.codeTemplate ?? null,
            segments: x.segments ?? null,
            buggy_code: x.buggyCode ?? null,
            bugs: x.bugs ?? null,
            rubric: x.rubric ?? null,
            ai_generated: x.aiGenerated ?? null,
            tags: x.tags ?? null,
            weight: x.weight ?? null,
          })),
        )
        setData((prev) => ({ ...prev, questions: q }))
      },
      setSubmissions: async (s) => {
        const supabase = createSupabaseClient()
        await supabase.from('submissions').upsert(
          s.map((x) => ({
            id: x.id,
            candidate_id: x.candidateId,
            assessment_id: x.assessmentId,
            answers: x.answers,
            status: x.status,
            total_score: x.totalScore ?? null,
            score_by_type: x.scoreByType ?? null,
            started_at: x.startedAt ?? null,
            submitted_at: x.submittedAt ?? null,
          })),
        )
        setData((prev) => ({ ...prev, submissions: s }))
      },
      setReviews: async (r) => {
        const supabase = createSupabaseClient()
        await supabase.from('reviews').upsert(
          r.map((x) => ({
            id: x.id,
            submission_id: x.submissionId,
            reviewer_id: x.reviewerId,
            ai_review: x.aiReview ?? null,
            manual_review: x.manualReview ?? null,
            final_score: x.finalScore ?? null,
          })),
        )
        setData((prev) => ({ ...prev, reviews: r }))
      },
      addDepartment: (d) => {
        const dep: Department = { id: uuid(), ...d }
        const supabase = createSupabaseClient()
        supabase.from('departments').insert({
          id: dep.id,
          name: dep.name,
          description: dep.description ?? null,
          skill_categories: dep.skillCategories ?? null,
        })
        setData((prev) => ({ ...prev, departments: [...prev.departments, dep] }))
        return dep
      },
      addRole: (r) => {
        const role: Role = { id: uuid(), ...r }
        const supabase = createSupabaseClient()
        supabase.from('roles').insert({
          id: role.id,
          department_id: role.departmentId,
          title: role.title,
          required_skills: role.requiredSkills,
        })
        setData((prev) => ({ ...prev, roles: [...prev.roles, role] }))
        return role
      },
      addCandidate: (c) => {
        const candidate: Candidate = { id: uuid(), status: 'invited', ...c }
        const supabase = createSupabaseClient()
        supabase.from('candidates').insert({
          id: candidate.id,
          name: candidate.name,
          email: candidate.email,
          department_id: candidate.departmentId,
          role_id: candidate.roleId,
          status: candidate.status,
        })
        setData((prev) => ({ ...prev, candidates: [...prev.candidates, candidate] }))
        return candidate
      },
      addAssessment: (a) => {
        const assessment: Assessment = { id: uuid(), ...a }
        const supabase = createSupabaseClient()
        supabase.from('assessments').insert({
          id: assessment.id,
          title: assessment.title,
          department_id: assessment.departmentId,
          role_id: assessment.roleId,
          question_config: assessment.questionConfig,
          config: assessment.config,
          template_name: assessment.templateName ?? null,
          version: assessment.version ?? null,
        })
        setData((prev) => ({ ...prev, assessments: [...prev.assessments, assessment] }))
        return assessment
      },
      addQuestion: (q) => {
        const question: Question = { id: uuid(), ...q } as Question
        const supabase = createSupabaseClient()
        supabase.from('questions').insert({
          id: question.id,
          assessment_id: (question as any).assessmentId,
          type: question.type,
          content: question.content,
          options: (question as any).options ?? null,
          correct_answers: (question as any).correctAnswers ?? null,
          correct_answer: (question as any).correctAnswer ?? null,
          partial_scoring_enabled: (question as any).partialScoringEnabled ?? null,
          code_template: (question as any).codeTemplate ?? null,
          segments: (question as any).segments ?? null,
          buggy_code: (question as any).buggyCode ?? null,
          bugs: (question as any).bugs ?? null,
          rubric: question.rubric ?? null,
          ai_generated: question.aiGenerated ?? null,
          tags: (question as any).tags ?? null,
          weight: (question as any).weight ?? null,
        })
        setData((prev) => ({ ...prev, questions: [...prev.questions, question] }))
        return question
      },
      upsertSubmission: (s) => {
        const supabase = createSupabaseClient()
        supabase.from('submissions').upsert({
          id: s.id,
          candidate_id: s.candidateId,
          assessment_id: s.assessmentId,
          answers: s.answers,
          status: s.status,
          total_score: s.totalScore ?? null,
          score_by_type: s.scoreByType ?? null,
          started_at: s.startedAt ?? null,
          submitted_at: s.submittedAt ?? null,
        })
        const idx = data.submissions.findIndex((x) => x.id === s.id)
        const next = [...data.submissions]
        if (idx >= 0) next[idx] = s
        else next.push(s)
        setData((prev) => ({ ...prev, submissions: next }))
        return s
      },
      login: (u) => {
        const user: User = { id: uuid(), ...u }
        localStorage.setItem(STORAGE_KEYS.currentUser, JSON.stringify(user))
        setCurrentUser(user)
        return user
      },
      logout: () => {
        localStorage.removeItem(STORAGE_KEYS.currentUser)
        setCurrentUser(null)
      },
    }),
    [data, bootstrapComplete, currentUser, write],
  )

  return React.createElement(StorageContext.Provider, { value: api }, children)
}

export function useStorage(): StorageContextType {
  const ctx = useContext(StorageContext)
  if (!ctx) {
    throw new Error('useStorage must be used within StorageProvider')
  }
  return ctx
}
