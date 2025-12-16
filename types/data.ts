export type RoleType = 'Admin' | 'Manager' | 'Assessor' | 'Candidate'

export type Difficulty = 'Beginner' | 'Intermediate' | 'Advanced' | 'Expert'

export type QuestionType =
  | 'MCQ'
  | 'MCA'
  | 'CodeCompletion'
  | 'Debugging'
  | 'FullCode'
  | 'CaseStudy'
  | 'Practical'

export interface User {
  id: string
  name: string
  email: string
  role: RoleType
  departmentId?: string
  roleId?: string
}

export interface Department {
  id: string
  name: string
  description?: string
  skillCategories?: string[]
}

export interface Role {
  id: string
  departmentId: string
  title: string
  requiredSkills: string[]
}

export interface Candidate {
  id: string
  name: string
  email: string
  departmentId: string
  roleId: string
  status: 'active' | 'invited' | 'completed' | 'inactive'
}

export interface QuestionConfigItem {
  count: number
  points: number
  partialScoring?: boolean
  segments?: number
}

export interface AssessmentConfig {
  timeLimit: number // minutes
  passingScore: number // percentage
  difficulty: Difficulty
  startAt?: string
  dueAt?: string
}

export interface Assessment {
  id: string
  title: string
  departmentId: string
  roleId: string
  questionConfig: {
    mcq?: QuestionConfigItem
    mca?: QuestionConfigItem
    codeCompletion?: QuestionConfigItem
    debugging?: QuestionConfigItem
    fullCode?: QuestionConfigItem
    caseStudy?: QuestionConfigItem
    practical?: QuestionConfigItem
  }
  config: AssessmentConfig
  templateName?: string
  version?: string
}

export interface QuestionBase {
  id: string
  assessmentId: string
  type: QuestionType
  content: string
  rubric?: string
  aiGenerated?: boolean
  tags?: string[]
  weight?: number
}

export interface MCQQuestion extends QuestionBase {
  type: 'MCQ'
  options: string[]
  correctAnswer: number // index of correct option
}

export interface MCAQuestion extends QuestionBase {
  type: 'MCA'
  options: string[]
  correctAnswers: number[] // indexes of correct options
  partialScoringEnabled?: boolean
}

export interface CodeSegment {
  id: string
  answer: string
  points: number
}

export interface CodeCompletionQuestion extends QuestionBase {
  type: 'CodeCompletion'
  codeTemplate: string
  segments: CodeSegment[]
}

export interface DebugBug {
  line: number
  description: string
  fix: string
}

export interface DebuggingQuestion extends QuestionBase {
  type: 'Debugging'
  buggyCode: string
  bugs: DebugBug[]
}

export interface FullCodeQuestion extends QuestionBase {
  type: 'FullCode'
  prompt: string
  testCases?: { input: string; expectedOutput: string }[]
}

export interface CaseStudyQuestion extends QuestionBase {
  type: 'CaseStudy'
  scenario: string
}

export interface PracticalQuestion extends QuestionBase {
  type: 'Practical'
  instructions: string
  allowedFileTypes?: string[]
}

export type Question =
  | MCQQuestion
  | MCAQuestion
  | CodeCompletionQuestion
  | DebuggingQuestion
  | FullCodeQuestion
  | CaseStudyQuestion
  | PracticalQuestion

export interface SubmissionAnswerBase {
  questionId: string
  type: QuestionType
}

export interface MCQAnswer extends SubmissionAnswerBase {
  type: 'MCQ'
  selectedOption: number | null
  score?: number
}

export interface MCAAnswer extends SubmissionAnswerBase {
  type: 'MCA'
  selectedOptions: number[]
  partialScore?: number
}

export interface CodeCompletionAnswer extends SubmissionAnswerBase {
  type: 'CodeCompletion'
  segmentAnswers: { segmentId: string; code: string; score?: number }[]
}

export interface DebuggingAnswer extends SubmissionAnswerBase {
  type: 'Debugging'
  identifiedBugs: DebugBug[]
  fixes: string[]
  debugScore?: { foundScore?: number; fixScore?: number; total?: number }
}

export interface FullCodeAnswer extends SubmissionAnswerBase {
  type: 'FullCode'
  code: string
  results?: { passed: number; total: number }
}

export interface CaseStudyAnswer extends SubmissionAnswerBase {
  type: 'CaseStudy'
  response: string
}

export interface PracticalAnswer extends SubmissionAnswerBase {
  type: 'Practical'
  fileName?: string
  fileContentBase64?: string
}

export type SubmissionAnswer =
  | MCQAnswer
  | MCAAnswer
  | CodeCompletionAnswer
  | DebuggingAnswer
  | FullCodeAnswer
  | CaseStudyAnswer
  | PracticalAnswer

export interface Submission {
  id: string
  candidateId: string
  assessmentId: string
  answers: SubmissionAnswer[]
  status: 'in_progress' | 'submitted' | 'graded'
  totalScore?: number
  scoreByType?: Partial<Record<QuestionType, number>>
  startedAt?: string
  submittedAt?: string
}

export interface Review {
  id: string
  submissionId: string
  reviewerId: string
  aiReview?: {
    score: number
    confidence: number
    feedback: string
    breakdown?: Record<string, number>
  }
  manualReview?: {
    score?: number
    feedback?: string
    override?: boolean
  }
  finalScore?: number
}

export interface StorageShape {
  departments: Department[]
  roles: Role[]
  candidates: Candidate[]
  assessments: Assessment[]
  questions: Question[]
  submissions: Submission[]
  reviews: Review[]
}
