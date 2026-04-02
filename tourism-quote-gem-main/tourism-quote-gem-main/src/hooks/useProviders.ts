import { useState, useEffect, useCallback } from "react";
import type { Provider } from "@/types/providers";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export function useProviders() {
  const [providers, setProviders] = useState<Provider[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchProviders = useCallback(async () => {
    setIsLoading(true);
    const { data, error } = await supabase
      .from("providers")
      .select("*")
      .order("nombre");
    if (error) { console.error(error); }
    else { setProviders(data || []); }
    setIsLoading(false);
  }, []);

  useEffect(() => { fetchProviders(); }, [fetchProviders]);

  const createProvider = {
    mutateAsync: async (provider: Partial<Provider>) => {
      const { data, error } = await supabase
        .from("providers")
        .insert({
          nombre: provider.nombre || "",
          contacto: provider.contacto || null,
          email_contacto: provider.email_contacto || null,
          telefono: provider.telefono || null,
          tipo_servicio: provider.tipo_servicio || null,
        })
        .select()
        .single();
      if (error) { toast.error("Error creando proveedor"); console.error(error); throw error; }
      toast.success("Proveedor creado");
      await fetchProviders();
      return data as Provider;
    },
    isPending: false,
  };

  return { providers, isLoading, createProvider };
}
