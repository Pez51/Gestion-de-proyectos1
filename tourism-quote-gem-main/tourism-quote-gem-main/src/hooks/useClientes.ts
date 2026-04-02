import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";

export interface Cliente {
  id: string;
  nombre: string;
  email: string | null;
  telefono: string | null;
  pais: string;
  tipo_documento: string;
  numero_documento: string | null;
  tours: number;
  estado: string;
  created_at: string;
  updated_at: string;
}

export function useClientes() {
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchClientes = useCallback(async () => {
    setIsLoading(true);
    const { data, error } = await supabase
      .from("clientes")
      .select("*")
      .order("nombre");
    if (error) {
      console.error(error);
    } else {
      setClientes(
        (data || []).map(c => ({
          id: c.id,
          nombre: c.nombre,
          email: c.email,
          telefono: c.telefono,
          pais: c.pais || "Perú",
          tipo_documento: c.tipo_documento || "DNI",
          numero_documento: c.numero_documento,
          tours: c.tours || 0,
          estado: c.estado || "activo",
          created_at: c.created_at,
          updated_at: c.updated_at,
        }))
      );
    }
    setIsLoading(false);
  }, []);

  useEffect(() => { fetchClientes(); }, [fetchClientes]);

  return { clientes, isLoading, fetchClientes };
}
