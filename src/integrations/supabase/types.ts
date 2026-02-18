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
      alert_settings: {
        Row: {
          bounce_rate_increase_threshold: number
          created_at: string
          ctr_drop_threshold: number
          enabled: boolean
          id: string
          property_id: string
          traffic_drop_threshold: number
          updated_at: string
          user_id: string
        }
        Insert: {
          bounce_rate_increase_threshold?: number
          created_at?: string
          ctr_drop_threshold?: number
          enabled?: boolean
          id?: string
          property_id: string
          traffic_drop_threshold?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          bounce_rate_increase_threshold?: number
          created_at?: string
          ctr_drop_threshold?: number
          enabled?: boolean
          id?: string
          property_id?: string
          traffic_drop_threshold?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      kpi_goals: {
        Row: {
          created_at: string
          id: string
          metric_key: string
          property_id: string
          target_value: number
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          metric_key: string
          property_id: string
          target_value: number
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          metric_key?: string
          property_id?: string
          target_value?: number
          user_id?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          email: string | null
          full_name: string | null
          google_access_token: string | null
          google_refresh_token: string | null
          google_token_expires_at: string | null
          id: string
          instagram_access_token: string | null
          instagram_page_id: string | null
          instagram_token_expires_at: string | null
          instagram_user_id: string | null
          instagram_username: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string
          email?: string | null
          full_name?: string | null
          google_access_token?: string | null
          google_refresh_token?: string | null
          google_token_expires_at?: string | null
          id?: string
          instagram_access_token?: string | null
          instagram_page_id?: string | null
          instagram_token_expires_at?: string | null
          instagram_user_id?: string | null
          instagram_username?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          email?: string | null
          full_name?: string | null
          google_access_token?: string | null
          google_refresh_token?: string | null
          google_token_expires_at?: string | null
          id?: string
          instagram_access_token?: string | null
          instagram_page_id?: string | null
          instagram_token_expires_at?: string | null
          instagram_user_id?: string | null
          instagram_username?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      marketing_spend: {
        Row: {
          amount: number
          campaign: string | null
          channel: string
          created_at: string
          currency: string
          id: string
          property_id: string
          spend_date: string
          user_id: string
        }
        Insert: {
          amount: number
          campaign?: string | null
          channel: string
          created_at?: string
          currency?: string
          id?: string
          property_id: string
          spend_date: string
          user_id: string
        }
        Update: {
          amount?: number
          campaign?: string | null
          channel?: string
          created_at?: string
          currency?: string
          id?: string
          property_id?: string
          spend_date?: string
          user_id?: string
        }
        Relationships: []
      }
      seo_entries: {
        Row: {
          created_at: string
          entry_date: string
          id: string
          notes: string | null
          property_id: string
          tags: string[] | null
          title: string
          type: string
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          entry_date: string
          id?: string
          notes?: string | null
          property_id: string
          tags?: string[] | null
          title: string
          type?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          entry_date?: string
          id?: string
          notes?: string | null
          property_id?: string
          tags?: string[] | null
          title?: string
          type?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      site_members: {
        Row: {
          created_at: string
          email: string | null
          id: string
          property_id: string
          role: string
          user_id: string
        }
        Insert: {
          created_at?: string
          email?: string | null
          id?: string
          property_id: string
          role?: string
          user_id: string
        }
        Update: {
          created_at?: string
          email?: string | null
          id?: string
          property_id?: string
          role?: string
          user_id?: string
        }
        Relationships: []
      }
      site_integrations: {
        Row: {
          clarity_enabled: boolean
          clarity_project_id: string | null
          clarity_token_key: string | null
          created_at: string
          id: string
          property_id: string
          updated_at: string
          user_id: string
        }
        Insert: {
          clarity_enabled?: boolean
          clarity_project_id?: string | null
          clarity_token_key?: string | null
          created_at?: string
          id?: string
          property_id: string
          updated_at?: string
          user_id: string
        }
        Update: {
          clarity_enabled?: boolean
          clarity_project_id?: string | null
          clarity_token_key?: string | null
          created_at?: string
          id?: string
          property_id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      technical_seo_checks: {
        Row: {
          checked_at: string
          homepage_status: number | null
          id: string
          notes: string | null
          property_id: string
          robots_ok: boolean | null
          sitemap_ok: boolean | null
          site_url: string
          user_id: string
        }
        Insert: {
          checked_at?: string
          homepage_status?: number | null
          id?: string
          notes?: string | null
          property_id: string
          robots_ok?: boolean | null
          sitemap_ok?: boolean | null
          site_url: string
          user_id: string
        }
        Update: {
          checked_at?: string
          homepage_status?: number | null
          id?: string
          notes?: string | null
          property_id?: string
          robots_ok?: boolean | null
          sitemap_ok?: boolean | null
          site_url?: string
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      is_site_member: {
        Args: { p_property_id: string; p_user_id?: string }
        Returns: boolean
      }
      is_site_owner: {
        Args: { p_property_id: string; p_user_id?: string }
        Returns: boolean
      }
      site_has_members: { Args: { p_property_id: string }; Returns: boolean }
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
