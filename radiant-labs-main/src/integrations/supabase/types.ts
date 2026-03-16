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
      about_certifications: {
        Row: {
          created_at: string
          id: string
          name: string
          sort_order: number | null
        }
        Insert: {
          created_at?: string
          id?: string
          name: string
          sort_order?: number | null
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          sort_order?: number | null
        }
        Relationships: []
      }
      about_content: {
        Row: {
          description: string | null
          hero_cta_link: string | null
          hero_cta_text: string | null
          hero_overlay_opacity: number | null
          hero_title: string | null
          id: string
          image: string | null
          mission: string | null
          team_members: Json | null
          title: string | null
          vision: string | null
        }
        Insert: {
          description?: string | null
          hero_cta_link?: string | null
          hero_cta_text?: string | null
          hero_overlay_opacity?: number | null
          hero_title?: string | null
          id?: string
          image?: string | null
          mission?: string | null
          team_members?: Json | null
          title?: string | null
          vision?: string | null
        }
        Update: {
          description?: string | null
          hero_cta_link?: string | null
          hero_cta_text?: string | null
          hero_overlay_opacity?: number | null
          hero_title?: string | null
          id?: string
          image?: string | null
          mission?: string | null
          team_members?: Json | null
          title?: string | null
          vision?: string | null
        }
        Relationships: []
      }
      about_core_values: {
        Row: {
          created_at: string
          description: string | null
          icon: string
          id: string
          sort_order: number | null
          title: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          icon?: string
          id?: string
          sort_order?: number | null
          title: string
        }
        Update: {
          created_at?: string
          description?: string | null
          icon?: string
          id?: string
          sort_order?: number | null
          title?: string
        }
        Relationships: []
      }
      about_equipment: {
        Row: {
          created_at: string
          id: string
          name: string
          sort_order: number | null
        }
        Insert: {
          created_at?: string
          id?: string
          name: string
          sort_order?: number | null
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          sort_order?: number | null
        }
        Relationships: []
      }
      about_gallery_images: {
        Row: {
          created_at: string
          description: string | null
          id: string
          image_url: string
          sort_order: number | null
          title: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          image_url: string
          sort_order?: number | null
          title: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          image_url?: string
          sort_order?: number | null
          title?: string
        }
        Relationships: []
      }
      about_milestones: {
        Row: {
          created_at: string
          description: string | null
          id: string
          sort_order: number | null
          title: string
          year: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          sort_order?: number | null
          title: string
          year: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          sort_order?: number | null
          title?: string
          year?: string
        }
        Relationships: []
      }
      about_quality_commitments: {
        Row: {
          created_at: string
          id: string
          sort_order: number | null
          text: string
        }
        Insert: {
          created_at?: string
          id?: string
          sort_order?: number | null
          text: string
        }
        Update: {
          created_at?: string
          id?: string
          sort_order?: number | null
          text?: string
        }
        Relationships: []
      }
      about_services_overview: {
        Row: {
          created_at: string
          description: string | null
          icon: string
          id: string
          sort_order: number | null
          title: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          icon?: string
          id?: string
          sort_order?: number | null
          title: string
        }
        Update: {
          created_at?: string
          description?: string | null
          icon?: string
          id?: string
          sort_order?: number | null
          title?: string
        }
        Relationships: []
      }
      admin_chat_messages: {
        Row: {
          content: string
          created_at: string
          id: string
          role: string
          user_id: string
        }
        Insert: {
          content?: string
          created_at?: string
          id?: string
          role: string
          user_id: string
        }
        Update: {
          content?: string
          created_at?: string
          id?: string
          role?: string
          user_id?: string
        }
        Relationships: []
      }
      admin_requests: {
        Row: {
          created_at: string
          email: string
          id: string
          reviewed_at: string | null
          reviewed_by: string | null
          status: string
          user_id: string
        }
        Insert: {
          created_at?: string
          email: string
          id?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          user_id: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          user_id?: string
        }
        Relationships: []
      }
      bulk_enquiries: {
        Row: {
          admin_notes: string | null
          company: string | null
          created_at: string
          delivery_timeline: string | null
          email: string
          id: string
          message: string | null
          name: string
          phone: string | null
          product_name: string
          purity_required: string | null
          quantity: string
          status: string
          user_id: string | null
        }
        Insert: {
          admin_notes?: string | null
          company?: string | null
          created_at?: string
          delivery_timeline?: string | null
          email: string
          id?: string
          message?: string | null
          name: string
          phone?: string | null
          product_name: string
          purity_required?: string | null
          quantity: string
          status?: string
          user_id?: string | null
        }
        Update: {
          admin_notes?: string | null
          company?: string | null
          created_at?: string
          delivery_timeline?: string | null
          email?: string
          id?: string
          message?: string | null
          name?: string
          phone?: string | null
          product_name?: string
          purity_required?: string | null
          quantity?: string
          status?: string
          user_id?: string | null
        }
        Relationships: []
      }
      contact_enquiries: {
        Row: {
          company: string | null
          created_at: string
          email: string
          id: string
          message: string
          name: string
          phone: string | null
          status: string
          subject: string | null
        }
        Insert: {
          company?: string | null
          created_at?: string
          email: string
          id?: string
          message: string
          name: string
          phone?: string | null
          status?: string
          subject?: string | null
        }
        Update: {
          company?: string | null
          created_at?: string
          email?: string
          id?: string
          message?: string
          name?: string
          phone?: string | null
          status?: string
          subject?: string | null
        }
        Relationships: []
      }
      contact_info: {
        Row: {
          address: string | null
          email: string | null
          facebook_url: string | null
          id: string
          instagram_url: string | null
          linkedin_url: string | null
          map_link: string | null
          phone: string | null
          website_url: string | null
          working_hours: string | null
        }
        Insert: {
          address?: string | null
          email?: string | null
          facebook_url?: string | null
          id?: string
          instagram_url?: string | null
          linkedin_url?: string | null
          map_link?: string | null
          phone?: string | null
          website_url?: string | null
          working_hours?: string | null
        }
        Update: {
          address?: string | null
          email?: string | null
          facebook_url?: string | null
          id?: string
          instagram_url?: string | null
          linkedin_url?: string | null
          map_link?: string | null
          phone?: string | null
          website_url?: string | null
          working_hours?: string | null
        }
        Relationships: []
      }
      faqs: {
        Row: {
          answer: string
          created_at: string
          id: string
          question: string
          sort_order: number | null
        }
        Insert: {
          answer: string
          created_at?: string
          id?: string
          question: string
          sort_order?: number | null
        }
        Update: {
          answer?: string
          created_at?: string
          id?: string
          question?: string
          sort_order?: number | null
        }
        Relationships: []
      }
      footer_links: {
        Row: {
          created_at: string
          href: string
          id: string
          name: string
          section: string
          sort_order: number | null
        }
        Insert: {
          created_at?: string
          href?: string
          id?: string
          name: string
          section: string
          sort_order?: number | null
        }
        Update: {
          created_at?: string
          href?: string
          id?: string
          name?: string
          section?: string
          sort_order?: number | null
        }
        Relationships: []
      }
      form_configurations: {
        Row: {
          created_at: string
          description: string | null
          fields: Json
          form_name: string
          id: string
          settings: Json
          submit_button_text: string | null
          success_message: string | null
          title: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          fields?: Json
          form_name: string
          id?: string
          settings?: Json
          submit_button_text?: string | null
          success_message?: string | null
          title?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          fields?: Json
          form_name?: string
          id?: string
          settings?: Json
          submit_button_text?: string | null
          success_message?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      home_content: {
        Row: {
          cta_link: string | null
          cta_text: string | null
          features: Json | null
          hero_image: string | null
          hero_images: Json | null
          hero_subtitle: string | null
          hero_title: string | null
          id: string
        }
        Insert: {
          cta_link?: string | null
          cta_text?: string | null
          features?: Json | null
          hero_image?: string | null
          hero_images?: Json | null
          hero_subtitle?: string | null
          hero_title?: string | null
          id?: string
        }
        Update: {
          cta_link?: string | null
          cta_text?: string | null
          features?: Json | null
          hero_image?: string | null
          hero_images?: Json | null
          hero_subtitle?: string | null
          hero_title?: string | null
          id?: string
        }
        Relationships: []
      }
      product_reviews: {
        Row: {
          approved: boolean
          created_at: string
          id: string
          product_id: string
          rating: number
          review_text: string | null
          user_id: string
          user_name: string
        }
        Insert: {
          approved?: boolean
          created_at?: string
          id?: string
          product_id: string
          rating: number
          review_text?: string | null
          user_id: string
          user_name: string
        }
        Update: {
          approved?: boolean
          created_at?: string
          id?: string
          product_id?: string
          rating?: number
          review_text?: string | null
          user_id?: string
          user_name?: string
        }
        Relationships: [
          {
            foreignKeyName: "product_reviews_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      products: {
        Row: {
          cas_number: string | null
          category: string | null
          created_at: string
          description: string | null
          id: string
          in_stock: boolean
          molecular_formula: string | null
          molecular_structure_image: string | null
          molecular_weight: string | null
          name: string
          price: number | null
          purity: string | null
          show_price: boolean
          storage_conditions: string | null
          synonyms: string[] | null
        }
        Insert: {
          cas_number?: string | null
          category?: string | null
          created_at?: string
          description?: string | null
          id?: string
          in_stock?: boolean
          molecular_formula?: string | null
          molecular_structure_image?: string | null
          molecular_weight?: string | null
          name: string
          price?: number | null
          purity?: string | null
          show_price?: boolean
          storage_conditions?: string | null
          synonyms?: string[] | null
        }
        Update: {
          cas_number?: string | null
          category?: string | null
          created_at?: string
          description?: string | null
          id?: string
          in_stock?: boolean
          molecular_formula?: string | null
          molecular_structure_image?: string | null
          molecular_weight?: string | null
          name?: string
          price?: number | null
          purity?: string | null
          show_price?: boolean
          storage_conditions?: string | null
          synonyms?: string[] | null
        }
        Relationships: []
      }
      quote_requests: {
        Row: {
          admin_notes: string | null
          company: string | null
          created_at: string
          email: string
          id: string
          message: string | null
          name: string
          phone: string | null
          products: Json
          status: string
          user_id: string | null
        }
        Insert: {
          admin_notes?: string | null
          company?: string | null
          created_at?: string
          email: string
          id?: string
          message?: string | null
          name: string
          phone?: string | null
          products?: Json
          status?: string
          user_id?: string | null
        }
        Update: {
          admin_notes?: string | null
          company?: string | null
          created_at?: string
          email?: string
          id?: string
          message?: string | null
          name?: string
          phone?: string | null
          products?: Json
          status?: string
          user_id?: string | null
        }
        Relationships: []
      }
      services: {
        Row: {
          created_at: string
          description: string | null
          icon: string | null
          id: string
          title: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          icon?: string | null
          id?: string
          title: string
        }
        Update: {
          created_at?: string
          description?: string | null
          icon?: string | null
          id?: string
          title?: string
        }
        Relationships: []
      }
      site_pages: {
        Row: {
          content: string
          created_at: string
          id: string
          slug: string
          title: string
          updated_at: string
        }
        Insert: {
          content?: string
          created_at?: string
          id?: string
          slug: string
          title: string
          updated_at?: string
        }
        Update: {
          content?: string
          created_at?: string
          id?: string
          slug?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      stats: {
        Row: {
          created_at: string
          description: string | null
          icon: string
          id: string
          label: string
          sort_order: number | null
          suffix: string | null
          value: number
        }
        Insert: {
          created_at?: string
          description?: string | null
          icon?: string
          id?: string
          label: string
          sort_order?: number | null
          suffix?: string | null
          value?: number
        }
        Update: {
          created_at?: string
          description?: string | null
          icon?: string
          id?: string
          label?: string
          sort_order?: number | null
          suffix?: string | null
          value?: number
        }
        Relationships: []
      }
      testimonials: {
        Row: {
          company: string | null
          content: string
          created_at: string
          id: string
          name: string
          rating: number | null
          role: string | null
        }
        Insert: {
          company?: string | null
          content: string
          created_at?: string
          id?: string
          name: string
          rating?: number | null
          role?: string | null
        }
        Update: {
          company?: string | null
          content?: string
          created_at?: string
          id?: string
          name?: string
          rating?: number | null
          role?: string | null
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "user"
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
      app_role: ["admin", "user"],
    },
  },
} as const
