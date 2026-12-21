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
    PostgrestVersion: "13.0.5"
  }
  public: {
    Tables: {
      chat_sessions: {
        Row: {
          created_at: string
          id: string
          persona: string
          title: string | null
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          persona?: string
          title?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          persona?: string
          title?: string | null
          user_id?: string
        }
        Relationships: []
      }
      crisis_flags: {
        Row: {
          created_at: string
          id: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          user_id?: string
        }
        Relationships: []
      }
      custom_recovery_plans: {
        Row: {
          addiction_label: string | null
          ai_plan: string | null
          created_at: string
          description: string
          id: string
          updated_at: string
          user_id: string
        }
        Insert: {
          addiction_label?: string | null
          ai_plan?: string | null
          created_at?: string
          description: string
          id?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          addiction_label?: string | null
          ai_plan?: string | null
          created_at?: string
          description?: string
          id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      journal_entries: {
        Row: {
          ai_insight: string | null
          content: string
          created_at: string
          id: string
          mood_tag: string | null
          user_id: string
        }
        Insert: {
          ai_insight?: string | null
          content: string
          created_at?: string
          id?: string
          mood_tag?: string | null
          user_id: string
        }
        Update: {
          ai_insight?: string | null
          content?: string
          created_at?: string
          id?: string
          mood_tag?: string | null
          user_id?: string
        }
        Relationships: []
      }
      messages: {
        Row: {
          content: string
          created_at: string
          id: string
          role: string
          session_id: string
        }
        Insert: {
          content: string
          created_at?: string
          id?: string
          role: string
          session_id: string
        }
        Update: {
          content?: string
          created_at?: string
          id?: string
          role?: string
          session_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "messages_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "chat_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      moods: {
        Row: {
          created_at: string
          id: string
          mood_emoji: string
          mood_label: string
          mood_value: number
          note: string | null
          user_id: string | null
        }
        Insert: {
          created_at?: string
          id?: string
          mood_emoji: string
          mood_label: string
          mood_value: number
          note?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          mood_emoji?: string
          mood_label?: string
          mood_value?: number
          note?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      recovery_chat_sessions: {
        Row: {
          addiction_type: string
          created_at: string
          id: string
          title: string | null
          user_id: string
        }
        Insert: {
          addiction_type: string
          created_at?: string
          id?: string
          title?: string | null
          user_id: string
        }
        Update: {
          addiction_type?: string
          created_at?: string
          id?: string
          title?: string | null
          user_id?: string
        }
        Relationships: []
      }
      recovery_checkins: {
        Row: {
          ai_response: string | null
          created_at: string
          feeling: string
          id: string
          program_id: string
          user_id: string
        }
        Insert: {
          ai_response?: string | null
          created_at?: string
          feeling: string
          id?: string
          program_id: string
          user_id: string
        }
        Update: {
          ai_response?: string | null
          created_at?: string
          feeling?: string
          id?: string
          program_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "recovery_checkins_program_id_fkey"
            columns: ["program_id"]
            isOneToOne: false
            referencedRelation: "recovery_programs"
            referencedColumns: ["id"]
          },
        ]
      }
      recovery_messages: {
        Row: {
          content: string
          created_at: string
          id: string
          role: string
          session_id: string
        }
        Insert: {
          content: string
          created_at?: string
          id?: string
          role: string
          session_id: string
        }
        Update: {
          content?: string
          created_at?: string
          id?: string
          role?: string
          session_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "recovery_messages_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "recovery_chat_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      recovery_programs: {
        Row: {
          addiction_type: string
          created_at: string
          current_week: number
          id: string
          is_active: boolean
          last_checkin_date: string | null
          longest_streak: number
          start_date: string
          streak_count: number
          updated_at: string
          user_id: string
        }
        Insert: {
          addiction_type: string
          created_at?: string
          current_week?: number
          id?: string
          is_active?: boolean
          last_checkin_date?: string | null
          longest_streak?: number
          start_date?: string
          streak_count?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          addiction_type?: string
          created_at?: string
          current_week?: number
          id?: string
          is_active?: boolean
          last_checkin_date?: string | null
          longest_streak?: number
          start_date?: string
          streak_count?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      recovery_triggers: {
        Row: {
          context: string | null
          created_at: string
          id: string
          program_id: string
          trigger_text: string
          user_id: string
        }
        Insert: {
          context?: string | null
          created_at?: string
          id?: string
          program_id: string
          trigger_text: string
          user_id: string
        }
        Update: {
          context?: string | null
          created_at?: string
          id?: string
          program_id?: string
          trigger_text?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "recovery_triggers_program_id_fkey"
            columns: ["program_id"]
            isOneToOne: false
            referencedRelation: "recovery_programs"
            referencedColumns: ["id"]
          },
        ]
      }
      user_onboarding: {
        Row: {
          chosen_persona: string | null
          completed: boolean
          created_at: string
          current_feeling: string | null
          id: string
          primary_need: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          chosen_persona?: string | null
          completed?: boolean
          created_at?: string
          current_feeling?: string | null
          id?: string
          primary_need?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          chosen_persona?: string | null
          completed?: boolean
          created_at?: string
          current_feeling?: string | null
          id?: string
          primary_need?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_profiles: {
        Row: {
          created_at: string
          display_name: string | null
          id: string
          reminder_time: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          display_name?: string | null
          id?: string
          reminder_time?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          display_name?: string | null
          id?: string
          reminder_time?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      weekly_reports: {
        Row: {
          created_at: string
          dominant_mood: string
          id: string
          insight: string
          mood_count: number
          suggestion: string
          trend: string
          user_id: string
          week_start: string
        }
        Insert: {
          created_at?: string
          dominant_mood: string
          id?: string
          insight: string
          mood_count?: number
          suggestion: string
          trend: string
          user_id: string
          week_start: string
        }
        Update: {
          created_at?: string
          dominant_mood?: string
          id?: string
          insight?: string
          mood_count?: number
          suggestion?: string
          trend?: string
          user_id?: string
          week_start?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      record_recovery_checkin: {
        Args: { p_program: string; p_feeling: string; p_zone: string }
        Returns: boolean
      }
      save_custom_recovery_plan: {
        Args: { p_description: string; p_plan: string }
        Returns: undefined
      }
      ai_choices: { Args: Record<PropertyKey, never>; Returns: Json }
      set_ai_choice: {
        Args: { p_scope: string; p_enabled: boolean; p_version: number }
        Returns: boolean
      }
      reserve_ai_request: {
        Args: { p_scope: string; p_version: number }
        Returns: string
      }
    }
    Enums: {
      [_ in never]: never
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
    Enums: {},
  },
} as const
