import { useState, useMemo } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Search, Plus, Minus } from "lucide-react";
import { Tarifario, CategoriaTarifario } from "@/types/cotizador";
import { TipoServicioDia, ServicioSeleccionado } from "./ItinerarioDia";
import { calcPrecio, getPrecioDisplay } from "@/lib/calcPrecio";

interface ServicioSelectorModalProps {
  isOpen: boolean;
  onClose: () => void;
  tipoServicio: TipoServicioDia;
  serviciosSeleccionados: ServicioSeleccionado[];
  onSave: (servicios: ServicioSeleccionado[]) => void;
  pasajeros: number;
  margenCategoria: number;
  tarifarios: Tarifario[];
}

const tipoServicioToCategoria: Record<TipoServicioDia, CategoriaTarifario[]> = {
  transporte: ['transporte'], alimentacion: ['alimentacion'], guia: ['guia'],
  entradas: ['entradas'], excursiones: ['excursiones'], hotel: ['hotel']
};
const tipoLabels: Record<TipoServicioDia, string> = {
  transporte: 'Transporte', alimentacion: 'Alimentación', guia: 'Guía',
  entradas: 'Entradas', excursiones: 'Excursiones', hotel: 'Hotel'
};
const CATEGORIAS_CON_MARGEN: TipoServicioDia[] = ['transporte', 'guia', 'excursiones', 'alimentacion', 'entradas'];

