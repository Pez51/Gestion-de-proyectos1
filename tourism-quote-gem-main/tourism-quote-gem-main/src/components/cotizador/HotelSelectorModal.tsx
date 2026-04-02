import { useState, useMemo } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, Hotel, Plus, Minus, BedDouble, BedSingle, Users, Bed } from "lucide-react";
import { Tarifario, ConfigPorHabitacion } from "@/types/cotizador";
import { ServicioSeleccionado } from "./ItinerarioDia";

interface HotelSelectorModalProps {
  isOpen: boolean;
  onClose: () => void;
  serviciosSeleccionados: ServicioSeleccionado[];
  onSave: (servicios: ServicioSeleccionado[]) => void;
  pasajeros: number;
  margenCategoria: number;
  clientePais: string;
  tarifarios: Tarifario[];
}

interface HabitacionCantidad { tipo: string; cantidad: number; precioBase: number; capacidad: number; }

const IGV_PERU = 0.18;
const SERVICIO_HOTEL = 0.10;

function getDivisorHabitacion(nombre: string): number {
  const n = nombre.toLowerCase();
  if (n.includes('suite2')) return 2;
  if (n.includes('suite1')) return 1;
  if (n.includes('doble') || n.includes('matrimonial')) return 2;
  if (n.includes('triple')) return 3;
  return 1;
}

