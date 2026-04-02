export type EstadoCotizacion = 'borrador' | 'enviada' | 'aceptada' | 'rechazada';

export type CategoriaTarifario = 'transporte' | 'alimentacion' | 'guia' | 'entradas' | 'excursiones' | 'hotel';

export type TipoPrecio = 'por_paquete' | 'por_persona' | 'por_habitacion';

export interface ConfigPaquete {
  capacidad: number;
  precios: Record<number, number>;
}

export interface ConfigPorPaquete {
  paquetes: Record<string, ConfigPaquete>;
}

export interface ConfigPorPersona {
  precio: number;
  capacidadMax?: number;
}

export interface TipoHabitacion {
  precio: number;
}

export interface ConfigPorHabitacion {
  habitaciones: Record<string, TipoHabitacion>;
  cobra10Pct?: boolean;
}

export type ConfigPrecio = ConfigPorPaquete | ConfigPorPersona | ConfigPorHabitacion;

export type Ciudad = 'cusco' | 'lima' | 'arequipa' | 'puno' | 'machu_picchu';

export interface Tarifario {
  id: string;
  categoria: CategoriaTarifario;
  nombre: string;
  descripcion: string;
  tipoPrecio: TipoPrecio;
  configPrecio: ConfigPrecio;
  ciudad: Ciudad;
  proveedor: string;
  vigenciaDesde: string;
  vigenciaHasta: string;
  activo: boolean;
  currency?: 'USD' | 'PEN';
}

export type TipoServicio = 'hotel' | 'transporte' | 'guia' | 'alimentacion' | 'actividad' | 'otro';
export type UnidadPrecio = 'noche' | 'persona' | 'persona_noche' | 'servicio' | 'dia';

export interface ServicioCotizado {
  id: string;
  tarifarioId?: string;
  tipo: TipoServicio;
  descripcion: string;
  cantidad: number;
  precioUnitario: number;
  subtotal: number;
}

export interface HistorialCotizacion {
  id: string;
  fecha: string;
  accion: 'creada' | 'editada' | 'enviada' | 'aceptada' | 'rechazada' | 'convertida';
  usuario: string;
  notas?: string;
}

export interface ComentarioInterno {
  id: string;
  fecha: string;
  usuario: string;
  contenido: string;
}

export interface Cotizacion {
  id: string;
  clienteId: string;
  clienteNombre: string;
  clienteEmail?: string;
  fechaCheckIn: string;
  fechaCheckOut: string;
  duracionNoches: number;
  pasajeros: number;
  notas?: string;
  servicios: ServicioCotizado[];
  itinerario?: DiaItinerarioGuardado[];
  subtotal: number;
  iva: number;
  totalCostoProveedor: number;
  margenPorcentaje: number;
  margenMonto: number;
  totalCliente: number;
  estado: EstadoCotizacion;
  fechaCreacion: string;
  fechaActualizacion: string;
  historial: HistorialCotizacion[];
  comentarios: ComentarioInterno[];
  isForeignSale?: boolean;
  monedaCotizacion?: 'USD' | 'PEN';
  exchangeRateAplicado?: number;
}

export interface ServicioSeleccionadoGuardado {
  id: string;
  tarifarioId?: string;
  nombre: string;
  proveedor: string;
  precio: number;
  cantidad: number;
  margen?: number;
  totalCliente?: number;
  currencyOriginal?: 'USD' | 'PEN';
  appliedExchangeRate?: number;
}

export interface ServicioDiaGuardado {
  tipo: 'transporte' | 'alimentacion' | 'guia' | 'entradas' | 'excursiones' | 'hotel';
  servicios: ServicioSeleccionadoGuardado[];
  total: number;
}

export interface DiaItinerarioGuardado {
  id: string;
  numero: number;
  fecha?: string;
  servicios: ServicioDiaGuardado[];
  totalDia: number;
}

export interface ClienteSimple {
  id: string;
  nombre: string;
  email: string;
  telefono?: string;
  pais?: string;
}
