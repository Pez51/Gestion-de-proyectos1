import { 
  Tarifario, 
  CategoriaTarifario, 
  ConfigPorPaquete, 
  ConfigPorPersona, 
  ConfigPorHabitacion,
  ConfigPaquete 
} from "@/types/cotizador";

export interface CalcPrecioParams {
  tarifario: Tarifario;
  pax: number;
  paquete?: string;
  habitacion?: string;
}

export interface CalcPrecioResult {
  precioUnitario: number;
  precioTotal: number;
  descripcion: string;
}

export function calcPrecio(params: CalcPrecioParams): CalcPrecioResult {
  const { tarifario, pax, paquete, habitacion } = params;

  switch (tarifario.tipoPrecio) {
    case 'por_paquete':
      return calcPrecioPaquete(tarifario, pax, paquete);
    case 'por_habitacion':
      return calcPrecioHabitacion(tarifario, habitacion);
    case 'por_persona':
    default:
      return calcPrecioPersona(tarifario, pax);
  }
}

function calcPrecioPaquete(
  tarifario: Tarifario, 
  pax: number, 
  paqueteSeleccionado?: string
): CalcPrecioResult {
  const config = tarifario.configPrecio as ConfigPorPaquete;
  
  if (!config.paquetes || Object.keys(config.paquetes).length === 0) {
    return { precioUnitario: 0, precioTotal: 0, descripcion: "Sin configuración" };
  }

  if (paqueteSeleccionado && config.paquetes[paqueteSeleccionado]) {
    const paquete = config.paquetes[paqueteSeleccionado];
    const precio = getPrecioParaPax(paquete, pax);
    return {
      precioUnitario: precio,
      precioTotal: precio,
      descripcion: `${paqueteSeleccionado} (cap. ${paquete.capacidad})`
    };
  }

  let mejorPaquete: { nombre: string; config: ConfigPaquete; precio: number } | null = null;

  for (const [nombre, paquete] of Object.entries(config.paquetes)) {
    if (paquete.capacidad >= pax) {
      const precio = getPrecioParaPax(paquete, pax);
      if (!mejorPaquete || paquete.capacidad < mejorPaquete.config.capacidad) {
        mejorPaquete = { nombre, config: paquete, precio };
      }
    }
  }

  if (!mejorPaquete) {
    let paqueteMasGrande: { nombre: string; config: ConfigPaquete; precio: number } | null = null;
    for (const [nombre, paquete] of Object.entries(config.paquetes)) {
      if (!paqueteMasGrande || paquete.capacidad > paqueteMasGrande.config.capacidad) {
        const precio = getPrecioParaPax(paquete, pax);
        paqueteMasGrande = { nombre, config: paquete, precio };
      }
    }
    mejorPaquete = paqueteMasGrande;
  }

  if (!mejorPaquete) {
    return { precioUnitario: 0, precioTotal: 0, descripcion: "Sin paquetes disponibles" };
  }

  return {
    precioUnitario: mejorPaquete.precio,
    precioTotal: mejorPaquete.precio,
    descripcion: `${mejorPaquete.nombre} (cap. ${mejorPaquete.config.capacidad})`
  };
}

function getPrecioParaPax(paquete: ConfigPaquete, pax: number): number {
  const rangos = Object.keys(paquete.precios).map(Number).sort((a, b) => a - b);
  let precioAplicable = paquete.precios[rangos[0]];
  
  for (const rango of rangos) {
    if (pax >= rango) {
      precioAplicable = paquete.precios[rango];
    }
  }
  
  return precioAplicable;
}