export function HotelSelectorModal({ isOpen, onClose, serviciosSeleccionados, onSave, pasajeros, margenCategoria, clientePais, tarifarios }: HotelSelectorModalProps) {
  const [search, setSearch] = useState("");
  const [hotelSeleccionado, setHotelSeleccionado] = useState<Tarifario | null>(null);
  const [habitaciones, setHabitaciones] = useState<HabitacionCantidad[]>([]);
  const [camasAdicionales, setCamasAdicionales] = useState(0);
  const [precioCamaAdicional, setPrecioCamaAdicional] = useState(0);

  const hoteles = useMemo(() => tarifarios.filter(t => t.categoria === 'hotel' && t.activo && (t.nombre.toLowerCase().includes(search.toLowerCase()) || t.proveedor?.toLowerCase().includes(search.toLowerCase()))), [search, tarifarios]);

  const seleccionarHotel = (hotelId: string) => {
    const hotel = hoteles.find(h => h.id === hotelId);
    if (!hotel) return;
    setHotelSeleccionado(hotel);
    const config = hotel.configPrecio as ConfigPorHabitacion;
    if (config.habitaciones) {
      setHabitaciones(Object.entries(config.habitaciones).filter(([tipo]) => tipo.toLowerCase() !== 'camas adicionales').map(([tipo, data]) => ({ tipo, cantidad: 0, precioBase: data.precio, capacidad: getDivisorHabitacion(tipo) })));
      const camasConfig = config.habitaciones['Camas Adicionales'] || config.habitaciones['camas adicionales'];
      setPrecioCamaAdicional(camasConfig?.precio || 0);
    }
    setCamasAdicionales(0);
  };

  const updateCantidadHabitacion = (tipo: string, delta: number) => {
    setHabitaciones(prev => prev.map(h => h.tipo === tipo ? { ...h, cantidad: Math.max(0, h.cantidad + delta) } : h));
  };

  const calculos = useMemo(() => {
    if (!hotelSeleccionado || habitaciones.length === 0) return { costoBase: 0, subtotalHabitaciones: 0, totalCamas: 0, servicio: 0, igv: 0, costoConImpuestos: 0, margenMonto: 0, total: 0, preciosPorPersona: {} as Record<string, number>, esClientePeruano: false };
    const config = hotelSeleccionado.configPrecio as ConfigPorHabitacion;
    const aplicaServicio = config.cobra10Pct || false;
    const esClientePeruano = clientePais?.toLowerCase() === 'perú' || clientePais?.toLowerCase() === 'peru';
    let subtotalHabitaciones = 0;
    const preciosPorPersona: Record<string, number> = {};
    habitaciones.forEach(h => {
      const precioPorPersona = h.precioBase / h.capacidad;
      preciosPorPersona[h.tipo] = precioPorPersona;
      if (h.cantidad > 0) subtotalHabitaciones += precioPorPersona * h.capacidad * h.cantidad;
    });
    const totalCamas = camasAdicionales * precioCamaAdicional;
    const costoBase = subtotalHabitaciones + totalCamas;
    const servicio = aplicaServicio ? subtotalHabitaciones * SERVICIO_HOTEL : 0;
    const igv = esClientePeruano ? subtotalHabitaciones * IGV_PERU : 0;
    const costoConImpuestos = costoBase + servicio + igv;
    const factorMargen = 1 + (margenCategoria / 100);
    return { costoBase, subtotalHabitaciones, totalCamas, servicio, igv, costoConImpuestos, margenMonto: costoConImpuestos * (margenCategoria / 100), total: costoConImpuestos * factorMargen, preciosPorPersona, esClientePeruano };
  }, [hotelSeleccionado, habitaciones, camasAdicionales, precioCamaAdicional, clientePais, margenCategoria]);

  const totalHabitacionesCount = habitaciones.reduce((sum, h) => sum + h.cantidad, 0);

  const handleSave = () => {
    if (!hotelSeleccionado) { onClose(); return; }
    if (totalHabitacionesCount === 0 && camasAdicionales === 0) { onSave([]); onClose(); return; }
    const config = hotelSeleccionado.configPrecio as ConfigPorHabitacion;
    const aplicaServicio = config.cobra10Pct || false;
    const esClientePeruano = clientePais?.toLowerCase() === 'perú' || clientePais?.toLowerCase() === 'peru';
    const factorMargen = 1 + (margenCategoria / 100);
    const servicios: ServicioSeleccionado[] = [];
    habitaciones.filter(h => h.cantidad > 0).forEach(h => {
      const precioBaseHab = h.precioBase * h.cantidad;
      const costoConImp = precioBaseHab + (aplicaServicio ? precioBaseHab * SERVICIO_HOTEL : 0) + (esClientePeruano ? precioBaseHab * IGV_PERU : 0);
      servicios.push({ id: `HOTEL-${h.tipo}-${Date.now()}`, tarifarioId: hotelSeleccionado.id, nombre: `${hotelSeleccionado.nombre} - ${h.tipo}`, proveedor: hotelSeleccionado.proveedor || '', precio: costoConImp, cantidad: h.cantidad, margen: margenCategoria, totalCliente: costoConImp * factorMargen });
    });
    if (camasAdicionales > 0 && precioCamaAdicional > 0) {
      const totalCamas = camasAdicionales * precioCamaAdicional;
      servicios.push({ id: `HOTEL-CamaAdicional-${Date.now()}`, tarifarioId: hotelSeleccionado.id, nombre: `${hotelSeleccionado.nombre} - Cama Adicional`, proveedor: hotelSeleccionado.proveedor || '', precio: totalCamas, cantidad: camasAdicionales, margen: margenCategoria, totalCliente: totalCamas * factorMargen });
    }
    onSave(servicios);
    onClose();
  };

  const handleClose = () => { setHotelSeleccionado(null); setHabitaciones([]); setCamasAdicionales(0); setSearch(""); onClose(); };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[650px] max-h-[85vh]" style={{ zIndex: 10000 }}>
        <DialogHeader><DialogTitle className="flex items-center gap-2"><Hotel className="h-5 w-5 text-rose-500" />Seleccionar Hospedaje</DialogTitle></DialogHeader>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label>Hotel</Label>
            <Select value={hotelSeleccionado?.id || ""} onValueChange={seleccionarHotel}>
              <SelectTrigger><SelectValue placeholder="Seleccionar hotel..." /></SelectTrigger>
              <SelectContent style={{ zIndex: 10001 }}>
                <ScrollArea className="h-[200px]">
                  {hoteles.length === 0 ? <div className="p-4 text-center text-muted-foreground">No se encontraron hoteles</div> : hoteles.map(hotel => (
                    <SelectItem key={hotel.id} value={hotel.id}><div className="flex flex-col"><span className="font-medium">{hotel.nombre}</span><span className="text-xs text-muted-foreground">{hotel.proveedor} • {hotel.ciudad}</span></div></SelectItem>
                  ))}
                </ScrollArea>
              </SelectContent>
            </Select>
          </div>
          {hotelSeleccionado && habitaciones.length > 0 && (
            <div className="space-y-4 p-4 bg-muted/30 rounded-lg">
              <div className="flex items-center justify-between"><Label className="text-base font-semibold">Cantidades</Label><Badge variant="outline">{pasajeros} pasajeros</Badge></div>
              <div className="grid grid-cols-2 gap-3">
                {habitaciones.map(hab => {
                  const IconHab = hab.tipo.toLowerCase().includes('simple') ? BedSingle : hab.tipo.toLowerCase().includes('doble') || hab.tipo.toLowerCase().includes('matrimonial') ? BedDouble : hab.tipo.toLowerCase().includes('triple') ? Users : Bed;
                  return (
                    <div key={hab.tipo} className="flex items-center justify-between p-3 bg-background rounded-lg border">
                      <div className="flex items-center gap-2"><IconHab className="h-4 w-4 text-muted-foreground" /><div><span className="font-medium text-sm">{hab.tipo}</span><span className="text-xs text-muted-foreground block">S/.{calculos.preciosPorPersona[hab.tipo]?.toFixed(2) || '0.00'}/pers</span></div></div>
                      <div className="flex items-center gap-1">
                        <Button variant="outline" size="icon" className="h-7 w-7" onClick={() => updateCantidadHabitacion(hab.tipo, -1)}><Minus className="h-3 w-3" /></Button>
                        <span className="w-8 text-center font-medium">{hab.cantidad}</span>
                        <Button variant="outline" size="icon" className="h-7 w-7" onClick={() => updateCantidadHabitacion(hab.tipo, 1)}><Plus className="h-3 w-3" /></Button>
                      </div>
                    </div>
                  );
                })}
              </div>
              {precioCamaAdicional > 0 && (
                <div className="flex items-center justify-between p-3 bg-background rounded-lg border">
                  <div className="flex items-center gap-2"><Bed className="h-4 w-4 text-amber-500" /><div><span className="font-medium text-sm">Camas adicionales</span><span className="text-xs text-muted-foreground block">S/.{precioCamaAdicional.toFixed(2)}/noche</span></div></div>
                  <div className="flex items-center gap-1">
                    <Button variant="outline" size="icon" className="h-7 w-7" onClick={() => setCamasAdicionales(Math.max(0, camasAdicionales - 1))}><Minus className="h-3 w-3" /></Button>
                    <span className="w-8 text-center font-medium">{camasAdicionales}</span>
                    <Button variant="outline" size="icon" className="h-7 w-7" onClick={() => setCamasAdicionales(camasAdicionales + 1)}><Plus className="h-3 w-3" /></Button>
                  </div>
                </div>
              )}
            </div>
          )}
          {hotelSeleccionado && (totalHabitacionesCount > 0 || camasAdicionales > 0) && (
            <div className="space-y-2 p-4 bg-muted/50 rounded-lg">
              <div className="flex justify-between font-medium"><span>Costo c/Impuestos:</span><span>S/.{calculos.costoConImpuestos.toFixed(2)}</span></div>
              <div className="flex justify-between text-green-600"><span>Margen {margenCategoria}%:</span><span>+S/.{calculos.margenMonto.toFixed(2)}</span></div>
              <div className="border-t pt-2 flex justify-between items-center"><span className="text-lg font-bold">TOTAL CLIENTE:</span><span className="text-xl font-bold text-primary">S/.{calculos.total.toFixed(2)}</span></div>
            </div>
          )}
          {!hotelSeleccionado && <div className="text-center py-8 text-muted-foreground"><Hotel className="h-12 w-12 mx-auto mb-2 opacity-50" /><p>Selecciona un hotel para configurar habitaciones</p></div>}
        </div>
        <DialogFooter><Button variant="outline" onClick={handleClose}>Cancelar</Button><Button onClick={handleSave} disabled={!hotelSeleccionado}>Agregar Hotel</Button></DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
