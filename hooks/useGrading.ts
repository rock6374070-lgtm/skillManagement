'use client'

import type { Assessment, Question, Submission } from '@/types/data'
import { aiEvaluateAnswer } from '@/hooks/useAI'

type ScoreAgg = { achieved: number; possible: number }

function getTypeKey(type: Question['type']): keyof Assessment['questionConfig'] | null {
  switch (type) {
    case 'MCQ':
      return 'mcq'
    case 'MCA':
      return 'mca'
    case 'CodeCompletion':
      return 'codeCompletion'
    case 'Debugging':
      return 'debugging'
    case 'FullCode':
      return 'fullCode'
    case 'CaseStudy':
      return 'caseStudy'
    case 'Practical':
      return 'practical'
    default:
      return null
  }
}

export async function gradeSubmission(input: {
  submission: Submission
  questions: Question[]
  assessment: Assessment
}): Promise<{ totalScore: number; scoreByType: Partial<Record<Question['type'], number>> }> {
  const { submission, questions, assessment } = input
  let totalPoints = 0
  let achievedPoints = 0
  const byType: Partial<Record<Question['type'], ScoreAgg>> = {}

  for (let i = 0; i < questions.length; i++) {
    const q = questions[i]
    const a = submission.answers[i]
    const typeKey = getTypeKey(q.type)
    const pointsPerQuestion = typeKey ? (assessment.questionConfig[typeKey]?.points ?? 0) : 0

    totalPoints += pointsPerQuestion

    const res = await aiEvaluateAnswer({ question: q, answer: a })
    const earned = (res.score / 100) * pointsPerQuestion
    achievedPoints += earned

    const currentAgg = byType[q.type] ?? { achieved: 0, possible: 0 }
    currentAgg.achieved += earned
    currentAgg.possible += pointsPerQuestion
    byType[q.type] = currentAgg
  }

  const totalScorePct = totalPoints > 0 ? (achievedPoints / totalPoints) * 100 : 0
  const scoreByTypePct: Partial<Record<Question['type'], number>> = {}
  (Object.entries(byType) as Array<[Question['type'], ScoreAgg]>).forEach(([type, agg]) => {
    scoreByTypePct[type] = agg.possible > 0 ? (agg.achieved / agg.possible) * 100 : 0
  })

  return { totalScore: totalScorePct, scoreByType: scoreByTypePct }
}
