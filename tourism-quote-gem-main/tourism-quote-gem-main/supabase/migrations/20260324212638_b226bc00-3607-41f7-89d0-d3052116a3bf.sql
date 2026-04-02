
-- Create update timestamp function
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

-- CLIENTES
CREATE TABLE public.clientes (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  nombre TEXT NOT NULL,
  email TEXT,
  telefono TEXT,
  pais TEXT DEFAULT 'Perú',
  tipo_documento TEXT DEFAULT 'DNI',
  numero_documento TEXT,
  tours INTEGER DEFAULT 0,
  estado TEXT DEFAULT 'activo',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);
ALTER TABLE public.clientes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow all access to clientes" ON public.clientes FOR ALL USING (true) WITH CHECK (true);
CREATE TRIGGER update_clientes_updated_at BEFORE UPDATE ON public.clientes FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- PROVIDERS
CREATE TABLE public.providers (
  id SERIAL PRIMARY KEY,
  nombre TEXT NOT NULL,
  contacto TEXT,
  email_contacto TEXT,
  telefono TEXT,
  tipo_servicio TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);
ALTER TABLE public.providers ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow all access to providers" ON public.providers FOR ALL USING (true) WITH CHECK (true);

-- TARIFARIOS
CREATE TABLE public.tarifarios (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  categoria TEXT NOT NULL,
  nombre TEXT NOT NULL,
  descripcion TEXT DEFAULT '',
  tipo_precio TEXT NOT NULL,
  config_precio JSONB NOT NULL DEFAULT '{}',
  ciudad TEXT NOT NULL,
  proveedor TEXT NOT NULL,
  vigencia_desde DATE NOT NULL,
  vigencia_hasta DATE NOT NULL,
  activo BOOLEAN DEFAULT true,
  currency TEXT DEFAULT 'PEN',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);
ALTER TABLE public.tarifarios ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow all access to tarifarios" ON public.tarifarios FOR ALL USING (true) WITH CHECK (true);
CREATE TRIGGER update_tarifarios_updated_at BEFORE UPDATE ON public.tarifarios FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- COTIZACIONES
CREATE TABLE public.cotizaciones (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  codigo TEXT NOT NULL UNIQUE,
  cliente_id UUID REFERENCES public.clientes(id),
  cliente_nombre TEXT NOT NULL,
  cliente_email TEXT,
  fecha_check_in DATE NOT NULL,
  fecha_check_out DATE NOT NULL,
  duracion_noches INTEGER NOT NULL,
  pasajeros INTEGER NOT NULL,
  notas TEXT,
  servicios JSONB DEFAULT '[]',
  itinerario JSONB DEFAULT '[]',
  subtotal NUMERIC(12,2) DEFAULT 0,
  iva NUMERIC(12,2) DEFAULT 0,
  total_costo_proveedor NUMERIC(12,2) DEFAULT 0,
  margen_porcentaje NUMERIC(5,2) DEFAULT 0,
  margen_monto NUMERIC(12,2) DEFAULT 0,
  total_cliente NUMERIC(12,2) DEFAULT 0,
  estado TEXT NOT NULL DEFAULT 'borrador',
  historial JSONB DEFAULT '[]',
  comentarios JSONB DEFAULT '[]',
  is_foreign_sale BOOLEAN DEFAULT false,
  moneda_cotizacion TEXT DEFAULT 'PEN',
  exchange_rate_aplicado NUMERIC(10,4),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);
ALTER TABLE public.cotizaciones ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow all access to cotizaciones" ON public.cotizaciones FOR ALL USING (true) WITH CHECK (true);
CREATE TRIGGER update_cotizaciones_updated_at BEFORE UPDATE ON public.cotizaciones FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- PASAJEROS COTIZACION
CREATE TABLE public.pasajeros_cotizacion (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  cotizacion_id UUID NOT NULL REFERENCES public.cotizaciones(id) ON DELETE CASCADE,
  nombre_completo TEXT NOT NULL DEFAULT '',
  tipo_documento TEXT DEFAULT 'DNI',
  nro_documento TEXT,
  fecha_nacimiento DATE,
  edad INTEGER,
  nacionalidad TEXT,
  nro_contacto TEXT,
  posicion INTEGER NOT NULL DEFAULT 1,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);
ALTER TABLE public.pasajeros_cotizacion ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow all access to pasajeros_cotizacion" ON public.pasajeros_cotizacion FOR ALL USING (true) WITH CHECK (true);
