export type Difficulty = 'Beginner' | 'Intermediate' | 'Advanced' | 'Expert'
export type QuestionType =
  | 'MCQ'
  | 'MCA'
  | 'CodeCompletion'
  | 'Debugging'
  | 'FullCode'
  | 'CaseStudy'
  | 'Practical'

export type QuestionGenerationParams = {
  count: number
  difficulty: Difficulty
  questionType: QuestionType
  roleTitle: string
  departmentName: string
  skillAreas: string[]
  segmentCount?: number
  bugCount?: number
}

export type AnswerEvaluationParams = {
  questionType: QuestionType
  question: string
  rubric: string
  candidateAnswer: unknown
}

export function buildQuestionGenerationPrompt(p: QuestionGenerationParams): string {
  return `
Generate ${p.count} ${p.difficulty} level ${p.questionType} questions for a ${p.roleTitle} 
position in ${p.departmentName}. Focus on ${p.skillAreas.join(', ')}.

Question Type Specific Requirements:
- MCQ: Single correct answer with 4 options, clear distractor options
- MCA: Multiple correct answers (2-4 correct out of 5-6 options), enable partial scoring
- Code Completion: Provide ${p.segmentCount ?? 3} blank segments in working code, with solution for each
- Debugging: Include ${p.bugCount ?? 3} realistic bugs in provided code with line numbers and fixes
- Full Code: Complete problem with test cases and expected output
- Case Study: Clear scenario and rubric
- Practical: Real-world hands-on task, allowed file types

Output strictly valid JSON with this shape:
{
  "questions": Array<
    | {
        "type": "MCQ",
        "content": string,
        "options": [string, string, string, string],
        "correctAnswer": number,
        "rubric": string,
        "tags": string[]
      }
    | {
        "type": "MCA",
        "content": string,
        "options": string[],
        "correctAnswers": number[],
        "partialScoringEnabled": true,
        "rubric": string,
        "tags": string[]
      }
    | {
        "type": "CodeCompletion",
        "content": string,
        "codeTemplate": string,
        "segments": Array<{ "id": string, "answer": string, "points": number }>,
        "rubric": string,
        "tags": string[]
      }
    | {
        "type": "Debugging",
        "content": string,
        "buggyCode": string,
        "bugs": Array<{ "line": number, "description": string, "fix": string }>,
        "rubric": string,
        "tags": string[]
      }
    | {
        "type": "FullCode",
        "content": string,
        "prompt": string,
        "testCases": Array<{ "input": string, "expectedOutput": string }>,
        "rubric": string,
        "tags": string[]
      }
    | {
        "type": "CaseStudy",
        "content": string,
        "scenario": string,
        "rubric": string,
        "tags": string[]
      }
    | {
        "type": "Practical",
        "content": string,
        "instructions": string,
        "allowedFileTypes": string[],
        "rubric": string,
        "tags": string[]
      }
  >
}
Ensure the JSON is the only content in the response.`
}

export function buildAnswerEvaluationPrompt(p: AnswerEvaluationParams): string {
  return `
Evaluate this candidate's answer:
Question Type: ${p.questionType}
Question: ${p.question}
Rubric: ${p.rubric}
Answer: ${JSON.stringify(p.candidateAnswer)}

Type-Specific Evaluation:
- MCQ: Correct/Incorrect (0 or 100)
- MCA: Apply partial scoring formula
- Code Completion: Evaluate each segment independently, provide score per segment
- Debugging: Score bug identification (50%) and fix correctness (50%) separately
- Full Code: Assess correctness, efficiency, code quality, edge case handling
- Case Study: Assess clarity, structure, depth and alignment to rubric
- Practical: Assess instructions adherence, file types, completeness

Partial Scoring Logic:
- MCA: (Correct selections - Incorrect selections) / Total correct answers
- Code Completion: Average score across all segments
- Debugging: (Bugs found / Total bugs) * 50% + (Fixes correct / Total bugs) * 50%

Output strictly valid JSON with this shape:
{
  "score": number, // 0-100
  "confidence": number, // 0-1
  "feedback": string,
  "breakdown": Record<string, number>,
  "segmentScores": number[],
  "strengths": string[],
  "improvements": string[]
}
Ensure the JSON is the only content in the response.`
}
