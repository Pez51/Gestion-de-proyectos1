export type TipoDocumentoPasajero = 'DNI' | 'Pasaporte' | 'C.E.' | 'Otro';

export interface PasajeroCotizacion {
  id: string;
  cotizacion_id: string;
  nombre_completo: string;
  tipo_documento?: TipoDocumentoPasajero;
  nro_documento?: string;
  fecha_nacimiento?: string | null;
  edad?: number | null;
  nacionalidad?: string;
  nro_contacto?: string;
  posicion: number;
  created_at?: string;
}
