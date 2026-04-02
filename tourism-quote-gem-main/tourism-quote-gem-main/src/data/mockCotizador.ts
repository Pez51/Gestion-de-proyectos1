import { 
  Cotizacion, 
  Tarifario, 
  ClienteSimple, 
  CategoriaTarifario,
  TipoPrecio,
  ConfigPorPaquete,
  ConfigPorPersona,
  ConfigPorHabitacion,
  Ciudad
} from "@/types/cotizador";

export const mockClientes: ClienteSimple[] = [
  { id: "CLI-001", nombre: "María García", email: "maria@email.com", telefono: "+51 999 123 456", pais: "Perú" },
  { id: "CLI-002", nombre: "John Smith", email: "john@email.com", telefono: "+1 555 123 456", pais: "USA" },
  { id: "CLI-003", nombre: "Carlos López", email: "carlos@email.com", telefono: "+51 987 654 321", pais: "Perú" },
  { id: "CLI-004", nombre: "Emma Wilson", email: "emma@email.com", telefono: "+44 20 7946 0958", pais: "UK" },
  { id: "CLI-005", nombre: "Hans Mueller", email: "hans@email.com", telefono: "+49 30 12345678", pais: "Alemania" },
  { id: "CLI-006", nombre: "Sophie Dubois", email: "sophie@email.com", telefono: "+33 1 23 45 67 89", pais: "Francia" },
];

