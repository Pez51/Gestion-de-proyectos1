import { useState, useMemo } from 'react';
import { DiaItinerarioGuardado, ServicioSeleccionadoGuardado, Tarifario } from '@/types/cotizador';
import { calcPrecio } from '@/lib/calcPrecio';

export function useItinerario(pax: number, margenPorcentaje: number, ivaPorcentaje: number = 18) {
  const [itinerario, setItinerario] = useState<DiaItinerarioGuardado[]>([]);

  // Agregar un nuevo día vacío al itinerario
  const agregarDia = () => {
    const nuevoDia: DiaItinerarioGuardado = {
      id: crypto.randomUUID(),
      numero: itinerario.length + 1,
      servicios: [],
      totalDia: 0,
    };
    setItinerario([...itinerario, nuevoDia]);
  };

  // Agregar un servicio desde el Tarifario a un día específico
  const agregarServicio = (diaId: string, tarifario: Tarifario, categoriaIndex: number) => {
    // Calculamos el precio real usando tu motor existente
    const { precioTotal, descripcion } = calcPrecio({ tarifario, pax });

    const nuevoServicio: ServicioSeleccionadoGuardado = {
      id: crypto.randomUUID(),
      tarifarioId: tarifario.id,
      nombre: tarifario.nombre,
      proveedor: tarifario.proveedor,
      precio: precioTotal,
      cantidad: 1,
    };

    setItinerario(prev => prev.map(dia => {
      if (dia.id !== diaId) return dia;
      
      // Si la categoría de servicio (transporte, hotel, etc) no existe en el día, la creamos
      const serviciosActualizados = [...dia.servicios];
      if (!serviciosActualizados[categoriaIndex]) {
        serviciosActualizados[categoriaIndex] = {
           tipo: tarifario.categoria,
           servicios: [],
           total: 0
        };
      }
      
      serviciosActualizados[categoriaIndex].servicios.push(nuevoServicio);
      serviciosActualizados[categoriaIndex].total += nuevoServicio.precio;
      
      return { ...dia, servicios: serviciosActualizados, totalDia: dia.totalDia + nuevoServicio.precio };
    }));
  };

  // Eliminar un servicio de un día
  const eliminarServicio = (diaId: string, categoriaIndex: number, servicioId: string) => {
    setItinerario(prev => prev.map(dia => {
      if (dia.id !== diaId) return dia;
      
      const serviciosCopia = [...dia.servicios];
      const categoria = serviciosCopia[categoriaIndex];
      const servicioAEliminar = categoria.servicios.find(s => s.id === servicioId);
      
      if (servicioAEliminar) {
        categoria.servicios = categoria.servicios.filter(s => s.id !== servicioId);
        categoria.total -= servicioAEliminar.precio;
        dia.totalDia -= servicioAEliminar.precio;
      }
      
      return { ...dia, servicios: serviciosCopia };
    }));
  };

  // Cálculo memoizado de totales financieros
  const totales = useMemo(() => {
    const costoProveedor = itinerario.reduce((acc, dia) => acc + dia.totalDia, 0);
    const margenMonto = costoProveedor * (margenPorcentaje / 100);
    const subtotal = costoProveedor + margenMonto;
    const iva = subtotal * (ivaPorcentaje / 100);
    const totalCliente = subtotal + iva;

    return { costoProveedor, margenMonto, subtotal, iva, totalCliente };
  }, [itinerario, margenPorcentaje, ivaPorcentaje]);

  return {
    itinerario,
    totales,
    agregarDia,
    agregarServicio,
    eliminarServicio,
    setItinerario // Por si necesitas cargar una cotización guardada
  };
}