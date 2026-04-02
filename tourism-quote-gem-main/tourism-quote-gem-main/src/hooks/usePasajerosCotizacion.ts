import { useState, useEffect, useCallback } from "react";
import { PasajeroCotizacion } from "@/types/pasajero";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export function usePasajerosCotizacion(cotizacionId?: string) {
  const [pasajeros, setPasajeros] = useState<PasajeroCotizacion[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  const fetchPasajeros = useCallback(async () => {
    if (!cotizacionId) { setIsLoading(false); return; }
    setIsLoading(true);

    // Resolve DB id from codigo
    const { data: cot } = await supabase
      .from("cotizaciones")
      .select("id")
      .eq("codigo", cotizacionId)
      .maybeSingle();

    if (!cot) { setIsLoading(false); return; }

    const { data, error } = await supabase
      .from("pasajeros_cotizacion")
      .select("*")
      .eq("cotizacion_id", cot.id)
      .order("posicion");

    if (error) { console.error(error); }
    else {
      setPasajeros(
        (data || []).map(p => ({
          id: p.id,
          cotizacion_id: cotizacionId,
          nombre_completo: p.nombre_completo,
          tipo_documento: (p.tipo_documento as any) || "DNI",
          nro_documento: p.nro_documento || "",
          fecha_nacimiento: p.fecha_nacimiento || null,
          edad: p.edad || null,
          nacionalidad: p.nacionalidad || "",
          nro_contacto: p.nro_contacto || "",
          posicion: p.posicion,
        }))
      );
    }
    setIsLoading(false);
  }, [cotizacionId]);

  useEffect(() => { fetchPasajeros(); }, [fetchPasajeros]);

  const savePasajeros = useCallback(async (items: PasajeroCotizacion[]) => {
    if (!cotizacionId) return;
    setIsSaving(true);

    const { data: cot } = await supabase
      .from("cotizaciones")
      .select("id")
      .eq("codigo", cotizacionId)
      .maybeSingle();

    if (!cot) { setIsSaving(false); return; }

    // Delete existing and re-insert
    await supabase.from("pasajeros_cotizacion").delete().eq("cotizacion_id", cot.id);

    const rows = items.map(p => ({
      cotizacion_id: cot.id,
      nombre_completo: p.nombre_completo,
      tipo_documento: p.tipo_documento || "DNI",
      nro_documento: p.nro_documento || null,
      fecha_nacimiento: p.fecha_nacimiento || null,
      edad: p.edad || null,
      nacionalidad: p.nacionalidad || null,
      nro_contacto: p.nro_contacto || null,
      posicion: p.posicion,
    }));

    if (rows.length > 0) {
      const { error } = await supabase.from("pasajeros_cotizacion").insert(rows);
      if (error) { toast.error("Error guardando pasajeros"); console.error(error); setIsSaving(false); return; }
    }

    setPasajeros(items);
    setIsSaving(false);
    toast.success("Pasajeros guardados");
  }, [cotizacionId]);

  return { pasajeros, isLoading, savePasajeros, isSaving };
}

export function usePasajerosCounts() {
  const [counts, setCounts] = useState(new Map<string, { total: number; completos: number }>());
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetch() {
      const { data } = await supabase
        .from("pasajeros_cotizacion")
        .select("cotizacion_id, nombre_completo");
      if (!data) { setIsLoading(false); return; }

      // Get codigo mapping
      const cotIds = [...new Set(data.map(d => d.cotizacion_id))];
      if (cotIds.length === 0) { setIsLoading(false); return; }
      const { data: cots } = await supabase.from("cotizaciones").select("id, codigo").in("id", cotIds);
      const idToCode = new Map((cots || []).map(c => [c.id, c.codigo]));

      const map = new Map<string, { total: number; completos: number }>();
      for (const p of data) {
        const code = idToCode.get(p.cotizacion_id);
        if (!code) continue;
        const cur = map.get(code) || { total: 0, completos: 0 };
        cur.total++;
        if (p.nombre_completo?.trim()) cur.completos++;
        map.set(code, cur);
      }
      setCounts(map);
      setIsLoading(false);
    }
    fetch();
  }, []);

  return { counts, isLoading };
}