export const mockTarifarios: Tarifario[] = [
  // TRANSPORTE
  {
    id: "TAR-001", categoria: "transporte", nombre: "Transfer Aeropuerto Cusco",
    descripcion: "Recojo/dejada aeropuerto - hotel", tipoPrecio: "por_paquete",
    configPrecio: { paquetes: { "Camioneta": { capacidad: 4, precios: { 1: 35, 3: 45 } }, "Sprinter": { capacidad: 10, precios: { 1: 60, 5: 75, 8: 90 } }, "Bus": { capacidad: 40, precios: { 1: 150, 20: 180 } } } } as ConfigPorPaquete,
    ciudad: "cusco", proveedor: "TransTours", vigenciaDesde: "2025-01-01", vigenciaHasta: "2025-12-31", activo: true
  },
  {
    id: "TAR-002", categoria: "transporte", nombre: "Bus Cusco - Ollantaytambo",
    descripcion: "Transporte turístico Valle Sagrado", tipoPrecio: "por_paquete",
    configPrecio: { paquetes: { "Camioneta": { capacidad: 4, precios: { 1: 80 } }, "Sprinter": { capacidad: 10, precios: { 1: 120, 5: 140 } }, "Bus": { capacidad: 40, precios: { 1: 250, 15: 280 } } } } as ConfigPorPaquete,
    ciudad: "cusco", proveedor: "Sacred Valley Tours", vigenciaDesde: "2025-01-01", vigenciaHasta: "2025-12-31", activo: true
  },
  {
    id: "TAR-003", categoria: "transporte", nombre: "Van Privada City Tour",
    descripcion: "Tour día completo con chofer", tipoPrecio: "por_paquete",
    configPrecio: { paquetes: { "Camioneta": { capacidad: 4, precios: { 1: 120, 3: 140 } }, "Sprinter": { capacidad: 10, precios: { 1: 180, 5: 200, 8: 220 } } } } as ConfigPorPaquete,
    ciudad: "cusco", proveedor: "TransTours", vigenciaDesde: "2025-01-01", vigenciaHasta: "2025-12-31", activo: true
  },
  {
    id: "TAR-004", categoria: "transporte", nombre: "Transfer Lima Aeropuerto",
    descripcion: "Recojo/dejada Jorge Chávez", tipoPrecio: "por_paquete",
    configPrecio: { paquetes: { "Sedán": { capacidad: 3, precios: { 1: 45 } }, "Camioneta": { capacidad: 5, precios: { 1: 55, 4: 65 } }, "Van": { capacidad: 10, precios: { 1: 80, 6: 95 } } } } as ConfigPorPaquete,
    ciudad: "lima", proveedor: "Lima Express", vigenciaDesde: "2025-01-01", vigenciaHasta: "2025-12-31", activo: true
  },
  // GUÍA
  {
    id: "TAR-010", categoria: "guia", nombre: "Guía Machu Picchu",
    descripcion: "Guía profesional bilingüe tour 3hrs", tipoPrecio: "por_paquete",
    configPrecio: { paquetes: { "Grupal": { capacidad: 15, precios: { 1: 80, 8: 100 } }, "Privado": { capacidad: 6, precios: { 1: 120, 4: 140 } } } } as ConfigPorPaquete,
    ciudad: "machu_picchu", proveedor: "Guías Cusco", vigenciaDesde: "2025-01-01", vigenciaHasta: "2025-12-31", activo: true
  },
  {
    id: "TAR-011", categoria: "guia", nombre: "Guía Valle Sagrado",
    descripcion: "Tour día completo con almuerzo", tipoPrecio: "por_paquete",
    configPrecio: { paquetes: { "Grupal": { capacidad: 20, precios: { 1: 95, 10: 120 } }, "Privado": { capacidad: 8, precios: { 1: 150, 5: 180 } } } } as ConfigPorPaquete,
    ciudad: "cusco", proveedor: "Guías Cusco", vigenciaDesde: "2025-01-01", vigenciaHasta: "2025-12-31", activo: true
  },
  {
    id: "TAR-012", categoria: "guia", nombre: "Guía City Tour Cusco",
    descripcion: "Recorrido 4 ruinas + catedral", tipoPrecio: "por_paquete",
    configPrecio: { paquetes: { "Grupal": { capacidad: 25, precios: { 1: 45, 12: 60 } }, "Privado": { capacidad: 6, precios: { 1: 90, 4: 110 } } } } as ConfigPorPaquete,
    ciudad: "cusco", proveedor: "Guías Cusco", vigenciaDesde: "2025-01-01", vigenciaHasta: "2025-12-31", activo: true
  },
  // ALIMENTACIÓN
  {
    id: "TAR-020", categoria: "alimentacion", nombre: "Almuerzo Buffet Turístico",
    descripcion: "Buffet típico con show folklore", tipoPrecio: "por_persona",
    configPrecio: { precio: 25, capacidadMax: 100 } as ConfigPorPersona,
    ciudad: "cusco", proveedor: "Tunupa Restaurant", vigenciaDesde: "2025-01-01", vigenciaHasta: "2025-12-31", activo: true
  },
  {
    id: "TAR-021", categoria: "alimentacion", nombre: "Cena Gourmet",
    descripcion: "Restaurante 5 tenedores menú degustación", tipoPrecio: "por_persona",
    configPrecio: { precio: 85, capacidadMax: 40 } as ConfigPorPersona,
    ciudad: "cusco", proveedor: "MAP Café", vigenciaDesde: "2025-01-01", vigenciaHasta: "2025-12-31", activo: true
  },
  {
    id: "TAR-022", categoria: "alimentacion", nombre: "Box Lunch Trekking",
    descripcion: "Almuerzo empacado para excursiones", tipoPrecio: "por_persona",
    configPrecio: { precio: 15, capacidadMax: 200 } as ConfigPorPersona,
    ciudad: "cusco", proveedor: "Catering Andino", vigenciaDesde: "2025-01-01", vigenciaHasta: "2025-12-31", activo: true
  },
  {
    id: "TAR-023", categoria: "alimentacion", nombre: "Almuerzo Valle Sagrado",
    descripcion: "Restaurante campestre típico", tipoPrecio: "por_persona",
    configPrecio: { precio: 35, capacidadMax: 60 } as ConfigPorPersona,
    ciudad: "cusco", proveedor: "Hacienda Sacsayhuamán", vigenciaDesde: "2025-01-01", vigenciaHasta: "2025-12-31", activo: true
  },
  // ENTRADAS
  {
    id: "TAR-030", categoria: "entradas", nombre: "Entrada Machu Picchu",
    descripcion: "Boleto circuito 2 (clásico)", tipoPrecio: "por_persona",
    configPrecio: { precio: 152 } as ConfigPorPersona,
    ciudad: "machu_picchu", proveedor: "Ministerio Cultura", vigenciaDesde: "2025-01-01", vigenciaHasta: "2025-12-31", activo: true
  },
  {
    id: "TAR-031", categoria: "entradas", nombre: "Boleto Turístico Cusco",
    descripcion: "Acceso 16 sitios arqueológicos", tipoPrecio: "por_persona",
    configPrecio: { precio: 130 } as ConfigPorPersona,
    ciudad: "cusco", proveedor: "COSITUC", vigenciaDesde: "2025-01-01", vigenciaHasta: "2025-12-31", activo: true
  },
  {
    id: "TAR-032", categoria: "entradas", nombre: "Entrada Moray y Salineras",
    descripcion: "Boleto combinado", tipoPrecio: "por_persona",
    configPrecio: { precio: 70 } as ConfigPorPersona,
    ciudad: "cusco", proveedor: "COSITUC", vigenciaDesde: "2025-01-01", vigenciaHasta: "2025-12-31", activo: true
  },
  // EXCURSIONES
  {
    id: "TAR-040", categoria: "excursiones", nombre: "Rafting Urubamba",
    descripcion: "Clase III medio día con equipo", tipoPrecio: "por_persona",
    configPrecio: { precio: 65 } as ConfigPorPersona,
    ciudad: "cusco", proveedor: "Cusco Rafting", vigenciaDesde: "2025-01-01", vigenciaHasta: "2025-12-31", activo: true
  },
  {
    id: "TAR-041", categoria: "excursiones", nombre: "Cuatrimotos Valle Sagrado",
    descripcion: "Tour 3 horas con guía", tipoPrecio: "por_persona",
    configPrecio: { precio: 80 } as ConfigPorPersona,
    ciudad: "cusco", proveedor: "Adventure Peru", vigenciaDesde: "2025-01-01", vigenciaHasta: "2025-12-31", activo: true
  },
  {
    id: "TAR-042", categoria: "excursiones", nombre: "Montaña de Colores",
    descripcion: "Full day con almuerzo", tipoPrecio: "por_persona",
    configPrecio: { precio: 45 } as ConfigPorPersona,
    ciudad: "cusco", proveedor: "Andean Treks", vigenciaDesde: "2025-01-01", vigenciaHasta: "2025-12-31", activo: true
  },
  // HOTEL
  {
    id: "TAR-050", categoria: "hotel", nombre: "Hotel Selina Cusco",
    descripcion: "Habitaciones con desayuno incluido", tipoPrecio: "por_habitacion",
    configPrecio: { habitaciones: { "Simple": { precio: 95 }, "Doble": { precio: 150 }, "Triple": { precio: 195 } }, cobra10Pct: false } as ConfigPorHabitacion,
    ciudad: "cusco", proveedor: "Selina Hotels", vigenciaDesde: "2025-01-01", vigenciaHasta: "2025-12-31", activo: true
  },
  {
    id: "TAR-051", categoria: "hotel", nombre: "Palacio del Inka",
    descripcion: "Hotel 5 estrellas Plaza de Armas", tipoPrecio: "por_habitacion",
    configPrecio: { habitaciones: { "Superior": { precio: 280 }, "Deluxe": { precio: 350 }, "Suite": { precio: 520 } }, cobra10Pct: true } as ConfigPorHabitacion,
    ciudad: "cusco", proveedor: "Libertador", vigenciaDesde: "2025-01-01", vigenciaHasta: "2025-12-31", activo: true
  },
  {
    id: "TAR-052", categoria: "hotel", nombre: "Inkaterra Machu Picchu",
    descripcion: "Eco-lodge de lujo Aguas Calientes", tipoPrecio: "por_habitacion",
    configPrecio: { habitaciones: { "Cabaña": { precio: 480 }, "Villa": { precio: 650 }, "Suite Presidencial": { precio: 950 } }, cobra10Pct: true } as ConfigPorHabitacion,
    ciudad: "machu_picchu", proveedor: "Inkaterra", vigenciaDesde: "2025-01-01", vigenciaHasta: "2025-12-31", activo: true
  },
  {
    id: "TAR-053", categoria: "hotel", nombre: "Hostal El Balcón",
    descripcion: "Económico con baño privado", tipoPrecio: "por_habitacion",
    configPrecio: { habitaciones: { "Simple": { precio: 45 }, "Doble": { precio: 65 }, "Matrimonial": { precio: 75 } }, cobra10Pct: false } as ConfigPorHabitacion,
    ciudad: "cusco", proveedor: "El Balcón SAC", vigenciaDesde: "2025-01-01", vigenciaHasta: "2025-12-31", activo: true
  },
  {
    id: "TAR-054", categoria: "hotel", nombre: "Hotel Sonesta Arequipa",
    descripcion: "Hotel céntrico 4 estrellas", tipoPrecio: "por_habitacion",
    configPrecio: { habitaciones: { "Estándar": { precio: 120 }, "Superior": { precio: 160 }, "Suite": { precio: 240 } }, cobra10Pct: true } as ConfigPorHabitacion,
    ciudad: "arequipa", proveedor: "Sonesta", vigenciaDesde: "2025-01-01", vigenciaHasta: "2025-12-31", activo: true
  },
];

