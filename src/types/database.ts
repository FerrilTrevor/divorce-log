export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  public: {
    Tables: {
      users: {
        Row: {
          id: string
          family_id: string
          role: 'admin' | 'viewer_legal'
          email: string
          full_name: string | null
          created_at: string
          updated_at: string
          last_login_at: string | null
          is_active: boolean
        }
        Insert: {
          id: string
          family_id?: string
          role?: 'admin' | 'viewer_legal'
          email: string
          full_name?: string | null
          created_at?: string
          updated_at?: string
          last_login_at?: string | null
          is_active?: boolean
        }
        Update: {
          id?: string
          family_id?: string
          role?: 'admin' | 'viewer_legal'
          email?: string
          full_name?: string | null
          created_at?: string
          updated_at?: string
          last_login_at?: string | null
          is_active?: boolean
        }
      }
      theme: {
        Row: {
          id: string
          family_id: string
          app_title: string
          accent_color: string
          header_image_path: string | null
          app_icon_path: string | null
          font_heading: string
          font_body: string
          created_at: string
          updated_at: string
          created_by: string | null
        }
        Insert: {
          id?: string
          family_id: string
          app_title?: string
          accent_color?: string
          header_image_path?: string | null
          app_icon_path?: string | null
          font_heading?: string
          font_body?: string
          created_at?: string
          updated_at?: string
          created_by?: string | null
        }
        Update: {
          id?: string
          family_id?: string
          app_title?: string
          accent_color?: string
          header_image_path?: string | null
          app_icon_path?: string | null
          font_heading?: string
          font_body?: string
          created_at?: string
          updated_at?: string
          created_by?: string | null
        }
      }
      contacts: {
        Row: {
          id: string
          family_id: string
          name: string
          phone_number: string | null
          email: string | null
          relationship: string | null
          notes: string | null
          is_blocked: boolean
          created_at: string
          updated_at: string
          created_by: string | null
        }
        Insert: {
          id?: string
          family_id: string
          name: string
          phone_number?: string | null
          email?: string | null
          relationship?: string | null
          notes?: string | null
          is_blocked?: boolean
          created_at?: string
          updated_at?: string
          created_by?: string | null
        }
        Update: {
          id?: string
          family_id?: string
          name?: string
          phone_number?: string | null
          email?: string | null
          relationship?: string | null
          notes?: string | null
          is_blocked?: boolean
          created_at?: string
          updated_at?: string
          created_by?: string | null
        }
      }
      evidence: {
        Row: {
          id: string
          family_id: string
          filename: string
          original_filename: string
          file_path: string
          file_size: number
          mime_type: string
          sha256_hash: string
          metadata: Json | null
          description: string | null
          tags: string[] | null
          is_exif_stripped: boolean
          uploaded_at: string
          uploaded_by: string | null
        }
        Insert: {
          id?: string
          family_id: string
          filename: string
          original_filename: string
          file_path: string
          file_size: number
          mime_type: string
          sha256_hash: string
          metadata?: Json | null
          description?: string | null
          tags?: string[] | null
          is_exif_stripped?: boolean
          uploaded_at?: string
          uploaded_by?: string | null
        }
        Update: {
          id?: string
          family_id?: string
          filename?: string
          original_filename?: string
          file_path?: string
          file_size?: number
          mime_type?: string
          sha256_hash?: string
          metadata?: Json | null
          description?: string | null
          tags?: string[] | null
          is_exif_stripped?: boolean
          uploaded_at?: string
          uploaded_by?: string | null
        }
      }
      incidents: {
        Row: {
          id: string
          family_id: string
          title: string
          description: string | null
          incident_date: string
          location: string | null
          severity: number | null
          tags: string[] | null
          is_court_relevant: boolean
          status: string | null
          created_at: string
          updated_at: string
          created_by: string | null
        }
        Insert: {
          id?: string
          family_id: string
          title: string
          description?: string | null
          incident_date: string
          location?: string | null
          severity?: number | null
          tags?: string[] | null
          is_court_relevant?: boolean
          status?: string | null
          created_at?: string
          updated_at?: string
          created_by?: string | null
        }
        Update: {
          id?: string
          family_id?: string
          title?: string
          description?: string | null
          incident_date?: string
          location?: string | null
          severity?: number | null
          tags?: string[] | null
          is_court_relevant?: boolean
          status?: string | null
          created_at?: string
          updated_at?: string
          created_by?: string | null
        }
      }
      incident_evidence: {
        Row: {
          id: string
          family_id: string
          incident_id: string
          evidence_id: string
          notes: string | null
          created_at: string
          created_by: string | null
        }
        Insert: {
          id?: string
          family_id: string
          incident_id: string
          evidence_id: string
          notes?: string | null
          created_at?: string
          created_by?: string | null
        }
        Update: {
          id?: string
          family_id?: string
          incident_id?: string
          evidence_id?: string
          notes?: string | null
          created_at?: string
          created_by?: string | null
        }
      }
      messages: {
        Row: {
          id: string
          family_id: string
          contact_id: string | null
          phone_number: string | null
          message_type: 'incoming' | 'outgoing'
          body_original: string
          body_final: string
          sent_at: string
          received_at: string | null
          thread_id: string | null
          is_read: boolean
          tags: string[] | null
          search_vector: unknown | null
          metadata: Json | null
          created_at: string
          imported_by: string | null
        }
        Insert: {
          id?: string
          family_id: string
          contact_id?: string | null
          phone_number?: string | null
          message_type: 'incoming' | 'outgoing'
          body_original: string
          body_final: string
          sent_at: string
          received_at?: string | null
          thread_id?: string | null
          is_read?: boolean
          tags?: string[] | null
          search_vector?: unknown | null
          metadata?: Json | null
          created_at?: string
          imported_by?: string | null
        }
        Update: {
          id?: string
          family_id?: string
          contact_id?: string | null
          phone_number?: string | null
          message_type?: 'incoming' | 'outgoing'
          body_original?: string
          body_final?: string
          sent_at?: string
          received_at?: string | null
          thread_id?: string | null
          is_read?: boolean
          tags?: string[] | null
          search_vector?: unknown | null
          metadata?: Json | null
          created_at?: string
          imported_by?: string | null
        }
      }
      incident_messages: {
        Row: {
          id: string
          family_id: string
          incident_id: string
          message_id: string
          notes: string | null
          created_at: string
          created_by: string | null
        }
        Insert: {
          id?: string
          family_id: string
          incident_id: string
          message_id: string
          notes?: string | null
          created_at?: string
          created_by?: string | null
        }
        Update: {
          id?: string
          family_id?: string
          incident_id?: string
          message_id?: string
          notes?: string | null
          created_at?: string
          created_by?: string | null
        }
      }
      expenses: {
        Row: {
          id: string
          family_id: string
          description: string
          amount: number
          category: string
          expense_date: string
          receipt_evidence_id: string | null
          is_reimbursable: boolean
          is_court_relevant: boolean
          tags: string[] | null
          notes: string | null
          created_at: string
          updated_at: string
          created_by: string | null
        }
        Insert: {
          id?: string
          family_id: string
          description: string
          amount: number
          category: string
          expense_date: string
          receipt_evidence_id?: string | null
          is_reimbursable?: boolean
          is_court_relevant?: boolean
          tags?: string[] | null
          notes?: string | null
          created_at?: string
          updated_at?: string
          created_by?: string | null
        }
        Update: {
          id?: string
          family_id?: string
          description?: string
          amount?: number
          category?: string
          expense_date?: string
          receipt_evidence_id?: string | null
          is_reimbursable?: boolean
          is_court_relevant?: boolean
          tags?: string[] | null
          notes?: string | null
          created_at?: string
          updated_at?: string
          created_by?: string | null
        }
      }
      timeline: {
        Row: {
          id: string
          family_id: string
          event_type: 'incident' | 'message' | 'expense' | 'evidence'
          event_id: string
          event_date: string
          title: string
          description: string | null
          tags: string[] | null
          metadata: Json | null
          created_at: string
        }
        Insert: {
          id?: string
          family_id: string
          event_type: 'incident' | 'message' | 'expense' | 'evidence'
          event_id: string
          event_date: string
          title: string
          description?: string | null
          tags?: string[] | null
          metadata?: Json | null
          created_at?: string
        }
        Update: {
          id?: string
          family_id?: string
          event_type?: 'incident' | 'message' | 'expense' | 'evidence'
          event_id?: string
          event_date?: string
          title?: string
          description?: string | null
          tags?: string[] | null
          metadata?: Json | null
          created_at?: string
        }
      }
      audit_logs: {
        Row: {
          id: string
          family_id: string
          user_id: string | null
          action: string
          table_name: string
          record_id: string | null
          old_values: Json | null
          new_values: Json | null
          ip_address: unknown | null
          user_agent: string | null
          created_at: string
        }
        Insert: {
          id?: string
          family_id: string
          user_id?: string | null
          action: string
          table_name: string
          record_id?: string | null
          old_values?: Json | null
          new_values?: Json | null
          ip_address?: unknown | null
          user_agent?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          family_id?: string
          user_id?: string | null
          action?: string
          table_name?: string
          record_id?: string | null
          old_values?: Json | null
          new_values?: Json | null
          ip_address?: unknown | null
          user_agent?: string | null
          created_at?: string
        }
      }
      export_history: {
        Row: {
          id: string
          family_id: string
          export_type: 'court_packet' | 'issue_packet' | 'csv_incidents' | 'csv_expenses'
          filename: string
          file_path: string | null
          parameters: Json | null
          record_count: number | null
          file_size: number | null
          hash_manifest: Json | null
          created_at: string
          created_by: string | null
        }
        Insert: {
          id?: string
          family_id: string
          export_type: 'court_packet' | 'issue_packet' | 'csv_incidents' | 'csv_expenses'
          filename: string
          file_path?: string | null
          parameters?: Json | null
          record_count?: number | null
          file_size?: number | null
          hash_manifest?: Json | null
          created_at?: string
          created_by?: string | null
        }
        Update: {
          id?: string
          family_id?: string
          export_type?: 'court_packet' | 'issue_packet' | 'csv_incidents' | 'csv_expenses'
          filename?: string
          file_path?: string | null
          parameters?: Json | null
          record_count?: number | null
          file_size?: number | null
          hash_manifest?: Json | null
          created_at?: string
          created_by?: string | null
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      get_user_family_id: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      is_admin: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      is_viewer_legal: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
    }
    Enums: {
      user_role: 'admin' | 'viewer_legal'
      message_type: 'incoming' | 'outgoing'
      timeline_event_type: 'incident' | 'message' | 'expense' | 'evidence'
      export_type: 'court_packet' | 'issue_packet' | 'csv_incidents' | 'csv_expenses'
    }
  }
}

