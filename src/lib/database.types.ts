// Supabase şemasından üretilen tipler. Elle düzenleme; şema değişince yeniden üret (docs/03 bölüm 10).
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
  public: {
    Tables: {
      application_notes: {
        Row: {
          application_id: string
          note: string
          updated_at: string
        }
        Insert: {
          application_id: string
          note?: string
          updated_at?: string
        }
        Update: {
          application_id?: string
          note?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "application_notes_application_id_fkey"
            columns: ["application_id"]
            isOneToOne: true
            referencedRelation: "applications"
            referencedColumns: ["id"]
          },
        ]
      }
      applications: {
        Row: {
          candidate_id: string
          cover_letter: string | null
          created_at: string
          cv_version_id: string
          id: string
          interview_at: string | null
          job_id: string
          job_snapshot: Json
          reasons: string[]
          request_id: string
          result: Database["public"]["Enums"]["application_result"] | null
          stage: Database["public"]["Enums"]["application_stage"]
          updated_at: string
        }
        Insert: {
          candidate_id: string
          cover_letter?: string | null
          created_at?: string
          cv_version_id: string
          id?: string
          interview_at?: string | null
          job_id: string
          job_snapshot: Json
          reasons?: string[]
          request_id: string
          result?: Database["public"]["Enums"]["application_result"] | null
          stage?: Database["public"]["Enums"]["application_stage"]
          updated_at?: string
        }
        Update: {
          candidate_id?: string
          cover_letter?: string | null
          created_at?: string
          cv_version_id?: string
          id?: string
          interview_at?: string | null
          job_id?: string
          job_snapshot?: Json
          reasons?: string[]
          request_id?: string
          result?: Database["public"]["Enums"]["application_result"] | null
          stage?: Database["public"]["Enums"]["application_stage"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "applications_candidate_id_fkey"
            columns: ["candidate_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "applications_cv_version_id_fkey"
            columns: ["cv_version_id"]
            isOneToOne: false
            referencedRelation: "cv_versions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "applications_job_id_fkey"
            columns: ["job_id"]
            isOneToOne: false
            referencedRelation: "jobs"
            referencedColumns: ["id"]
          },
        ]
      }
      candidate_profiles: {
        Row: {
          city: string | null
          created_at: string
          goals: string[]
          onboarding_done: boolean
          remote_ok: boolean
          search_status: Database["public"]["Enums"]["search_status"] | null
          target_role: string | null
          updated_at: string
          user_id: string
          work_types: Database["public"]["Enums"]["work_type"][]
        }
        Insert: {
          city?: string | null
          created_at?: string
          goals?: string[]
          onboarding_done?: boolean
          remote_ok?: boolean
          search_status?: Database["public"]["Enums"]["search_status"] | null
          target_role?: string | null
          updated_at?: string
          user_id: string
          work_types?: Database["public"]["Enums"]["work_type"][]
        }
        Update: {
          city?: string | null
          created_at?: string
          goals?: string[]
          onboarding_done?: boolean
          remote_ok?: boolean
          search_status?: Database["public"]["Enums"]["search_status"] | null
          target_role?: string | null
          updated_at?: string
          user_id?: string
          work_types?: Database["public"]["Enums"]["work_type"][]
        }
        Relationships: [
          {
            foreignKeyName: "candidate_profiles_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      companies: {
        Row: {
          about: string | null
          city: string
          created_at: string
          id: string
          is_demo: boolean
          name: string
          owner_id: string | null
          sector: string
          updated_at: string
          website: string | null
        }
        Insert: {
          about?: string | null
          city: string
          created_at?: string
          id?: string
          is_demo?: boolean
          name: string
          owner_id?: string | null
          sector: string
          updated_at?: string
          website?: string | null
        }
        Update: {
          about?: string | null
          city?: string
          created_at?: string
          id?: string
          is_demo?: boolean
          name?: string
          owner_id?: string | null
          sector?: string
          updated_at?: string
          website?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "companies_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      cv_files: {
        Row: {
          created_at: string
          error: string | null
          file_name: string
          id: string
          mime_type: string
          owner_id: string
          size_bytes: number
          status: Database["public"]["Enums"]["file_status"]
          storage_path: string
        }
        Insert: {
          created_at?: string
          error?: string | null
          file_name: string
          id?: string
          mime_type: string
          owner_id: string
          size_bytes: number
          status?: Database["public"]["Enums"]["file_status"]
          storage_path: string
        }
        Update: {
          created_at?: string
          error?: string | null
          file_name?: string
          id?: string
          mime_type?: string
          owner_id?: string
          size_bytes?: number
          status?: Database["public"]["Enums"]["file_status"]
          storage_path?: string
        }
        Relationships: [
          {
            foreignKeyName: "cv_files_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      cv_versions: {
        Row: {
          content: Json
          created_at: string
          cv_id: string
          id: string
          label: string
          owner_id: string
          reason: Database["public"]["Enums"]["cv_version_reason"]
          request_id: string
          source_file_id: string | null
          version_no: number
        }
        Insert: {
          content: Json
          created_at?: string
          cv_id: string
          id?: string
          label: string
          owner_id: string
          reason: Database["public"]["Enums"]["cv_version_reason"]
          request_id: string
          source_file_id?: string | null
          version_no: number
        }
        Update: {
          content?: Json
          created_at?: string
          cv_id?: string
          id?: string
          label?: string
          owner_id?: string
          reason?: Database["public"]["Enums"]["cv_version_reason"]
          request_id?: string
          source_file_id?: string | null
          version_no?: number
        }
        Relationships: [
          {
            foreignKeyName: "cv_versions_cv_id_fkey"
            columns: ["cv_id"]
            isOneToOne: false
            referencedRelation: "cvs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cv_versions_kaynak_dosya"
            columns: ["source_file_id"]
            isOneToOne: false
            referencedRelation: "cv_files"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cv_versions_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      cvs: {
        Row: {
          created_at: string
          id: string
          is_main: boolean
          job_id: string | null
          label: string
          latest_version: number
          owner_id: string
          source_version_id: string | null
          updated_at: string
        }
        Insert: {
          created_at?: string
          id?: string
          is_main: boolean
          job_id?: string | null
          label: string
          latest_version?: number
          owner_id: string
          source_version_id?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          is_main?: boolean
          job_id?: string | null
          label?: string
          latest_version?: number
          owner_id?: string
          source_version_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "cvs_job_id_fkey"
            columns: ["job_id"]
            isOneToOne: false
            referencedRelation: "jobs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cvs_kaynak_surum"
            columns: ["source_version_id"]
            isOneToOne: false
            referencedRelation: "cv_versions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cvs_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      jobs: {
        Row: {
          added_by: string | null
          apply_method: Database["public"]["Enums"]["apply_method"]
          city: string
          company_id: string
          created_at: string
          deadline: string | null
          external_id: string | null
          first_published_at: string | null
          id: string
          is_demo: boolean
          preferred: string[]
          request_id: string | null
          requirements: string[]
          sector: string
          source_type: Database["public"]["Enums"]["job_source"]
          source_url: string | null
          status: Database["public"]["Enums"]["job_status"]
          tasks: string[]
          title: string
          updated_at: string
          work_mode: Database["public"]["Enums"]["work_mode"]
          work_type: Database["public"]["Enums"]["work_type"]
        }
        Insert: {
          added_by?: string | null
          apply_method?: Database["public"]["Enums"]["apply_method"]
          city: string
          company_id: string
          created_at?: string
          deadline?: string | null
          external_id?: string | null
          first_published_at?: string | null
          id?: string
          is_demo?: boolean
          preferred?: string[]
          request_id?: string | null
          requirements?: string[]
          sector: string
          source_type?: Database["public"]["Enums"]["job_source"]
          source_url?: string | null
          status?: Database["public"]["Enums"]["job_status"]
          tasks?: string[]
          title: string
          updated_at?: string
          work_mode: Database["public"]["Enums"]["work_mode"]
          work_type: Database["public"]["Enums"]["work_type"]
        }
        Update: {
          added_by?: string | null
          apply_method?: Database["public"]["Enums"]["apply_method"]
          city?: string
          company_id?: string
          created_at?: string
          deadline?: string | null
          external_id?: string | null
          first_published_at?: string | null
          id?: string
          is_demo?: boolean
          preferred?: string[]
          request_id?: string | null
          requirements?: string[]
          sector?: string
          source_type?: Database["public"]["Enums"]["job_source"]
          source_url?: string | null
          status?: Database["public"]["Enums"]["job_status"]
          tasks?: string[]
          title?: string
          updated_at?: string
          work_mode?: Database["public"]["Enums"]["work_mode"]
          work_type?: Database["public"]["Enums"]["work_type"]
        }
        Relationships: [
          {
            foreignKeyName: "jobs_added_by_fkey"
            columns: ["added_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "jobs_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      match_runs: {
        Row: {
          created_at: string
          cv_version_id: string | null
          id: string
          owner_id: string
          preferences: Json
          relaxed: Json
          request_id: string
          results: Json
        }
        Insert: {
          created_at?: string
          cv_version_id?: string | null
          id?: string
          owner_id: string
          preferences: Json
          relaxed?: Json
          request_id: string
          results: Json
        }
        Update: {
          created_at?: string
          cv_version_id?: string | null
          id?: string
          owner_id?: string
          preferences?: Json
          relaxed?: Json
          request_id?: string
          results?: Json
        }
        Relationships: [
          {
            foreignKeyName: "match_runs_cv_version_id_fkey"
            columns: ["cv_version_id"]
            isOneToOne: false
            referencedRelation: "cv_versions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "match_runs_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      plan_limits: {
        Row: {
          feature: Database["public"]["Enums"]["credit_feature"]
          monthly_limit: number
          plan: Database["public"]["Enums"]["plan_id"]
        }
        Insert: {
          feature: Database["public"]["Enums"]["credit_feature"]
          monthly_limit: number
          plan: Database["public"]["Enums"]["plan_id"]
        }
        Update: {
          feature?: Database["public"]["Enums"]["credit_feature"]
          monthly_limit?: number
          plan?: Database["public"]["Enums"]["plan_id"]
        }
        Relationships: [

        ]
      }
      profiles: {
        Row: {
          created_at: string
          email: string
          full_name: string
          id: string
          role: Database["public"]["Enums"]["user_role"]
          updated_at: string
        }
        Insert: {
          created_at?: string
          email: string
          full_name: string
          id: string
          role: Database["public"]["Enums"]["user_role"]
          updated_at?: string
        }
        Update: {
          created_at?: string
          email?: string
          full_name?: string
          id?: string
          role?: Database["public"]["Enums"]["user_role"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "profiles_id_fkey"
            columns: ["id"]
            isOneToOne: true
            referencedRelation: "auth.users"
            referencedColumns: ["id"]
          },
        ]
      }
      tracking: {
        Row: {
          application_id: string | null
          archived: boolean
          created_at: string
          cv_version_id: string | null
          id: string
          interview_at: string | null
          job_id: string
          note: string | null
          owner_id: string
          status: Database["public"]["Enums"]["track_status"]
          updated_at: string
        }
        Insert: {
          application_id?: string | null
          archived?: boolean
          created_at?: string
          cv_version_id?: string | null
          id?: string
          interview_at?: string | null
          job_id: string
          note?: string | null
          owner_id: string
          status?: Database["public"]["Enums"]["track_status"]
          updated_at?: string
        }
        Update: {
          application_id?: string | null
          archived?: boolean
          created_at?: string
          cv_version_id?: string | null
          id?: string
          interview_at?: string | null
          job_id?: string
          note?: string | null
          owner_id?: string
          status?: Database["public"]["Enums"]["track_status"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "tracking_application_id_fkey"
            columns: ["application_id"]
            isOneToOne: true
            referencedRelation: "applications"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tracking_cv_version_id_fkey"
            columns: ["cv_version_id"]
            isOneToOne: false
            referencedRelation: "cv_versions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tracking_job_id_fkey"
            columns: ["job_id"]
            isOneToOne: false
            referencedRelation: "jobs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tracking_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      usage_events: {
        Row: {
          created_at: string
          feature: Database["public"]["Enums"]["credit_feature"]
          id: number
          kind: Database["public"]["Enums"]["usage_kind"]
          owner_id: string
          period_id: string
          ref_id: string | null
          request_id: string
        }
        Insert: {
          created_at?: string
          feature: Database["public"]["Enums"]["credit_feature"]
          id?: never
          kind: Database["public"]["Enums"]["usage_kind"]
          owner_id: string
          period_id: string
          ref_id?: string | null
          request_id: string
        }
        Update: {
          created_at?: string
          feature?: Database["public"]["Enums"]["credit_feature"]
          id?: never
          kind?: Database["public"]["Enums"]["usage_kind"]
          owner_id?: string
          period_id?: string
          ref_id?: string | null
          request_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "usage_events_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "usage_events_period_id_fkey"
            columns: ["period_id"]
            isOneToOne: false
            referencedRelation: "usage_periods"
            referencedColumns: ["id"]
          },
        ]
      }
      usage_periods: {
        Row: {
          created_at: string
          ends_at: string
          id: string
          next_plan: Database["public"]["Enums"]["plan_id"] | null
          owner_id: string
          plan: Database["public"]["Enums"]["plan_id"]
          source: Database["public"]["Enums"]["period_source"]
          starts_at: string
        }
        Insert: {
          created_at?: string
          ends_at: string
          id?: string
          next_plan?: Database["public"]["Enums"]["plan_id"] | null
          owner_id: string
          plan: Database["public"]["Enums"]["plan_id"]
          source: Database["public"]["Enums"]["period_source"]
          starts_at: string
        }
        Update: {
          created_at?: string
          ends_at?: string
          id?: string
          next_plan?: Database["public"]["Enums"]["plan_id"] | null
          owner_id?: string
          plan?: Database["public"]["Enums"]["plan_id"]
          source?: Database["public"]["Enums"]["period_source"]
          starts_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "usage_periods_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      apply_to_job: {
        Args: {
          p_job_id: string
          p_cv_version_id: string
          p_request_id: string
          p_cover_letter?: string
        }
        Returns: {
          candidate_id: string
          cover_letter: string | null
          created_at: string
          cv_version_id: string
          id: string
          interview_at: string | null
          job_id: string
          job_snapshot: Json
          reasons: string[]
          request_id: string
          result: Database["public"]["Enums"]["application_result"] | null
          stage: Database["public"]["Enums"]["application_stage"]
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "applications"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      choose_plan: {
        Args: {
          p_plan: Database["public"]["Enums"]["plan_id"]
        }
        Returns: {
          created_at: string
          ends_at: string
          id: string
          next_plan: Database["public"]["Enums"]["plan_id"] | null
          owner_id: string
          plan: Database["public"]["Enums"]["plan_id"]
          source: Database["public"]["Enums"]["period_source"]
          starts_at: string
        }
        SetofOptions: {
          from: "*"
          to: "usage_periods"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      record_match_run: {
        Args: {
          p_request_id: string
          p_cv_version_id: string
          p_preferences: Json
          p_results: Json
        }
        Returns: {
          created_at: string
          cv_version_id: string | null
          id: string
          owner_id: string
          preferences: Json
          relaxed: Json
          request_id: string
          results: Json
        }
        SetofOptions: {
          from: "*"
          to: "match_runs"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      remaining_usage: {
        Args: never
        Returns: {
          feature: Database["public"]["Enums"]["credit_feature"]
          monthly_limit: number
          used: number
          remaining: number
          plan: Database["public"]["Enums"]["plan_id"]
          next_plan: Database["public"]["Enums"]["plan_id"]
          period_start: string
          period_end: string
        }[]
      }
      save_cv_version: {
        Args: {
          p_content: Json
          p_request_id: string
          p_reason?: Database["public"]["Enums"]["cv_version_reason"]
          p_cv_id?: string
          p_job_id?: string
          p_label?: string
        }
        Returns: {
          content: Json
          created_at: string
          cv_id: string
          id: string
          label: string
          owner_id: string
          reason: Database["public"]["Enums"]["cv_version_reason"]
          request_id: string
          source_file_id: string | null
          version_no: number
        }
        SetofOptions: {
          from: "*"
          to: "cv_versions"
          isOneToOne: true
          isSetofReturn: false
        }
      }
    }
    Enums: {
      application_result: "olumlu" | "olumsuz"
      application_stage: "yeni" | "incelemede" | "mulakat" | "sonuclandi" | "geri-cekildi"
      apply_method: "platform" | "dis-baglanti"
      credit_feature: "eslestirme" | "cv-analizi" | "fix-onerisi" | "ilana-ozel-cv" | "on-yazi"
      cv_version_reason: "form" | "yukleme" | "oneri" | "geri-donus" | "ilana-ozel"
      file_status: "bekliyor" | "isleniyor" | "islendi" | "hata"
      job_source: "platform" | "dis-manuel" | "dis-otomatik"
      job_status: "taslak" | "yayinda" | "incelemede" | "kapali"
      period_source: "ucretsiz" | "demo" | "odeme"
      plan_id: "ucretsiz" | "pro"
      search_status: "aktif" | "bakiniyor" | "henuz-degil"
      track_status: "kaydedildi" | "hazirlaniyor" | "basvuruldu" | "mulakat" | "sonuclandi"
      usage_kind: "dogrudan" | "ayrildi" | "kesinlesti" | "iade"
      user_role: "aday" | "isveren"
      work_mode: "yerinde" | "hibrit" | "uzaktan"
      work_type: "staj" | "tam-zamanli" | "yari-zamanli"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type PublicSchema = Database["public"]

export type Tables<T extends keyof PublicSchema["Tables"]> = PublicSchema["Tables"][T]["Row"]
export type TablesInsert<T extends keyof PublicSchema["Tables"]> = PublicSchema["Tables"][T]["Insert"]
export type TablesUpdate<T extends keyof PublicSchema["Tables"]> = PublicSchema["Tables"][T]["Update"]
export type Enums<T extends keyof PublicSchema["Enums"]> = PublicSchema["Enums"][T]

export const Constants = {
  public: {
    Enums: {
      application_result: ["olumlu", "olumsuz"],
      application_stage: ["yeni", "incelemede", "mulakat", "sonuclandi", "geri-cekildi"],
      apply_method: ["platform", "dis-baglanti"],
      credit_feature: ["eslestirme", "cv-analizi", "fix-onerisi", "ilana-ozel-cv", "on-yazi"],
      cv_version_reason: ["form", "yukleme", "oneri", "geri-donus", "ilana-ozel"],
      file_status: ["bekliyor", "isleniyor", "islendi", "hata"],
      job_source: ["platform", "dis-manuel", "dis-otomatik"],
      job_status: ["taslak", "yayinda", "incelemede", "kapali"],
      period_source: ["ucretsiz", "demo", "odeme"],
      plan_id: ["ucretsiz", "pro"],
      search_status: ["aktif", "bakiniyor", "henuz-degil"],
      track_status: ["kaydedildi", "hazirlaniyor", "basvuruldu", "mulakat", "sonuclandi"],
      usage_kind: ["dogrudan", "ayrildi", "kesinlesti", "iade"],
      user_role: ["aday", "isveren"],
      work_mode: ["yerinde", "hibrit", "uzaktan"],
      work_type: ["staj", "tam-zamanli", "yari-zamanli"],
    },
  },
} as const