export function ServicioSelectorModal({ isOpen, onClose, tipoServicio, serviciosSeleccionados, onSave, pasajeros, margenCategoria, tarifarios }: ServicioSelectorModalProps) {
  const [search, setSearch] = useState("");
  const [seleccionados, setSeleccionados] = useState<Map<string, { cantidad: number; tarifario: Tarifario }>>(() => {
    const map = new Map();
    serviciosSeleccionados.forEach(s => {
      if (s.tarifarioId) {
        const tarifario = tarifarios.find(t => t.id === s.tarifarioId);
        if (tarifario) map.set(s.tarifarioId, { cantidad: s.cantidad, tarifario });
      }
    });
    return map;
  });

  const tarifariosFiltrados = useMemo(() => {
    const categorias = tipoServicioToCategoria[tipoServicio];
    return tarifarios.filter(t => {
      const matchesCategoria = categorias.includes(t.categoria);
      const matchesSearch = t.nombre.toLowerCase().includes(search.toLowerCase()) || t.descripcion.toLowerCase().includes(search.toLowerCase()) || t.proveedor.toLowerCase().includes(search.toLowerCase());
      return matchesCategoria && matchesSearch && t.activo;
    });
  }, [tipoServicio, search, tarifarios]);

  const getPrecioTarifario = (tarifario: Tarifario, cantidad: number): number => {
    const result = calcPrecio({ tarifario, pax: pasajeros });
    if (tarifario.tipoPrecio === 'por_paquete') return result.precioTotal;
    if (tarifario.tipoPrecio === 'por_habitacion') return result.precioUnitario * cantidad;
    return result.precioUnitario * cantidad;
  };

  const toggleServicio = (tarifario: Tarifario) => {
    const newSeleccionados = new Map(seleccionados);
    if (newSeleccionados.has(tarifario.id)) {
      newSeleccionados.delete(tarifario.id);
    } else {
      const cantidadInicial = tarifario.tipoPrecio === 'por_persona' ? pasajeros : 1;
      newSeleccionados.set(tarifario.id, { cantidad: cantidadInicial, tarifario });
    }
    setSeleccionados(newSeleccionados);
  };

  const updateCantidad = (tarifarioId: string, delta: number) => {
    const newSeleccionados = new Map(seleccionados);
    const item = newSeleccionados.get(tarifarioId);
    if (item) {
      newSeleccionados.set(tarifarioId, { ...item, cantidad: Math.max(1, item.cantidad + delta) });
      setSeleccionados(newSeleccionados);
    }
  };

  const calcularPrecioConMargen = (precioNeto: number, pax: number, margen: number): number => {
    const valorUnitario = precioNeto / pax;
    return valorUnitario * (1 + margen / 100) * pax;
  };

  const handleSave = () => {
    const aplicaMargen = CATEGORIAS_CON_MARGEN.includes(tipoServicio);
    const servicios: ServicioSeleccionado[] = Array.from(seleccionados.entries()).map(([id, data]) => {
      const precioNeto = getPrecioTarifario(data.tarifario, data.cantidad);
      const totalCliente = aplicaMargen ? calcularPrecioConMargen(precioNeto, pasajeros, margenCategoria) : precioNeto;
      return {
        id: `S${Date.now()}-${id}`, tarifarioId: id, nombre: data.tarifario.nombre,
        proveedor: data.tarifario.proveedor || '', precio: precioNeto, cantidad: data.cantidad,
        margen: aplicaMargen ? margenCategoria : undefined, totalCliente: aplicaMargen ? totalCliente : undefined
      };
    });
    onSave(servicios);
    onClose();
  };

  const aplicaMargen = CATEGORIAS_CON_MARGEN.includes(tipoServicio);
  const { totalCosto, totalCliente } = useMemo(() => {
    let costo = 0, cliente = 0;
    seleccionados.forEach(({ cantidad, tarifario }) => {
      const precioServicio = getPrecioTarifario(tarifario, cantidad);
      costo += precioServicio;
      cliente += aplicaMargen ? (precioServicio / pasajeros) * (1 + margenCategoria / 100) * pasajeros : precioServicio;
    });
    return { totalCosto: costo, totalCliente: cliente };
  }, [seleccionados, aplicaMargen, pasajeros, margenCategoria]);

  return (
    <Dialog open={isOpen} onOpenChange={() => onClose()}>
      <DialogContent className="sm:max-w-[600px] max-h-[80vh]">
        <DialogHeader><DialogTitle>Seleccionar {tipoLabels[tipoServicio]}</DialogTitle></DialogHeader>
        <div className="space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Buscar por nombre o proveedor..." value={search} onChange={e => setSearch(e.target.value)} className="pl-10" />
          </div>
          <ScrollArea className="h-[350px] border rounded-lg">
            {tarifariosFiltrados.length === 0 ? (
              <div className="flex items-center justify-center h-full text-muted-foreground">No se encontraron servicios</div>
            ) : (
              <div className="p-2 space-y-2">
                {tarifariosFiltrados.map(tarifario => {
                  const isSelected = seleccionados.has(tarifario.id);
                  const selectedData = seleccionados.get(tarifario.id);
                  const { precio: precioDisplay, unidad } = getPrecioDisplay(tarifario);
                  return (
                    <div key={tarifario.id} className={`flex items-center gap-3 p-3 rounded-lg border transition-all cursor-pointer ${isSelected ? 'bg-primary/10 border-primary' : 'hover:bg-muted/50'}`} onClick={() => toggleServicio(tarifario)}>
                      <Checkbox checked={isSelected} onCheckedChange={() => toggleServicio(tarifario)} onClick={e => e.stopPropagation()} />
                      <div className="flex-1 min-w-0">
                        <div className="font-medium truncate">{tarifario.nombre}</div>
                        <div className="text-sm text-muted-foreground truncate">
                          {tarifario.proveedor && <span className="text-primary">{tarifario.proveedor}</span>}
                          {tarifario.proveedor && " • "}{tarifario.descripcion}
                        </div>
                      </div>
                      <div className="flex items-center gap-3 shrink-0">
                        {isSelected && selectedData && tarifario.tipoPrecio !== 'por_paquete' && (
                          <div className="flex items-center gap-1">
                            <Button variant="outline" size="icon" className="h-7 w-7" onClick={e => { e.stopPropagation(); updateCantidad(tarifario.id, -1); }}><Minus className="h-3 w-3" /></Button>
                            <span className="w-8 text-center font-medium">{selectedData.cantidad}</span>
                            <Button variant="outline" size="icon" className="h-7 w-7" onClick={e => { e.stopPropagation(); updateCantidad(tarifario.id, 1); }}><Plus className="h-3 w-3" /></Button>
                          </div>
                        )}
                        {isSelected && selectedData && tarifario.tipoPrecio === 'por_paquete' && <span className="text-xs text-muted-foreground px-2">Precio fijo</span>}
                        <Badge variant="secondary" className="font-semibold">{precioDisplay}{unidad}</Badge>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </ScrollArea>
          <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
            <span className="text-sm text-muted-foreground">{seleccionados.size} servicios seleccionados</span>
            {aplicaMargen ? (
              <span className="text-lg font-semibold">Costo: S/.{totalCosto.toFixed(2)} cliente: S/.{totalCliente.toFixed(2)}</span>
            ) : (
              <span className="text-lg font-semibold">Total: S/.{totalCosto.toFixed(2)}</span>
            )}
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancelar</Button>
          <Button onClick={handleSave}>Agregar seleccionados</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
