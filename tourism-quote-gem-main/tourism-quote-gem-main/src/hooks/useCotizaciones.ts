import { useState, useCallback, useEffect } from "react";
import { Cotizacion } from "@/types/cotizador";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

function dbToCotizacion(row: any): Cotizacion {
  return {
    id: row.codigo,
    clienteId: row.cliente_id || "",
    clienteNombre: row.cliente_nombre,
    clienteEmail: row.cliente_email || undefined,
    fechaCheckIn: row.fecha_check_in,
    fechaCheckOut: row.fecha_check_out,
    duracionNoches: row.duracion_noches,
    pasajeros: row.pasajeros,
    notas: row.notas || undefined,
    servicios: (row.servicios as any[]) || [],
    itinerario: (row.itinerario as any[]) || undefined,
    subtotal: Number(row.subtotal) || 0,
    iva: Number(row.iva) || 0,
    totalCostoProveedor: Number(row.total_costo_proveedor) || 0,
    margenPorcentaje: Number(row.margen_porcentaje) || 0,
    margenMonto: Number(row.margen_monto) || 0,
    totalCliente: Number(row.total_cliente) || 0,
    estado: row.estado as any,
    fechaCreacion: row.created_at,
    fechaActualizacion: row.updated_at,
    historial: (row.historial as any[]) || [],
    comentarios: (row.comentarios as any[]) || [],
    isForeignSale: row.is_foreign_sale || false,
    monedaCotizacion: row.moneda_cotizacion || undefined,
    exchangeRateAplicado: row.exchange_rate_aplicado ? Number(row.exchange_rate_aplicado) : undefined,
    
  };
}

export function useCotizaciones() {
  const [cotizaciones, setCotizaciones] = useState<Cotizacion[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  const fetchCotizaciones = useCallback(async () => {
    setIsLoading(true);
    const { data, error } = await supabase
      .from("cotizaciones")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) {
      toast.error("Error cargando cotizaciones");
      console.error(error);
    } else {
      setCotizaciones((data || []).map(dbToCotizacion));
    }
    setIsLoading(false);
  }, []);

  useEffect(() => { fetchCotizaciones(); }, [fetchCotizaciones]);

  const saveCotizacion = useCallback(async (cotizacion: Partial<Cotizacion>) => {
    setIsSaving(true);
    const dbData: any = {
      codigo: cotizacion.id!,
      cliente_id: cotizacion.clienteId || null,
      cliente_nombre: cotizacion.clienteNombre!,
      cliente_email: cotizacion.clienteEmail || null,
      fecha_check_in: cotizacion.fechaCheckIn!,
      fecha_check_out: cotizacion.fechaCheckOut!,
      duracion_noches: cotizacion.duracionNoches!,
      pasajeros: cotizacion.pasajeros!,
      notas: cotizacion.notas || null,
      servicios: cotizacion.servicios || [],
      itinerario: cotizacion.itinerario || [],
      subtotal: cotizacion.subtotal || 0,
      iva: cotizacion.iva || 0,
      total_costo_proveedor: cotizacion.totalCostoProveedor || 0,
      margen_porcentaje: cotizacion.margenPorcentaje || 0,
      margen_monto: cotizacion.margenMonto || 0,
      total_cliente: cotizacion.totalCliente || 0,
      estado: cotizacion.estado || "borrador",
      historial: cotizacion.historial || [],
      comentarios: cotizacion.comentarios || [],
      is_foreign_sale: cotizacion.isForeignSale || false,
      moneda_cotizacion: cotizacion.monedaCotizacion || "PEN",
      exchange_rate_aplicado: cotizacion.exchangeRateAplicado || null,
    };

    // Check if exists by codigo
    const { data: existing } = await supabase
      .from("cotizaciones")
      .select("id")
      .eq("codigo", cotizacion.id!)
      .maybeSingle();

    let error;
    if (existing) {
      ({ error } = await supabase.from("cotizaciones").update(dbData).eq("id", existing.id));
    } else {
      ({ error } = await supabase.from("cotizaciones").insert(dbData));
    }

    if (error) {
      toast.error("Error guardando cotización");
      console.error(error);
    } else {
      await fetchCotizaciones();
    }
    setIsSaving(false);
  }, [fetchCotizaciones]);

  const updateEstado = useCallback(async ({ id, estado }: { id: string; estado: string }) => {
    const { error } = await supabase
      .from("cotizaciones")
      .update({ estado })
      .eq("codigo", id);
    if (error) {
      toast.error("Error actualizando estado");
      console.error(error);
    } else {
      toast.success("Estado actualizado");
      await fetchCotizaciones();
    }
  }, [fetchCotizaciones]);

  return { cotizaciones, isLoading, saveCotizacion, updateEstado, isSaving };
}