function calcPrecioHabitacion(
  tarifario: Tarifario,
  habitacionSeleccionada?: string
): CalcPrecioResult {
  const config = tarifario.configPrecio as ConfigPorHabitacion;
  
  if (!config.habitaciones || Object.keys(config.habitaciones).length === 0) {
    return { precioUnitario: 0, precioTotal: 0, descripcion: "Sin configuración" };
  }

  const tipoHabitacion = habitacionSeleccionada || Object.keys(config.habitaciones)[0];
  const habitacion = config.habitaciones[tipoHabitacion];

  if (!habitacion) {
    return { precioUnitario: 0, precioTotal: 0, descripcion: "Habitación no encontrada" };
  }

  let precio = habitacion.precio;
  
  if (config.cobra10Pct) {
    precio = precio * 1.10;
  }

  return {
    precioUnitario: precio,
    precioTotal: precio,
    descripcion: `${tipoHabitacion}${config.cobra10Pct ? ' (+10%)' : ''}`
  };
}

function calcPrecioPersona(tarifario: Tarifario, pax: number): CalcPrecioResult {
  const config = tarifario.configPrecio as ConfigPorPersona;
  
  if (!config.precio) {
    return { precioUnitario: 0, precioTotal: 0, descripcion: "Sin precio configurado" };
  }

  const precioUnitario = config.precio;
  const precioTotal = precioUnitario * pax;

  return {
    precioUnitario,
    precioTotal,
    descripcion: `S/. ${precioUnitario} x ${pax} pax`
  };
}

export function getPrecioDisplay(tarifario: Tarifario): { precio: string; unidad: string } {
  const sym = tarifario.currency === 'PEN' ? 'S/.' : '$';
  
  switch (tarifario.tipoPrecio) {
    case 'por_paquete': {
      const config = tarifario.configPrecio as ConfigPorPaquete;
      const paquetes = Object.entries(config.paquetes || {});
      if (paquetes.length === 0) return { precio: '-', unidad: '' };
      
      const precios: number[] = [];
      paquetes.forEach(([_, v]) => {
        Object.values(v.precios).forEach(p => precios.push(p));
      });
      
      const min = Math.min(...precios);
      const max = Math.max(...precios);
      
      if (min === max) {
        return { precio: `${sym} ${min.toFixed(2)}`, unidad: '/paquete' };
      }
      return { precio: `${sym} ${min.toFixed(2)} - ${max.toFixed(2)}`, unidad: '/paquete' };
    }
    
    case 'por_habitacion': {
      const config = tarifario.configPrecio as ConfigPorHabitacion;
      const habitaciones = Object.entries(config.habitaciones || {});
      if (habitaciones.length === 0) return { precio: '-', unidad: '' };
      
      const precios = habitaciones.map(([_, h]) => h.precio);
      const min = Math.min(...precios);
      const max = Math.max(...precios);
      
      if (min === max) {
        return { precio: `${sym} ${min.toFixed(2)}`, unidad: '/noche' };
      }
      return { precio: `${sym} ${min.toFixed(2)} - ${max.toFixed(2)}`, unidad: '/noche' };
    }
    
    case 'por_persona':
    default: {
      const config = tarifario.configPrecio as ConfigPorPersona;
      return { 
        precio: `${sym} ${(config.precio || 0).toFixed(2)}`, 
        unidad: '/persona' 
      };
    }
  }
}

export const categoriaLabels: Record<CategoriaTarifario, string> = {
  transporte: 'Transporte',
  alimentacion: 'Alimentación',
  guia: 'Guía',
  entradas: 'Entradas',
  excursiones: 'Excursiones',
  hotel: 'Hotel',
};

export const ciudadLabels: Record<string, string> = {
  cusco: 'Cusco',
  lima: 'Lima',
  arequipa: 'Arequipa',
  puno: 'Puno',
  machu_picchu: 'Machu Picchu',
};

export const tipoPrecioLabels: Record<string, string> = {
  por_paquete: 'Por paquete',
  por_persona: 'Por persona',
  por_habitacion: 'Por habitación',
};

export const tipoPrecioColors: Record<string, string> = {
  por_paquete: 'bg-emerald-500 text-white hover:bg-emerald-500',
  por_persona: 'bg-blue-500 text-white hover:bg-blue-500',
  por_habitacion: 'bg-violet-500 text-white hover:bg-violet-500',
};
