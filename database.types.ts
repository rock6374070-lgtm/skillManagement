export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      assessments: {
        Row: {
          config: Json
          department_id: string | null
          id: string
          question_config: Json
          role_id: string | null
          template_name: string | null
          title: string
          version: string | null
        }
        Insert: {
          config: Json
          department_id?: string | null
          id?: string
          question_config: Json
          role_id?: string | null
          template_name?: string | null
          title: string
          version?: string | null
        }
        Update: {
          config?: Json
          department_id?: string | null
          id?: string
          question_config?: Json
          role_id?: string | null
          template_name?: string | null
          title?: string
          version?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "assessments_department_id_fkey"
            columns: ["department_id"]
            isOneToOne: false
            referencedRelation: "departments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "assessments_role_id_fkey"
            columns: ["role_id"]
            isOneToOne: false
            referencedRelation: "roles"
            referencedColumns: ["id"]
          },
        ]
      }
      candidates: {
        Row: {
          department_id: string | null
          email: string
          id: string
          name: string
          role_id: string | null
          status: Database["public"]["Enums"]["candidate_status"]
        }
        Insert: {
          department_id?: string | null
          email: string
          id?: string
          name: string
          role_id?: string | null
          status?: Database["public"]["Enums"]["candidate_status"]
        }
        Update: {
          department_id?: string | null
          email?: string
          id?: string
          name?: string
          role_id?: string | null
          status?: Database["public"]["Enums"]["candidate_status"]
        }
        Relationships: [
          {
            foreignKeyName: "candidates_department_id_fkey"
            columns: ["department_id"]
            isOneToOne: false
            referencedRelation: "departments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "candidates_role_id_fkey"
            columns: ["role_id"]
            isOneToOne: false
            referencedRelation: "roles"
            referencedColumns: ["id"]
          },
        ]
      }
      departments: {
        Row: {
          description: string | null
          id: string
          name: string
          skill_categories: Json | null
        }
        Insert: {
          description?: string | null
          id?: string
          name: string
          skill_categories?: Json | null
        }
        Update: {
          description?: string | null
          id?: string
          name?: string
          skill_categories?: Json | null
        }
        Relationships: []
      }
      questions: {
        Row: {
          ai_generated: boolean | null
          assessment_id: string | null
          buggy_code: string | null
          bugs: Json | null
          code_template: string | null
          content: string
          correct_answer: number | null
          correct_answers: Json | null
          id: string
          options: Json | null
          partial_scoring_enabled: boolean | null
          rubric: string | null
          segments: Json | null
          tags: Json | null
          type: Database["public"]["Enums"]["question_type"]
          weight: number | null
        }
        Insert: {
          ai_generated?: boolean | null
          assessment_id?: string | null
          buggy_code?: string | null
          bugs?: Json | null
          code_template?: string | null
          content: string
          correct_answer?: number | null
          correct_answers?: Json | null
          id?: string
          options?: Json | null
          partial_scoring_enabled?: boolean | null
          rubric?: string | null
          segments?: Json | null
          tags?: Json | null
          type: Database["public"]["Enums"]["question_type"]
          weight?: number | null
        }
        Update: {
          ai_generated?: boolean | null
          assessment_id?: string | null
          buggy_code?: string | null
          bugs?: Json | null
          code_template?: string | null
          content?: string
          correct_answer?: number | null
          correct_answers?: Json | null
          id?: string
          options?: Json | null
          partial_scoring_enabled?: boolean | null
          rubric?: string | null
          segments?: Json | null
          tags?: Json | null
          type?: Database["public"]["Enums"]["question_type"]
          weight?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "questions_assessment_id_fkey"
            columns: ["assessment_id"]
            isOneToOne: false
            referencedRelation: "assessments"
            referencedColumns: ["id"]
          },
        ]
      }
      reviews: {
        Row: {
          ai_review: Json | null
          final_score: number | null
          id: string
          manual_review: Json | null
          reviewer_id: string
          submission_id: string | null
        }
        Insert: {
          ai_review?: Json | null
          final_score?: number | null
          id?: string
          manual_review?: Json | null
          reviewer_id: string
          submission_id?: string | null
        }
        Update: {
          ai_review?: Json | null
          final_score?: number | null
          id?: string
          manual_review?: Json | null
          reviewer_id?: string
          submission_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "reviews_submission_id_fkey"
            columns: ["submission_id"]
            isOneToOne: false
            referencedRelation: "submissions"
            referencedColumns: ["id"]
          },
        ]
      }
      roles: {
        Row: {
          department_id: string | null
          id: string
          required_skills: Json
          title: string
        }
        Insert: {
          department_id?: string | null
          id?: string
          required_skills: Json
          title: string
        }
        Update: {
          department_id?: string | null
          id?: string
          required_skills?: Json
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "roles_department_id_fkey"
            columns: ["department_id"]
            isOneToOne: false
            referencedRelation: "departments"
            referencedColumns: ["id"]
          },
        ]
      }
      submissions: {
        Row: {
          answers: Json
          assessment_id: string | null
          candidate_id: string | null
          id: string
          score_by_type: Json | null
          started_at: string | null
          status: Database["public"]["Enums"]["submission_status"]
          submitted_at: string | null
          total_score: number | null
        }
        Insert: {
          answers: Json
          assessment_id?: string | null
          candidate_id?: string | null
          id?: string
          score_by_type?: Json | null
          started_at?: string | null
          status?: Database["public"]["Enums"]["submission_status"]
          submitted_at?: string | null
          total_score?: number | null
        }
        Update: {
          answers?: Json
          assessment_id?: string | null
          candidate_id?: string | null
          id?: string
          score_by_type?: Json | null
          started_at?: string | null
          status?: Database["public"]["Enums"]["submission_status"]
          submitted_at?: string | null
          total_score?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "submissions_assessment_id_fkey"
            columns: ["assessment_id"]
            isOneToOne: false
            referencedRelation: "assessments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "submissions_candidate_id_fkey"
            columns: ["candidate_id"]
            isOneToOne: false
            referencedRelation: "candidates"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      candidate_status: "active" | "invited" | "completed" | "inactive"
      question_type:
        | "MCQ"
        | "MCA"
        | "CodeCompletion"
        | "Debugging"
        | "FullCode"
        | "CaseStudy"
        | "Practical"
      submission_status: "in_progress" | "submitted" | "graded"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      candidate_status: ["active", "invited", "completed", "inactive"],
      question_type: [
        "MCQ",
        "MCA",
        "CodeCompletion",
        "Debugging",
        "FullCode",
        "CaseStudy",
        "Practical",
      ],
      submission_status: ["in_progress", "submitted", "graded"],
    },
  },
} as const
