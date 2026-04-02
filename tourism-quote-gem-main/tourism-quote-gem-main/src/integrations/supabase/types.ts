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
    PostgrestVersion: "14.4"
  }
  public: {
    Tables: {
      clientes: {
        Row: {
          created_at: string
          email: string | null
          estado: string | null
          id: string
          nombre: string
          numero_documento: string | null
          pais: string | null
          telefono: string | null
          tipo_documento: string | null
          tours: number | null
          updated_at: string
        }
        Insert: {
          created_at?: string
          email?: string | null
          estado?: string | null
          id?: string
          nombre: string
          numero_documento?: string | null
          pais?: string | null
          telefono?: string | null
          tipo_documento?: string | null
          tours?: number | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          email?: string | null
          estado?: string | null
          id?: string
          nombre?: string
          numero_documento?: string | null
          pais?: string | null
          telefono?: string | null
          tipo_documento?: string | null
          tours?: number | null
          updated_at?: string
        }
        Relationships: []
      }
      cotizaciones: {
        Row: {
          cliente_email: string | null
          cliente_id: string | null
          cliente_nombre: string
          codigo: string
          comentarios: Json | null
          created_at: string
          duracion_noches: number
          estado: string
          exchange_rate_aplicado: number | null
          fecha_check_in: string
          fecha_check_out: string
          historial: Json | null
          id: string
          is_foreign_sale: boolean | null
          itinerario: Json | null
          iva: number | null
          margen_monto: number | null
          margen_porcentaje: number | null
          moneda_cotizacion: string | null
          notas: string | null
          pasajeros: number
          servicios: Json | null
          subtotal: number | null
          total_cliente: number | null
          total_costo_proveedor: number | null
          updated_at: string
        }
        Insert: {
          cliente_email?: string | null
          cliente_id?: string | null
          cliente_nombre: string
          codigo: string
          comentarios?: Json | null
          created_at?: string
          duracion_noches: number
          estado?: string
          exchange_rate_aplicado?: number | null
          fecha_check_in: string
          fecha_check_out: string
          historial?: Json | null
          id?: string
          is_foreign_sale?: boolean | null
          itinerario?: Json | null
          iva?: number | null
          margen_monto?: number | null
          margen_porcentaje?: number | null
          moneda_cotizacion?: string | null
          notas?: string | null
          pasajeros: number
          servicios?: Json | null
          subtotal?: number | null
          total_cliente?: number | null
          total_costo_proveedor?: number | null
          updated_at?: string
        }
        Update: {
          cliente_email?: string | null
          cliente_id?: string | null
          cliente_nombre?: string
          codigo?: string
          comentarios?: Json | null
          created_at?: string
          duracion_noches?: number
          estado?: string
          exchange_rate_aplicado?: number | null
          fecha_check_in?: string
          fecha_check_out?: string
          historial?: Json | null
          id?: string
          is_foreign_sale?: boolean | null
          itinerario?: Json | null
          iva?: number | null
          margen_monto?: number | null
          margen_porcentaje?: number | null
          moneda_cotizacion?: string | null
          notas?: string | null
          pasajeros?: number
          servicios?: Json | null
          subtotal?: number | null
          total_cliente?: number | null
          total_costo_proveedor?: number | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "cotizaciones_cliente_id_fkey"
            columns: ["cliente_id"]
            isOneToOne: false
            referencedRelation: "clientes"
            referencedColumns: ["id"]
          },
        ]
      }
      pasajeros_cotizacion: {
        Row: {
          cotizacion_id: string
          created_at: string
          edad: number | null
          fecha_nacimiento: string | null
          id: string
          nacionalidad: string | null
          nombre_completo: string
          nro_contacto: string | null
          nro_documento: string | null
          posicion: number
          tipo_documento: string | null
        }
        Insert: {
          cotizacion_id: string
          created_at?: string
          edad?: number | null
          fecha_nacimiento?: string | null
          id?: string
          nacionalidad?: string | null
          nombre_completo?: string
          nro_contacto?: string | null
          nro_documento?: string | null
          posicion?: number
          tipo_documento?: string | null
        }
        Update: {
          cotizacion_id?: string
          created_at?: string
          edad?: number | null
          fecha_nacimiento?: string | null
          id?: string
          nacionalidad?: string | null
          nombre_completo?: string
          nro_contacto?: string | null
          nro_documento?: string | null
          posicion?: number
          tipo_documento?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "pasajeros_cotizacion_cotizacion_id_fkey"
            columns: ["cotizacion_id"]
            isOneToOne: false
            referencedRelation: "cotizaciones"
            referencedColumns: ["id"]
          },
        ]
      }
      providers: {
        Row: {
          contacto: string | null
          created_at: string
          email_contacto: string | null
          id: number
          nombre: string
          telefono: string | null
          tipo_servicio: string | null
        }
        Insert: {
          contacto?: string | null
          created_at?: string
          email_contacto?: string | null
          id?: number
          nombre: string
          telefono?: string | null
          tipo_servicio?: string | null
        }
        Update: {
          contacto?: string | null
          created_at?: string
          email_contacto?: string | null
          id?: number
          nombre?: string
          telefono?: string | null
          tipo_servicio?: string | null
        }
        Relationships: []
      }
      tarifarios: {
        Row: {
          activo: boolean | null
          categoria: string
          ciudad: string
          config_precio: Json
          created_at: string
          currency: string | null
          descripcion: string | null
          id: string
          nombre: string
          proveedor: string
          tipo_precio: string
          updated_at: string
          vigencia_desde: string
          vigencia_hasta: string
        }
        Insert: {
          activo?: boolean | null
          categoria: string
          ciudad: string
          config_precio?: Json
          created_at?: string
          currency?: string | null
          descripcion?: string | null
          id?: string
          nombre: string
          proveedor: string
          tipo_precio: string
          updated_at?: string
          vigencia_desde: string
          vigencia_hasta: string
        }
        Update: {
          activo?: boolean | null
          categoria?: string
          ciudad?: string
          config_precio?: Json
          created_at?: string
          currency?: string | null
          descripcion?: string | null
          id?: string
          nombre?: string
          proveedor?: string
          tipo_precio?: string
          updated_at?: string
          vigencia_desde?: string
          vigencia_hasta?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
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
