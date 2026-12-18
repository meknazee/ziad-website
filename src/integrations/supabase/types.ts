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
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      bookings: {
        Row: {
          client_email: string
          client_id: string
          client_name: string
          client_notes: string
          created_at: string
          duration_minutes: number
          ends_at: string
          google_event_id: string | null
          google_meet_url: string | null
          id: string
          location: string
          meeting_type_slug: string
          meeting_type_title: string
          starts_at: string
          status: string
        }
        ComputedFields: never
        Insert: {
          client_email?: string
          client_id: string
          client_name?: string
          client_notes?: string
          created_at?: string
          duration_minutes: number
          ends_at: string
          google_event_id?: string | null
          google_meet_url?: string | null
          id?: string
          location?: string
          meeting_type_slug: string
          meeting_type_title: string
          starts_at: string
          status?: string
        }
        Update: {
          client_email?: string
          client_id?: string
          client_name?: string
          client_notes?: string
          created_at?: string
          duration_minutes?: number
          ends_at?: string
          google_event_id?: string | null
          google_meet_url?: string | null
          id?: string
          location?: string
          meeting_type_slug?: string
          meeting_type_title?: string
          starts_at?: string
          status?: string
        }
        Relationships: []
      }
      client_packages: {
        Row: {
          amount_cents: number
          category: string
          client_email: string
          client_name: string
          client_phone: string
          coach_notes: string
          created_at: string
          expires_on: string | null
          fractional_sessions_used: number
          id: string
          last_update_email_id: string | null
          last_update_sent_at: string | null
          package_name: string
          payment_method: string
          player_name: string
          purchased_on: string
          session_minutes: number
          sessions_total: number
          sessions_used_at_start: number
          status: string
          upcoming_focus: string
        }
        ComputedFields: never
        Insert: {
          amount_cents?: number
          category?: string
          client_email: string
          client_name: string
          client_phone?: string
          coach_notes?: string
          created_at?: string
          expires_on?: string | null
          fractional_sessions_used?: number
          id?: string
          last_update_email_id?: string | null
          last_update_sent_at?: string | null
          package_name: string
          payment_method?: string
          player_name?: string
          purchased_on?: string
          session_minutes?: number
          sessions_total: number
          sessions_used_at_start?: number
          status?: string
          upcoming_focus?: string
        }
        Update: {
          amount_cents?: number
          category?: string
          client_email?: string
          client_name?: string
          client_phone?: string
          coach_notes?: string
          created_at?: string
          expires_on?: string | null
          fractional_sessions_used?: number
          id?: string
          last_update_email_id?: string | null
          last_update_sent_at?: string | null
          package_name?: string
          payment_method?: string
          player_name?: string
          purchased_on?: string
          session_minutes?: number
          sessions_total?: number
          sessions_used_at_start?: number
          status?: string
          upcoming_focus?: string
        }
        Relationships: []
      }
      gift_cards: {
        Row: {
          amount_cents: number
          buyer_email: string
          buyer_name: string
          buyer_phone: string
          code: string
          created_at: string
          id: string
          lesson_count: number
          lesson_type: string
          lessons_used: number
          note: string
          order_token: string
          paid_at: string | null
          payment_method: string
          payment_status: string
          player_email: string
          player_name: string
          receipt_email_id: string | null
          receipt_sent_at: string | null
        }
        ComputedFields: never
        Insert: {
          amount_cents: number
          buyer_email: string
          buyer_name: string
          buyer_phone?: string
          code?: string
          created_at?: string
          id?: string
          lesson_count: number
          lesson_type: string
          lessons_used?: number
          note?: string
          order_token?: string
          paid_at?: string | null
          payment_method: string
          payment_status?: string
          player_email?: string
          player_name: string
          receipt_email_id?: string | null
          receipt_sent_at?: string | null
        }
        Update: {
          amount_cents?: number
          buyer_email?: string
          buyer_name?: string
          buyer_phone?: string
          code?: string
          created_at?: string
          id?: string
          lesson_count?: number
          lesson_type?: string
          lessons_used?: number
          note?: string
          order_token?: string
          paid_at?: string | null
          payment_method?: string
          payment_status?: string
          player_email?: string
          player_name?: string
          receipt_email_id?: string | null
          receipt_sent_at?: string | null
        }
        Relationships: []
      }
      inquiries: {
        Row: {
          created_at: string
          email: string
          goals: string | null
          id: string
          message: string
          name: string
          phone: string | null
          player_level: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          goals?: string | null
          id?: string
          message: string
          name: string
          phone?: string | null
          player_level?: string | null
          status?: string
        }
        Update: {
          created_at?: string
          email?: string
          goals?: string | null
          id?: string
          message?: string
          name?: string
          phone?: string | null
          player_level?: string | null
          status?: string
        }
        Relationships: []
      }
      package_sessions: {
        Row: {
          created_at: string
          id: string
          package_id: string
          session_date: string
          worked_on: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          package_id: string
          session_date?: string
          worked_on?: string
        }
        Update: {
          created_at?: string
          id?: string
          package_id?: string
          session_date?: string
          worked_on?: string
        }
        Relationships: [
          {
            foreignKeyName: "package_sessions_package_id_fkey"
            columns: ["package_id"]
            isOneToOne: false
            referencedRelation: "admin_package_book"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "package_sessions_package_id_fkey"
            columns: ["package_id"]
            isOneToOne: false
            referencedRelation: "client_packages"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          created_at: string
          display_name: string
          email: string | null
          id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          display_name?: string
          email?: string | null
          id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          display_name?: string
          email?: string | null
          id?: string
          updated_at?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      admin_package_book: {
        Row: {
          amount_cents: number | null
          category: string | null
          client_email: string | null
          client_name: string | null
          client_phone: string | null
          coach_notes: string | null
          created_at: string | null
          effective_status: string | null
          expires_on: string | null
          fractional_sessions_used: number | null
          id: string | null
          last_update_email_id: string | null
          last_update_sent_at: string | null
          package_name: string | null
          payment_method: string | null
          player_name: string | null
          purchased_on: string | null
          session_minutes: number | null
          sessions_remaining: number | null
          sessions_total: number | null
          sessions_used: number | null
          sessions_used_at_start: number | null
          status: string | null
          upcoming_focus: string | null
        }
        ComputedFields: never
        Relationships: []
      }
      admin_package_summary: {
        Row: {
          active_packages: number | null
          active_sessions_remaining: number | null
          amount_cents: number | null
          clients: number | null
          packages: number | null
        }
        ComputedFields: never
        Relationships: []
      }
    }
    Functions: {
      create_gift_card:
        | {
            Args: {
              _buyer_email: string
              _buyer_name: string
              _buyer_phone: string
              _lesson_count: number
              _lesson_type: string
              _note: string
              _payment_method: string
              _player_name: string
            }
            Returns: Json
          }
        | {
            Args: {
              _buyer_email: string
              _buyer_name: string
              _buyer_phone: string
              _lesson_count: number
              _lesson_type: string
              _note: string
              _payment_method: string
              _player_email: string
              _player_name: string
            }
            Returns: Json
          }
      get_gift_card: { Args: { _order_token: string }; Returns: Json }
      gift_card_amount_cents: {
        Args: { _lesson_count: number; _lesson_type: string }
        Returns: number
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin"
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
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
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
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
      app_role: ["admin"],
    },
  },
} as const
