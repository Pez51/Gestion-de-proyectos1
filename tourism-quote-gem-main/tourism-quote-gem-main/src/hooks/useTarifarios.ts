import { useState, useEffect, useCallback } from "react";
import { Tarifario } from "@/types/cotizador";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

function dbToTarifario(row: any): Tarifario {
  return {
    id: row.id,
    categoria: row.categoria,
    nombre: row.nombre,
    descripcion: row.descripcion || "",
    tipoPrecio: row.tipo_precio,
    configPrecio: row.config_precio as any,
    ciudad: row.ciudad,
    proveedor: row.proveedor,
    vigenciaDesde: row.vigencia_desde,
    vigenciaHasta: row.vigencia_hasta,
    activo: row.activo ?? true,
    currency: row.currency || undefined,
  };
}

function tarifarioToDb(t: Tarifario) {
  return {
    id: t.id,
    categoria: t.categoria,
    nombre: t.nombre,
    descripcion: t.descripcion,
    tipo_precio: t.tipoPrecio,
    config_precio: t.configPrecio as any,
    ciudad: t.ciudad,
    proveedor: t.proveedor,
    vigencia_desde: t.vigenciaDesde,
    vigencia_hasta: t.vigenciaHasta,
    activo: t.activo,
    currency: t.currency || "PEN",
  };
}

export function useTarifarios() {
  const [tarifarios, setTarifarios] = useState<Tarifario[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchTarifarios = useCallback(async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("tarifarios")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) {
      toast.error("Error cargando tarifarios");
      console.error(error);
    } else {
      setTarifarios((data || []).map(dbToTarifario));
    }
    setLoading(false);
  }, []);

  useEffect(() => { fetchTarifarios(); }, [fetchTarifarios]);

  const createTarifario = async (t: Tarifario): Promise<boolean> => {
    const { error } = await supabase.from("tarifarios").insert(tarifarioToDb(t));
    if (error) { toast.error("Error creando tarifario"); console.error(error); return false; }
    toast.success("Tarifario creado");
    await fetchTarifarios();
    return true;
  };

  const updateTarifario = async (t: Tarifario): Promise<boolean> => {
    const { error } = await supabase.from("tarifarios").update(tarifarioToDb(t)).eq("id", t.id);
    if (error) { toast.error("Error actualizando tarifario"); console.error(error); return false; }
    toast.success("Tarifario actualizado");
    await fetchTarifarios();
    return true;
  };

  const deleteTarifario = async (id: string): Promise<boolean> => {
    const { error } = await supabase.from("tarifarios").delete().eq("id", id);
    if (error) { toast.error("Error eliminando tarifario"); console.error(error); return false; }
    toast.success("Tarifario eliminado");
    await fetchTarifarios();
    return true;
  };

  const duplicateTarifario = async (t: Tarifario): Promise<boolean> => {
    const duplicado = { ...tarifarioToDb(t), id: crypto.randomUUID(), nombre: `${t.nombre} (copia)` };
    const { error } = await supabase.from("tarifarios").insert(duplicado);
    if (error) { toast.error("Error duplicando tarifario"); console.error(error); return false; }
    toast.success("Tarifario duplicado");
    await fetchTarifarios();
    return true;
  };

  return { tarifarios, loading, fetchTarifarios, createTarifario, updateTarifario, deleteTarifario, duplicateTarifario };
}
