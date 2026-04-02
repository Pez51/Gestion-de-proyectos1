export interface Provider {
  id: number;
  nombre: string;
  contacto: string | null;
  email_contacto: string | null;
  telefono: string | null;
  tipo_servicio: string | null;
  created_at: string;
}
