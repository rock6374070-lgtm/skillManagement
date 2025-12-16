BEGIN;

-- Ensure pgcrypto for gen_random_uuid
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Create enums via DO blocks
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'question_type') THEN
    CREATE TYPE question_type AS ENUM ('MCQ','MCA','CodeCompletion','Debugging','FullCode','CaseStudy','Practical');
  END IF;
END$$;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'submission_status') THEN
    CREATE TYPE submission_status AS ENUM ('in_progress','submitted','graded');
  END IF;
END$$;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'candidate_status') THEN
    CREATE TYPE candidate_status AS ENUM ('active','invited','completed','inactive');
  END IF;
END$$;

-- Core tables
CREATE TABLE IF NOT EXISTS departments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text,
  skill_categories jsonb
);

CREATE TABLE IF NOT EXISTS roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  department_id uuid REFERENCES departments(id) ON DELETE CASCADE,
  title text NOT NULL,
  required_skills jsonb NOT NULL
);

CREATE TABLE IF NOT EXISTS candidates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  email text NOT NULL UNIQUE,
  department_id uuid REFERENCES departments(id) ON DELETE SET NULL,
  role_id uuid REFERENCES roles(id) ON DELETE SET NULL,
  status candidate_status NOT NULL DEFAULT 'invited'
);

CREATE TABLE IF NOT EXISTS assessments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  department_id uuid REFERENCES departments(id) ON DELETE SET NULL,
  role_id uuid REFERENCES roles(id) ON DELETE SET NULL,
  question_config jsonb NOT NULL,
  config jsonb NOT NULL,
  template_name text,
  version text
);

CREATE TABLE IF NOT EXISTS questions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  assessment_id uuid REFERENCES assessments(id) ON DELETE CASCADE,
  type question_type NOT NULL,
  content text NOT NULL,
  options jsonb,
  correct_answers jsonb,
  correct_answer int,
  partial_scoring_enabled boolean,
  code_template text,
  segments jsonb,
  buggy_code text,
  bugs jsonb,
  rubric text,
  ai_generated boolean DEFAULT false,
  tags jsonb,
  weight int
);

CREATE TABLE IF NOT EXISTS submissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  candidate_id uuid REFERENCES candidates(id) ON DELETE CASCADE,
  assessment_id uuid REFERENCES assessments(id) ON DELETE CASCADE,
  answers jsonb NOT NULL,
  status submission_status NOT NULL DEFAULT 'in_progress',
  total_score numeric,
  score_by_type jsonb,
  started_at timestamptz DEFAULT now(),
  submitted_at timestamptz
);

CREATE TABLE IF NOT EXISTS reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  submission_id uuid REFERENCES submissions(id) ON DELETE CASCADE,
  reviewer_id text NOT NULL,
  ai_review jsonb,
  manual_review jsonb,
  final_score numeric
);

-- Enable RLS
ALTER TABLE departments ENABLE ROW LEVEL SECURITY;
ALTER TABLE roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE candidates ENABLE ROW LEVEL SECURITY;
ALTER TABLE assessments ENABLE ROW LEVEL SECURITY;
ALTER TABLE questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;

-- Permissive demo policies
CREATE POLICY departments_select ON departments FOR SELECT USING (true);
CREATE POLICY departments_insert ON departments FOR INSERT WITH CHECK (true);
CREATE POLICY departments_update ON departments FOR UPDATE USING (true);
CREATE POLICY departments_delete ON departments FOR DELETE USING (true);

CREATE POLICY roles_select ON roles FOR SELECT USING (true);
CREATE POLICY roles_insert ON roles FOR INSERT WITH CHECK (true);
CREATE POLICY roles_update ON roles FOR UPDATE USING (true);
CREATE POLICY roles_delete ON roles FOR DELETE USING (true);

CREATE POLICY candidates_select ON candidates FOR SELECT USING (true);
CREATE POLICY candidates_insert ON candidates FOR INSERT WITH CHECK (true);
CREATE POLICY candidates_update ON candidates FOR UPDATE USING (true);
CREATE POLICY candidates_delete ON candidates FOR DELETE USING (true);

CREATE POLICY assessments_select ON assessments FOR SELECT USING (true);
CREATE POLICY assessments_insert ON assessments FOR INSERT WITH CHECK (true);
CREATE POLICY assessments_update ON assessments FOR UPDATE USING (true);
CREATE POLICY assessments_delete ON assessments FOR DELETE USING (true);

CREATE POLICY questions_select ON questions FOR SELECT USING (true);
CREATE POLICY questions_insert ON questions FOR INSERT WITH CHECK (true);
CREATE POLICY questions_update ON questions FOR UPDATE USING (true);
CREATE POLICY questions_delete ON questions FOR DELETE USING (true);

CREATE POLICY submissions_select ON submissions FOR SELECT USING (true);
CREATE POLICY submissions_insert ON submissions FOR INSERT WITH CHECK (true);
CREATE POLICY submissions_update ON submissions FOR UPDATE USING (true);
CREATE POLICY submissions_delete ON submissions FOR DELETE USING (true);

CREATE POLICY reviews_select ON reviews FOR SELECT USING (true);
CREATE POLICY reviews_insert ON reviews FOR INSERT WITH CHECK (true);
CREATE POLICY reviews_update ON reviews FOR UPDATE USING (true);
CREATE POLICY reviews_delete ON reviews FOR DELETE USING (true);

COMMIT;