import { useState, useEffect } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Trash2, Package, User, Hotel } from "lucide-react";
import { TipoPrecio, ConfigPrecio, ConfigPorPaquete, ConfigPorPersona, ConfigPorHabitacion } from "@/types/cotizador";

interface ConfigPrecioEditorProps { tipoPrecio: TipoPrecio; configPrecio: ConfigPrecio; onTipoPrecioChange: (tipo: TipoPrecio) => void; onConfigPrecioChange: (config: ConfigPrecio) => void; }

const defaultPaquetes = [{ nombre: "Camioneta", capacidad: 2 },{ nombre: "SPC (3-4pax)", capacidad: 4 },{ nombre: "SPC (5-8pax)", capacidad: 8 },{ nombre: "SPL", capacidad: 14 },{ nombre: "Minibus", capacidad: 20 },{ nombre: "Bus", capacidad: 40 }];
const defaultHabitaciones = ["Simple", "Doble", "Matrimonial", "Camas Adicionales"];

export function ConfigPrecioEditor({ tipoPrecio, configPrecio, onTipoPrecioChange, onConfigPrecioChange }: ConfigPrecioEditorProps) {
  const [paquetes, setPaquetes] = useState<Array<{ nombre: string; capacidad: number; precio: number }>>([]);
  const [precioPorPersona, setPrecioPorPersona] = useState(0);
  const [capacidadMax, setCapacidadMax] = useState<number | undefined>();
  const [habitaciones, setHabitaciones] = useState<Array<{ nombre: string; precio: number }>>([]);
  const [cobra10Pct, setCobra10Pct] = useState(false);

  useEffect(() => {
    if (tipoPrecio === "por_paquete") {
      const config = configPrecio as ConfigPorPaquete;
      if (config.paquetes) {
        const list = Object.entries(config.paquetes).map(([nombre, data]) => ({ nombre, capacidad: data.capacidad, precio: data.precios[1] || 0 }));
        setPaquetes(list.length > 0 ? list : defaultPaquetes.map(v => ({ ...v, precio: 0 })));
      } else setPaquetes(defaultPaquetes.map(v => ({ ...v, precio: 0 })));
    } else if (tipoPrecio === "por_persona") {
      const config = configPrecio as ConfigPorPersona;
      setPrecioPorPersona(config.precio || 0);
      setCapacidadMax(config.capacidadMax);
    } else if (tipoPrecio === "por_habitacion") {
      const config = configPrecio as ConfigPorHabitacion;
      if (config.habitaciones) {
        const list = Object.entries(config.habitaciones).map(([nombre, data]) => ({ nombre, precio: data.precio }));
        setHabitaciones(list.length > 0 ? list : defaultHabitaciones.map(h => ({ nombre: h, precio: 0 })));
      } else setHabitaciones(defaultHabitaciones.map(h => ({ nombre: h, precio: 0 })));
      setCobra10Pct(config.cobra10Pct || false);
    }
  }, [tipoPrecio]);

  const updatePaqueteConfig = (np: typeof paquetes) => { setPaquetes(np); onConfigPrecioChange({ paquetes: Object.fromEntries(np.map(v => [v.nombre, { capacidad: v.capacidad, precios: { 1: v.precio } }])) }); };
  const updatePersonaConfig = (precio: number, cap?: number) => { setPrecioPorPersona(precio); setCapacidadMax(cap); onConfigPrecioChange({ precio, ...(cap !== undefined && { capacidadMax: cap }) }); };
  const updateHabitacionConfig = (nh: typeof habitaciones, pct: boolean) => { setHabitaciones(nh); setCobra10Pct(pct); onConfigPrecioChange({ habitaciones: Object.fromEntries(nh.map(h => [h.nombre, { precio: h.precio }])), cobra10Pct: pct }); };

  const handleTipoPrecioChange = (tipo: TipoPrecio) => {
    onTipoPrecioChange(tipo);
    if (tipo === "por_paquete") onConfigPrecioChange({ paquetes: Object.fromEntries(defaultPaquetes.map(v => [v.nombre, { capacidad: v.capacidad, precios: { 1: 0 } }])) });
    else if (tipo === "por_persona") onConfigPrecioChange({ precio: 0 });
    else onConfigPrecioChange({ habitaciones: Object.fromEntries(defaultHabitaciones.map(h => [h, { precio: 0 }])), cobra10Pct: false });
  };

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label>Tipo de Precio</Label>
        <Select value={tipoPrecio} onValueChange={v => handleTipoPrecioChange(v as TipoPrecio)}>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="por_paquete"><div className="flex items-center gap-2"><Package className="h-4 w-4" />Por Paquete</div></SelectItem>
            <SelectItem value="por_persona"><div className="flex items-center gap-2"><User className="h-4 w-4" />Por Persona</div></SelectItem>
            <SelectItem value="por_habitacion"><div className="flex items-center gap-2"><Hotel className="h-4 w-4" />Por Habitación</div></SelectItem>
          </SelectContent>
        </Select>
      </div>
      {tipoPrecio === "por_paquete" && (
        <div className="space-y-3 p-4 bg-muted/50 rounded-lg">
          <div className="flex items-center justify-between"><Label className="text-sm font-medium">Paquetes</Label><Button type="button" variant="outline" size="sm" onClick={() => updatePaqueteConfig([...paquetes, { nombre: "Nuevo", capacidad: 4, precio: 0 }])}><Plus className="h-4 w-4 mr-1" />Agregar</Button></div>
          {paquetes.map((v, idx) => (
            <div key={idx} className="grid grid-cols-12 gap-2 items-center">
              <div className="col-span-4"><Input placeholder="Nombre" value={v.nombre} onChange={e => { const n = [...paquetes]; n[idx].nombre = e.target.value; updatePaqueteConfig(n); }} /></div>
              <div className="col-span-3"><div className="flex items-center gap-1"><Input type="number" min={1} value={v.capacidad} onChange={e => { const n = [...paquetes]; n[idx].capacidad = parseInt(e.target.value) || 1; updatePaqueteConfig(n); }} /><span className="text-xs text-muted-foreground">pax</span></div></div>
              <div className="col-span-4"><div className="flex items-center gap-1"><span className="text-xs text-muted-foreground">S/.</span><Input type="number" min={0} step={0.01} value={v.precio} onChange={e => { const n = [...paquetes]; n[idx].precio = parseFloat(e.target.value) || 0; updatePaqueteConfig(n); }} /></div></div>
              <div className="col-span-1">{paquetes.length > 1 && <Button type="button" variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => updatePaqueteConfig(paquetes.filter((_, i) => i !== idx))}><Trash2 className="h-4 w-4" /></Button>}</div>
            </div>
          ))}
        </div>
      )}
      {tipoPrecio === "por_persona" && (
        <div className="space-y-3 p-4 bg-muted/50 rounded-lg"><div className="grid grid-cols-2 gap-4"><div className="space-y-2"><Label>Precio por persona (S/.)</Label><Input type="number" min={0} step={0.01} value={precioPorPersona} onChange={e => updatePersonaConfig(parseFloat(e.target.value) || 0, capacidadMax)} /></div><div className="space-y-2"><Label>Capacidad máxima (opcional)</Label><Input type="number" min={1} placeholder="Sin límite" value={capacidadMax ?? ""} onChange={e => updatePersonaConfig(precioPorPersona, e.target.value ? parseInt(e.target.value) : undefined)} /></div></div></div>
      )}
      {tipoPrecio === "por_habitacion" && (
        <div className="space-y-3 p-4 bg-muted/50 rounded-lg">
          <div className="flex items-center justify-between"><Label className="text-sm font-medium">Habitaciones</Label><Button type="button" variant="outline" size="sm" onClick={() => updateHabitacionConfig([...habitaciones, { nombre: "Nueva", precio: 0 }], cobra10Pct)}><Plus className="h-4 w-4 mr-1" />Agregar</Button></div>
          <div className="grid grid-cols-2 gap-3">
            {habitaciones.map((h, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <Input placeholder="Tipo" value={h.nombre} className="flex-1" onChange={e => { const n = [...habitaciones]; n[idx].nombre = e.target.value; updateHabitacionConfig(n, cobra10Pct); }} />
                <div className="flex items-center gap-1 flex-1"><span className="text-xs text-muted-foreground">S/.</span><Input type="number" min={0} step={0.01} value={h.precio} onChange={e => { const n = [...habitaciones]; n[idx].precio = parseFloat(e.target.value) || 0; updateHabitacionConfig(n, cobra10Pct); }} /></div>
                {habitaciones.length > 1 && <Button type="button" variant="ghost" size="icon" className="h-8 w-8 text-destructive shrink-0" onClick={() => updateHabitacionConfig(habitaciones.filter((_, i) => i !== idx), cobra10Pct)}><Trash2 className="h-4 w-4" /></Button>}
              </div>
            ))}
          </div>
          <div className="flex items-center space-x-2 pt-2 border-t"><Checkbox id="cobra10pct" checked={cobra10Pct} onCheckedChange={checked => updateHabitacionConfig(habitaciones, !!checked)} /><Label htmlFor="cobra10pct" className="text-sm cursor-pointer">Cobrar +10% servicio</Label></div>
        </div>
      )}
    </div>
  );
}