export const mockCotizaciones: Cotizacion[] = [
  {
    id: "COT-2025-001", clienteId: "CLI-001", clienteNombre: "María García", clienteEmail: "maria@email.com",
    fechaCheckIn: "2025-03-15", fechaCheckOut: "2025-03-19", duracionNoches: 4, pasajeros: 2,
    notas: "Celebración de aniversario, solicitan habitación con vista",
    servicios: [
      { id: "S001", tarifarioId: "TAR-050", tipo: "hotel", descripcion: "Hotel Selina Cusco - Hab. Doble", cantidad: 4, precioUnitario: 150, subtotal: 600 },
      { id: "S002", tarifarioId: "TAR-001", tipo: "transporte", descripcion: "Transfer Aeropuerto", cantidad: 2, precioUnitario: 25, subtotal: 50 },
    ],
    subtotal: 650, iva: 117, totalCostoProveedor: 767, margenPorcentaje: 38, margenMonto: 469.42, totalCliente: 1236.42,
    estado: "enviada", fechaCreacion: "2025-01-20", fechaActualizacion: "2025-01-22",
    historial: [
      { id: "H001", fecha: "2025-01-20", accion: "creada", usuario: "Admin" },
      { id: "H002", fecha: "2025-01-22", accion: "enviada", usuario: "Admin" },
    ],
    comentarios: [],
  },
  {
    id: "COT-2025-002", clienteId: "CLI-002", clienteNombre: "John Smith", clienteEmail: "john@email.com",
    fechaCheckIn: "2025-04-10", fechaCheckOut: "2025-04-17", duracionNoches: 7, pasajeros: 4,
    notas: "Familia con 2 niños",
    servicios: [
      { id: "S003", tarifarioId: "TAR-051", tipo: "hotel", descripcion: "Palacio del Inka - Suite", cantidad: 7, precioUnitario: 520, subtotal: 3640 },
    ],
    subtotal: 3640, iva: 655.20, totalCostoProveedor: 4295.20, margenPorcentaje: 42, margenMonto: 3109.38, totalCliente: 7404.58,
    estado: "aceptada", fechaCreacion: "2025-01-15", fechaActualizacion: "2025-01-18",
    historial: [
      { id: "H003", fecha: "2025-01-15", accion: "creada", usuario: "Admin" },
      { id: "H004", fecha: "2025-01-18", accion: "aceptada", usuario: "Admin" },
    ],
    comentarios: [],
  },
  {
    id: "COT-2025-003", clienteId: "CLI-003", clienteNombre: "Carlos López", clienteEmail: "carlos@email.com",
    fechaCheckIn: "2025-02-20", fechaCheckOut: "2025-02-23", duracionNoches: 3, pasajeros: 1,
    notas: "Viajero frecuente",
    servicios: [
      { id: "S004", tarifarioId: "TAR-053", tipo: "hotel", descripcion: "Hostal El Balcón", cantidad: 3, precioUnitario: 45, subtotal: 135 },
    ],
    subtotal: 135, iva: 24.30, totalCostoProveedor: 159.30, margenPorcentaje: 25, margenMonto: 53.10, totalCliente: 212.40,
    estado: "borrador", fechaCreacion: "2025-01-24", fechaActualizacion: "2025-01-24",
    historial: [
      { id: "H005", fecha: "2025-01-24", accion: "creada", usuario: "Admin" },
    ],
    comentarios: [],
  },
];

export const tipoServicioLabels: Record<string, string> = {
  hotel: "Hotel", transporte: "Transporte", guia: "Guía",
  alimentacion: "Alimentación", actividad: "Actividad", otro: "Otro",
};

export const unidadPrecioLabels: Record<string, string> = {
  noche: "/noche", persona: "/persona", persona_noche: "/persona/noche",
  servicio: "/servicio", dia: "/día",
};

export const estadoCotizacionLabels: Record<string, string> = {
  borrador: "Borrador", enviada: "Enviada", aceptada: "Aceptada", rechazada: "Rechazada",
};
